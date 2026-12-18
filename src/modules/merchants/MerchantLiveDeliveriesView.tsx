import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Search,
  Store,
  XCircle,
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { StatusText } from '@/src/components/ui/StatusText';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { ModalSheet } from '@/src/components/ui/ModalSheet';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import {
  canMerchantCancelDelivery,
  DELIVERY_REQUEST_STATUS_META,
  DELIVERY_TIME_SLOT_LABELS,
  validateCancellationReason,
} from '@/src/modules/deliveries/deliveryValidation';
import {
  cancelMerchantDelivery,
  listActivePricingRules,
  listMerchantDeliveries,
} from '@/src/services/firebase/deliveryService';
import { getFriendlyFirestoreMessage } from '@/src/services/firebase/firestoreService';
import { formatFcfa, formatSenegalPhone } from '@/src/utils/formatters';
import { MerchantDeliveryRequestFlow } from './MerchantDeliveryRequestFlow';
import type {
  DeliveryDocument,
  DeliveryRequestStatus,
  PublishedPricingRuleDocument,
} from '@/src/types/delivery';
import type { MerchantProfileDocument } from '@/src/types/user';

interface MerchantLiveDeliveriesViewProps {
  merchantUid: string;
  merchantProfile: MerchantProfileDocument;
}

type FilterValue = 'toutes' | 'pending' | 'cancelled';

function formatTimestamp(ts: DeliveryDocument['createdAt'] | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Date en cours d’enregistrement';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(ts.toDate());
}

