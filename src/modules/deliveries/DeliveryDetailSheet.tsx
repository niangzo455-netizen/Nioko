import { CheckCircle2, Clock3, MapPin, Package } from 'lucide-react';
import { ModalSheet } from '@/src/components/ui/ModalSheet';
import { StatusText } from '@/src/components/ui/StatusText';
import { Button } from '@/src/components/ui/Button';
import {
  formatFcfa,
  formatSenegalPhone,
  getDeliveryStatusLabel,
  getDeliveryStatusTone,
  getParcelCategoryLabel,
  getParcelSizeLabel,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getUrgencyLabel,
} from '@/src/utils/formatters';
import type { DeliveryRecord } from '@/src/types';

interface DeliveryDetailSheetProps {
  delivery: DeliveryRecord | null;
  onClose: () => void;
  perspective: 'merchant' | 'courier' | 'admin';
}

export function DeliveryDetailSheet({
  delivery,
  onClose,
  perspective,
}: DeliveryDetailSheetProps) {
  if (!delivery) return null;

  return (
    <ModalSheet
      open={delivery !== null}
      onClose={onClose}
      title={`Course ${delivery.reference}`}
      subtitle={`Donnée de démonstration · ${getUrgencyLabel(delivery.urgency)}`}
      footer={
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#5C6866]">
              {perspective === 'courier' ? 'Revenu estimé' : 'Frais de livraison'}
            </p>
            <p className="text-base font-semibold text-[#123C35] tabular-nums">
              {formatFcfa(
                perspective === 'courier'
                  ? delivery.courierEarningFcfa
                  : delivery.deliveryFeeFcfa
              )}
            </p>
          </div>
          <Button variant="primary" onClick={onClose}>
            Fermer l’aperçu
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E0D8]">
          <StatusText
            label={getDeliveryStatusLabel(delivery.status)}
            tone={getDeliveryStatusTone(delivery.status)}
          />
          <span className="text-xs text-[#5C6866] tabular-nums">
            {delivery.distanceKm.toFixed(1)} km · ~{delivery.estimatedMinutes} min
          </span>
        </div>

        {/* Route */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-[#5C6866]">Itinéraire du colis</h3>
          <div className="rounded-[16px] bg-white border border-[#E2E0D8] p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-7 w-7 rounded-full bg-[#F5F4EF] text-[#123C35] flex items-center justify-center shrink-0">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5C6866]">Retrait</p>
                <p className="text-sm font-semibold text-[#123C35]">
                  {delivery.pickup.neighborhood}
                </p>
                <p className="text-xs text-[#5C6866] mt-0.5">
                  {delivery.pickup.landmark}
                </p>
                <p className="text-xs text-[#222B2A] mt-1">
                  {delivery.pickup.contactName} · {formatSenegalPhone(delivery.pickup.contactPhone)}
                </p>
              </div>
            </div>

            <div className="h-px bg-[#E2E0D8]" />

            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-7 w-7 rounded-full bg-[#B9F36B] text-[#123C35] flex items-center justify-center shrink-0">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#5C6866]">Livraison</p>
                <p className="text-sm font-semibold text-[#123C35]">
                  {delivery.dropoff.neighborhood}
                </p>
                <p className="text-xs text-[#5C6866] mt-0.5">
                  {delivery.dropoff.landmark}
                </p>
                <p className="text-xs text-[#222B2A] mt-1">
                  {delivery.dropoff.contactName} · {formatSenegalPhone(delivery.dropoff.contactPhone)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Parcel details */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-[#5C6866]">Détails du colis</h3>
          <div className="rounded-[16px] bg-white border border-[#E2E0D8] p-4 space-y-2.5 text-sm">
            <div className="flex items-start gap-2.5">
              <Package className="h-4 w-4 text-[#123C35] mt-0.5 shrink-0" aria-hidden="true" />
              <p className="text-[#222B2A]">{delivery.parcel.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E2E0D8] text-xs">
              <div>
                <p className="text-[#5C6866]">Catégorie</p>
                <p className="font-medium text-[#222B2A] mt-0.5">
                  {getParcelCategoryLabel(delivery.parcel.category)}
                </p>
              </div>
              <div>
                <p className="text-[#5C6866]">Format &amp; poids</p>
                <p className="font-medium text-[#222B2A] mt-0.5 tabular-nums">
                  {getParcelSizeLabel(delivery.parcel.size)} · {delivery.parcel.weightKg} kg
                </p>
              </div>
              <div>
                <p className="text-[#5C6866]">Manipulation</p>
                <p className="font-medium text-[#222B2A] mt-0.5">
                  {delivery.parcel.fragile ? 'Colis fragile' : 'Standard'}
                </p>
              </div>
              <div>
                <p className="text-[#5C6866]">Paiement livraison</p>
                <p className="font-medium text-[#222B2A] mt-0.5">
                  {getPaymentMethodLabel(delivery.paymentMethod)} ·{' '}
                  {getPaymentStatusLabel(delivery.paymentStatus)}
                </p>
              </div>
            </div>
            {delivery.parcel.cashOnDeliveryFcfa > 0 ? (
              <div className="pt-2 border-t border-[#E2E0D8] flex items-center justify-between text-xs">
                <span className="text-[#5C6866]">Montant colis à encaisser (COD)</span>
                <span className="font-semibold text-[#123C35] tabular-nums">
                  {formatFcfa(delivery.parcel.cashOnDeliveryFcfa)}
                </span>
              </div>
            ) : null}
          </div>
        </section>

        {/* Financial breakdown for admin */}
        {perspective === 'admin' ? (
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-[#5C6866]">Ventilation indicative</h3>
            <div className="rounded-[16px] bg-white border border-[#E2E0D8] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5C6866]">Part conducteur</span>
                <span className="font-medium text-[#222B2A] tabular-nums">
                  {formatFcfa(delivery.courierEarningFcfa)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6866]">Commission plateforme</span>
                <span className="font-medium text-[#222B2A] tabular-nums">
                  {formatFcfa(delivery.platformCommissionFcfa)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E0D8] text-sm">
                <span className="font-semibold text-[#123C35]">Total course</span>
                <span className="font-semibold text-[#123C35] tabular-nums">
                  {formatFcfa(delivery.deliveryFeeFcfa)}
                </span>
              </div>
            </div>
          </section>
        ) : null}

        {/* Timeline */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-[#5C6866]">Chronologie</h3>
          <ol className="space-y-3">
            {delivery.timeline.map((step) => (
              <li key={step.id} className="flex items-start gap-3">
                {step.completed ? (
                  <CheckCircle2
                    className="h-4 w-4 text-[#16794F] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Clock3
                    className="h-4 w-4 text-[#A66509] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div className="flex-1 flex items-baseline justify-between gap-2 text-sm">
                  <span className={step.completed ? 'text-[#222B2A]' : 'text-[#5C6866]'}>
                    {step.label}
                  </span>
                  <span className="text-xs text-[#5C6866] tabular-nums shrink-0">
                    {step.timestamp}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <p className="text-xs text-[#5C6866] leading-relaxed">
          Les actions de validation, d’assignation et d’encaissement seront connectées à Cloud Firestore dans l’étape métier suivante.
        </p>
      </div>
    </ModalSheet>
  );
}