export function MerchantLiveDeliveriesView({
  merchantUid,
  merchantProfile,
}: MerchantLiveDeliveriesViewProps) {
  const [deliveries, setDeliveries] = useState<DeliveryDocument[]>([]);
  const [pricingRules, setPricingRules] = useState<PublishedPricingRuleDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [pricingLoading, setPricingLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterValue>('toutes');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<DeliveryDocument | null>(null);
  const [cancelMode, setCancelMode] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setPricingLoading(true);
    setError(null);
    setPricingError(null);
    try {
      const [items, rules] = await Promise.all([
        listMerchantDeliveries(merchantUid),
        listActivePricingRules().catch((err) => {
          setPricingError(getFriendlyFirestoreMessage(err));
          return [] as PublishedPricingRuleDocument[];
        }),
      ]);
      setDeliveries(items);
      setPricingRules(rules);
    } catch (err) {
      setError(getFriendlyFirestoreMessage(err));
    } finally {
      setLoading(false);
      setPricingLoading(false);
    }
  }, [merchantUid]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    const pending = deliveries.filter((d) => d.status === 'pending').length;
    const cancelled = deliveries.filter((d) => d.status === 'cancelled').length;
    return { total: deliveries.length, pending, cancelled };
  }, [deliveries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deliveries.filter((item) => {
      if (filter !== 'toutes' && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.reference.toLowerCase().includes(q) ||
        item.dropoff.recipientName.toLowerCase().includes(q) ||
        item.dropoff.address.toLowerCase().includes(q) ||
        PILOT_ZONE_MAP[item.dropoff.zoneId].name.toLowerCase().includes(q)
      );
    });
  }, [deliveries, filter, query]);

  const handleOpenDetail = (item: DeliveryDocument) => {
    setSelected(item);
    setCancelMode(false);
    setCancelReason('');
    setCancelError(null);
  };

  const handleConfirmCancel = async () => {
    if (!selected) return;
    const validationError = validateCancellationReason(cancelReason);
    if (validationError) {
      setCancelError(validationError);
      return;
    }
    setCancelError(null);
    setCancelling(true);
    try {
      await cancelMerchantDelivery({
        deliveryId: selected.deliveryId,
        merchantUid,
        reason: cancelReason,
      });
      setBanner(`La demande ${selected.reference} a été annulée.`);
      setSelected(null);
      setCancelMode(false);
      setCancelReason('');
      await loadData();
    } catch (err) {
      setCancelError(getFriendlyFirestoreMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <SectionHeader
          title="Mes livraisons"
          description="Demandes enregistrées dans Firestore pour votre boutique. Aucune donnée fictive n’est mélangée ici."
        />
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void loadData()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Actualiser</span>
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setBanner(null);
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Nouvelle demande</span>
          </Button>
        </div>
      </div>

      {banner ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-[#16794F]/25 bg-[#EFF8F3] px-4 py-3 text-sm text-[#123C35]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16794F]" aria-hidden="true" />
          <span>{banner}</span>
        </div>
      ) : null}

      {pricingError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#C93B2B]/30 bg-[#FDF1EF] px-4 py-3 text-sm text-[#8F261A]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>Impossible de charger la grille tarifaire publiée : {pricingError}</span>
        </div>
      ) : !pricingLoading && pricingRules.length === 0 ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#A66509]/25 bg-[#FEF8EC] px-4 py-3 text-sm text-[#7A4A06]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            La grille tarifaire Firestore n’est pas encore publiée. Un administrateur doit l’initialiser
            depuis l’espace Administration avant la création de nouvelles demandes.
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatBlock
          label="Total demandes"
          value={String(counts.total)}
          context="Enregistrées sur votre compte"
          tone="forest"
        />
        <StatBlock
          label="En attente"
          value={String(counts.pending)}
          context="Prêtes pour traitement ultérieur"
        />
        <StatBlock
          label="Annulées"
          value={String(counts.cancelled)}
          context="Avant prise en charge"
        />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <SegmentedControl<FilterValue>
          ariaLabel="Filtrer mes livraisons par statut"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'toutes', label: 'Toutes', count: counts.total },
            { value: 'pending', label: 'En attente', count: counts.pending },
            { value: 'cancelled', label: 'Annulées', count: counts.cancelled },
          ]}
        />

        <div className="w-full md:w-72">
          <Input
            aria-label="Rechercher dans mes livraisons"
            placeholder="Référence, client, zone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leadingIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {loading ? (
        <Card padding="lg" className="text-center text-sm text-[#5C6866]">
          Chargement de vos demandes de livraison...
        </Card>
      ) : error ? (
        <EmptyState
          icon={<AlertCircle className="h-5 w-5" />}
          title="Erreur de chargement"
          description={error}
          actionLabel="Réessayer"
          onAction={() => void loadData()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-5 w-5" />}
          title={
            deliveries.length === 0
              ? 'Aucune demande de livraison enregistrée'
              : 'Aucun résultat pour ces filtres'
          }
          description={
            deliveries.length === 0
              ? 'Créez votre première demande de livraison de colis dans le pilote Dakar Nord.'
              : 'Ajustez le statut ou effacez la recherche.'
          }
          actionLabel={deliveries.length === 0 ? 'Nouvelle demande' : 'Réinitialiser les filtres'}
          onAction={() => {
            if (deliveries.length === 0) {
              setCreateOpen(true);
            } else {
              setFilter('toutes');
              setQuery('');
            }
          }}
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="divide-y divide-[#E2E0D8]">
            {filtered.map((item) => {
              const meta = DELIVERY_REQUEST_STATUS_META[item.status as DeliveryRequestStatus];
              return (
                <button
                  key={item.deliveryId}
                  type="button"
                  onClick={() => handleOpenDetail(item)}
                  className="w-full text-left px-5 py-4 hover:bg-[#FAF9F6] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#123C35]">
                        {item.reference}
                      </span>
                      <StatusText label={meta.label} tone={meta.tone} />
                    </div>
                    <p className="text-sm font-medium text-[#222B2A] truncate">
                      {item.dropoff.recipientName} · {PILOT_ZONE_MAP[item.dropoff.zoneId].name}
                    </p>
                    <p className="text-xs text-[#5C6866] truncate">
                      {item.parcel.quantity} colis ({item.parcel.nature}) · {formatTimestamp(item.createdAt)}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="text-sm font-semibold text-[#123C35] tabular-nums">
                      {formatFcfa(item.pricing.estimatedTotalFcfa)}
                    </p>
                    <p className="text-[11px] text-[#5C6866]">
                      {item.pricing.priceStatus === 'estimated' ? 'Tarif estimatif' : 'Tarif validé'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Creation Wizard */}
      <MerchantDeliveryRequestFlow
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        merchantUid={merchantUid}
        merchantProfile={merchantProfile}
        pricingRules={pricingRules}
        pricingLoading={pricingLoading}
        onCreated={(ref) => {
          setBanner(`Demande ${ref} enregistrée en attente de traitement.`);
          void loadData();
        }}
      />

      {/* Detail Modal */}
      <ModalSheet
        open={Boolean(selected)}
        onClose={() => {
          if (!cancelling) {
            setSelected(null);
            setCancelMode(false);
          }
        }}
        title={selected ? `Demande ${selected.reference}` : 'Détail de la demande'}
        subtitle={
          selected ? DELIVERY_REQUEST_STATUS_META[selected.status].description : undefined
        }
      >
        {selected ? (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusText
                label={DELIVERY_REQUEST_STATUS_META[selected.status].label}
                tone={DELIVERY_REQUEST_STATUS_META[selected.status].tone}
              />
              <span className="text-xs text-[#5C6866]">
                Créée le {formatTimestamp(selected.createdAt)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Card padding="sm" className="bg-[#FAF9F6] space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#5C6866]">
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  Récupération
                </p>
                <p className="font-semibold text-[#123C35]">
                  {PILOT_ZONE_MAP[selected.pickup.zoneId].name}
                </p>
                <p className="text-[#222B2A]">{selected.pickup.address}</p>
                <p className="text-xs text-[#5C6866]">
                  {selected.pickup.contactName} · {formatSenegalPhone(selected.pickup.contactPhone)}
                </p>
                {selected.pickup.instructions ? (
                  <p className="text-xs text-[#5C6866] pt-1">{selected.pickup.instructions}</p>
                ) : null}
              </Card>

              <Card padding="sm" className="bg-[#FAF9F6] space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#5C6866]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Destinataire
                </p>
                <p className="font-semibold text-[#123C35]">
                  {PILOT_ZONE_MAP[selected.dropoff.zoneId].name}
                </p>
                <p className="text-[#222B2A]">{selected.dropoff.address}</p>
                <p className="text-xs text-[#5C6866]">
                  {selected.dropoff.recipientName} · {formatSenegalPhone(selected.dropoff.recipientPhone)}
                </p>
                {selected.dropoff.instructions ? (
                  <p className="text-xs text-[#5C6866] pt-1">{selected.dropoff.instructions}</p>
                ) : null}
              </Card>
            </div>

            <Card padding="sm" className="space-y-1.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#5C6866]">
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                Colis et créneau
              </p>
              <p className="text-[#222B2A]">
                <strong className="font-semibold">{selected.parcel.quantity} colis</strong> ·{' '}
                {selected.parcel.nature}
              </p>
              {selected.parcel.description ? (
                <p className="text-xs text-[#5C6866]">{selected.parcel.description}</p>
              ) : null}
              {selected.parcel.specialInstructions ? (
                <p className="text-xs text-[#5C6866]">
                  Instructions : {selected.parcel.specialInstructions}
                </p>
              ) : null}
              <p className="flex items-center gap-1.5 text-xs text-[#5C6866] pt-1">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {selected.schedule.requestedDate
                    ? `${selected.schedule.requestedDate} · `
                    : ''}
                  {DELIVERY_TIME_SLOT_LABELS[selected.schedule.timeSlot]}
                </span>
              </p>
            </Card>

            <Card padding="sm" className="space-y-2 border-[#123C35]/15 bg-[#F5F9F4]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#123C35]">
                  Instantané tarifaire (règle v{selected.pricing.ruleVersion})
                </span>
                <span className="text-base font-semibold text-[#123C35] tabular-nums">
                  {formatFcfa(selected.pricing.estimatedTotalFcfa)}
                </span>
              </div>
              <div className="text-xs text-[#5C6866] space-y-1">
                <p>
                  Base : {formatFcfa(selected.pricing.baseFeeFcfa)}
                  {selected.pricing.parcelCount > 1
                    ? ` · Supplément : ${selected.pricing.parcelCount - 1} × ${formatFcfa(selected.pricing.extraParcelFeeFcfa)}`
                    : ''}
                </p>
                <p>
                  Statut tarif :{' '}
                  <strong className="text-[#222B2A]">
                    {selected.pricing.priceStatus === 'estimated' ? 'Estimatif' : 'Validé'}
                  </strong>{' '}
                  (réf. <span className="font-mono">{selected.pricing.ruleId}</span>)
                </p>
              </div>
            </Card>

            {selected.status === 'cancelled' ? (
              <Card padding="sm" className="border-[#C93B2B]/25 bg-[#FDF1EF] text-xs text-[#8F261A] space-y-1">
                <p className="font-semibold">Demande annulée</p>
                <p>Le {formatTimestamp(selected.cancelledAt)}</p>
                {selected.cancellationReason ? (
                  <p>Motif : {selected.cancellationReason}</p>
                ) : null}
              </Card>
            ) : null}

            {canMerchantCancelDelivery(selected.status) ? (
              cancelMode ? (
                <div className="space-y-3 rounded-xl border border-[#C93B2B]/25 bg-[#FDF1EF] p-4">
                  <p className="text-xs font-semibold text-[#8F261A]">
                    Confirmer l’annulation de cette demande ?
                  </p>
                  <textarea
                    rows={2}
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Motif facultatif (ex. commande annulée par le client)"
                    className="w-full rounded-[12px] bg-white border border-[#E2E0D8] px-3 py-2 text-sm text-[#222B2A] focus:border-[#123C35] focus:outline-none"
                  />
                  {cancelError ? <p className="text-xs text-[#B4322B]">{cancelError}</p> : null}
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={cancelling}
                      onClick={() => {
                        setCancelMode(false);
                        setCancelError(null);
                      }}
                    >
                      Conserver
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={cancelling}
                      onClick={() => void handleConfirmCancel()}
                    >
                      {cancelling ? 'Annulation...' : 'Annuler la demande'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-end pt-2 border-t border-[#E2E0D8]">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCancelMode(true)}
                  >
                    <XCircle className="h-4 w-4 text-[#B4322B]" aria-hidden="true" />
                    <span>Annuler cette demande</span>
                  </Button>
                </div>
              )
            ) : null}
          </div>
        ) : null}
      </ModalSheet>
    </div>
  );
}
