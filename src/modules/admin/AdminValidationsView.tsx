import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
  ShieldAlert,
  Store,
  XCircle,
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { StatusText } from '@/src/components/ui/StatusText';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { ModalSheet } from '@/src/components/ui/ModalSheet';
import { Button } from '@/src/components/ui/Button';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import { PROFILE_STATUS_META, validateRejectionReason } from '@/src/modules/onboarding/profileValidation';
import {
  adminReviewApplication,
  loadAdminValidationDirectory,
  type AdminDirectorySnapshot,
} from '@/src/services/firebase/userService';
import { normalizeAppError } from '@/src/services/errors/AppError';
import { getFriendlyFirestoreMessage } from '@/src/services/firebase/firestoreService';
import { formatSenegalPhone } from '@/src/utils/formatters';
import { useAuth } from '@/src/modules/auth/AuthContext';
import type { SelfAssignableRole } from '@/src/types';
import type {
  CourierProfileDocument,
  MerchantProfileDocument,
  ProfileVerificationStatus,
  RoleRequestDocument,
  UserDocument,
} from '@/src/types/user';

type StatusTab = 'pending' | 'processed' | 'incomplete';
type RoleFilter = 'all' | 'merchant' | 'courier';
type DecisionMode = 'approved' | 'rejected' | 'suspended' | null;

interface ApplicationRow {
  uid: string;
  role: SelfAssignableRole;
  displayName: string;
  subtitle: string;
  phone: string;
  zoneLabel: string;
  verificationStatus: ProfileVerificationStatus;
  rejectionReason: string | null;
  userDoc: UserDocument | null;
  merchantProfile?: MerchantProfileDocument;
  courierProfile?: CourierProfileDocument;
  latestRequest: RoleRequestDocument | null;
}

function getLatestRequest(
  requests: RoleRequestDocument[],
  uid: string,
  role: SelfAssignableRole
): RoleRequestDocument | null {
  const matching = requests.filter(
    (req) => req.userId === uid && req.requestedRole === role
  );
  if (matching.length === 0) return null;
  const pending = matching.find((req) => req.status === 'pending');
  return pending ?? matching[0];
}

export function AdminValidationsView() {
  const { firebaseUser } = useAuth();
  const [directory, setDirectory] = useState<AdminDirectorySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusTab, setStatusTab] = useState<StatusTab>('pending');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [selected, setSelected] = useState<ApplicationRow | null>(null);
  const [decisionMode, setDecisionMode] = useState<DecisionMode>(null);
  const [reasonInput, setReasonInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'danger';
    message: string;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchDirectory = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const snapshot = await loadAdminValidationDirectory();
      setDirectory(snapshot);
    } catch (error) {
      setLoadError(getFriendlyFirestoreMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDirectory();
  }, [fetchDirectory]);

  const allRows = useMemo<ApplicationRow[]>(() => {
    if (!directory) return [];
    const userMap = new Map(directory.users.map((u) => [u.uid, u]));

    const merchantRows: ApplicationRow[] = directory.merchants.map((profile) => ({
      uid: profile.userId,
      role: 'merchant',
      displayName: profile.businessName,
      subtitle: profile.ownerFullName || profile.businessCategory,
      phone: profile.businessPhone,
      zoneLabel: PILOT_ZONE_MAP[profile.zone]?.name ?? profile.zone,
      verificationStatus: profile.verificationStatus,
      rejectionReason: profile.rejectionReason,
      userDoc: userMap.get(profile.userId) ?? null,
      merchantProfile: profile,
      latestRequest: getLatestRequest(directory.roleRequests, profile.userId, 'merchant'),
    }));

    const courierRows: ApplicationRow[] = directory.couriers.map((profile) => ({
      uid: profile.userId,
      role: 'courier',
      displayName: profile.fullName,
      subtitle: profile.vehicleBrandModel || 'Moto (modèle à compléter)',
      phone: profile.phoneNumber,
      zoneLabel: PILOT_ZONE_MAP[profile.residenceZone]?.name ?? profile.residenceZone,
      verificationStatus: profile.verificationStatus,
      rejectionReason: profile.rejectionReason,
      userDoc: userMap.get(profile.userId) ?? null,
      courierProfile: profile,
      latestRequest: getLatestRequest(directory.roleRequests, profile.userId, 'courier'),
    }));

    return [...merchantRows, ...courierRows];
  }, [directory]);

  const counts = useMemo(() => {
    const pending = allRows.filter((r) => r.verificationStatus === 'pending').length;
    const approved = allRows.filter((r) => r.verificationStatus === 'approved').length;
    const incomplete = allRows.filter((r) => r.verificationStatus === 'incomplete').length;
    const rejectedOrSuspended = allRows.filter(
      (r) => r.verificationStatus === 'rejected' || r.verificationStatus === 'suspended'
    ).length;
    return { pending, approved, incomplete, rejectedOrSuspended };
  }, [allRows]);

  const visibleRows = useMemo(() => {
    return allRows.filter((row) => {
      if (roleFilter !== 'all' && row.role !== roleFilter) return false;
      if (statusTab === 'pending') return row.verificationStatus === 'pending';
      if (statusTab === 'incomplete') return row.verificationStatus === 'incomplete';
      return (
        row.verificationStatus === 'approved' ||
        row.verificationStatus === 'rejected' ||
        row.verificationStatus === 'suspended'
      );
    });
  }, [allRows, roleFilter, statusTab]);

  const closeDetail = () => {
    setSelected(null);
    setDecisionMode(null);
    setReasonInput('');
    setActionError(null);
  };

  const handleConfirmDecision = async () => {
    if (!selected || !decisionMode || !firebaseUser) return;
    setActionError(null);

    if (decisionMode === 'rejected') {
      const check = validateRejectionReason(reasonInput);
      if (!check.valid) {
        setActionError(check.errors[0]);
        return;
      }
    }

    setSubmitting(true);
    try {
      await adminReviewApplication({
        adminUid: firebaseUser.uid,
        targetUid: selected.uid,
        targetRole: selected.role,
        decision: decisionMode,
        rejectionReason: reasonInput.trim() || undefined,
        roleRequestId:
          selected.latestRequest?.status === 'pending'
            ? selected.latestRequest.id
            : undefined,
      });

      const decisionLabel =
        decisionMode === 'approved'
          ? 'approuvé'
          : decisionMode === 'rejected'
            ? 'rejeté'
            : 'suspendu';

      setFeedback({
        tone: decisionMode === 'approved' ? 'success' : 'danger',
        message: `Dossier « ${selected.displayName} » ${decisionLabel} et journalisé dans auditLogs.`,
      });
      closeDetail();
      await fetchDirectory();
    } catch (error) {
      setActionError(normalizeAppError(error).userMessage || getFriendlyFirestoreMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Validation des comptes"
        description="Données réelles Firestore : examinez, approuvez, rejetez ou suspendez les dossiers commerçants et conducteurs."
        action={
          <Button
            variant="secondary"
            size="sm"
            disabled={loading}
            onClick={() => void fetchDirectory()}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Actualiser</span>
          </Button>
        }
      />

      {feedback ? (
        <div
          role="status"
          className={`rounded-[14px] px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 ${
            feedback.tone === 'success'
              ? 'bg-[#E8F4EE] text-[#16794F]'
              : 'bg-[#FBE9E8] text-[#B4322B]'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Fermer
          </button>
        </div>
      ) : null}

      {loadError ? (
        <div
          role="alert"
          className="rounded-[14px] bg-[#FBE9E8] text-[#B4322B] px-4 py-3 text-sm font-medium"
        >
          {loadError}
        </div>
      ) : null}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatBlock
          label="En attente"
          value={String(counts.pending)}
          context="Dossiers à traiter"
          tone="forest"
        />
        <StatBlock
          label="Approuvés"
          value={String(counts.approved)}
          context="Comptes opérationnels"
        />
        <StatBlock
          label="Incomplets"
          value={String(counts.incomplete)}
          context="Brouillons en cours"
        />
        <StatBlock
          label="Rejetés / suspendus"
          value={String(counts.rejectedOrSuspended)}
          context="Dossiers bloqués"
        />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <SegmentedControl
          ariaLabel="Filtrer par statut de validation"
          value={statusTab}
          onChange={setStatusTab}
          options={[
            { value: 'pending', label: 'En attente', count: counts.pending },
            {
              value: 'processed',
              label: 'Traités',
              count: counts.approved + counts.rejectedOrSuspended,
            },
            { value: 'incomplete', label: 'Incomplets', count: counts.incomplete },
          ]}
        />
        <SegmentedControl
          ariaLabel="Filtrer par type de compte"
          value={roleFilter}
          onChange={setRoleFilter}
          options={[
            { value: 'all', label: 'Tous' },
            { value: 'merchant', label: 'Commerçants' },
            { value: 'courier', label: 'Conducteurs' },
          ]}
        />
      </div>

      {loading ? (
        <Card className="py-12 text-center text-sm text-[#5C6866]">
          Chargement des dossiers Firestore...
        </Card>
      ) : visibleRows.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-5 w-5" />}
          title={
            statusTab === 'pending'
              ? 'Aucune demande en attente'
              : statusTab === 'incomplete'
                ? 'Aucun dossier incomplet'
                : 'Aucun dossier traité'
          }
          description="Aucun dossier réel enregistré dans Firestore ne correspond aux filtres sélectionnés."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs font-medium text-[#5C6866]">
                  <th className="py-3 px-5">Dossier</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Zone</th>
                  <th className="py-3 px-4">Téléphone</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E0D8] text-sm">
                {visibleRows.map((row) => {
                  const statusMeta = PROFILE_STATUS_META[row.verificationStatus];
                  return (
                    <tr
                      key={`${row.role}-${row.uid}`}
                      className="hover:bg-[#FAF9F6] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-[10px] bg-[#123C35]/8 text-[#123C35] flex items-center justify-center shrink-0">
                            {row.role === 'merchant' ? (
                              <Store className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Bike className="h-4 w-4" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#123C35] truncate">
                              {row.displayName}
                            </p>
                            <p className="text-xs text-[#5C6866] truncate">
                              {row.subtitle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#222B2A]">
                        {row.role === 'merchant' ? 'Commerçant' : 'Conducteur moto'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#222B2A]">
                        {row.zoneLabel}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5C6866] tabular-nums whitespace-nowrap">
                        {formatSenegalPhone(row.phone)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusText label={statusMeta.label} tone={statusMeta.tone} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setSelected(row);
                            setDecisionMode(null);
                            setReasonInput('');
                            setActionError(null);
                          }}
                        >
                          Examiner
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ModalSheet
        open={Boolean(selected)}
        onClose={closeDetail}
        title={selected?.displayName ?? ''}
        subtitle={
          selected
            ? `${selected.role === 'merchant' ? 'Dossier commerçant' : 'Dossier conducteur moto'} · ${PROFILE_STATUS_META[selected.verificationStatus].label}`
            : undefined
        }
        footer={
          selected && !decisionMode ? (
            <div className="flex flex-wrap gap-2">
              {selected.verificationStatus !== 'approved' ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setDecisionMode('approved')}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Approuver</span>
                </Button>
              ) : null}
              {selected.verificationStatus === 'pending' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setDecisionMode('rejected')}
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Rejeter</span>
                </Button>
              ) : null}
              {selected.verificationStatus !== 'suspended' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setDecisionMode('suspended')}
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Suspendre</span>
                </Button>
              ) : null}
            </div>
          ) : undefined
        }
      >
        {selected ? (
          <div className="space-y-5">
            {selected.rejectionReason ? (
              <div className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] p-3.5 text-xs space-y-1">
                <p className="font-semibold">Motif enregistré</p>
                <p className="leading-relaxed">{selected.rejectionReason}</p>
              </div>
            ) : null}

            <dl className="rounded-[14px] bg-white border border-[#E2E0D8] p-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-xs text-[#5C6866]">Identifiant compte</dt>
                <dd className="text-xs font-mono text-[#222B2A] truncate max-w-[220px]">
                  {selected.uid}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-xs text-[#5C6866]">Identité vérifiée</dt>
                <dd className="text-xs font-medium text-[#222B2A]">
                  {selected.userDoc?.emailVerified
                    ? 'E-mail vérifié'
                    : selected.userDoc?.phoneVerified
                      ? 'Téléphone vérifié'
                      : 'Non vérifiée'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-xs text-[#5C6866]">Compte global</dt>
                <dd className="text-xs font-medium text-[#222B2A]">
                  {selected.userDoc?.accountStatus ?? 'Inconnu'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-xs text-[#5C6866]">Téléphone</dt>
                <dd className="text-xs font-medium text-[#222B2A] tabular-nums">
                  {formatSenegalPhone(selected.phone)}
                </dd>
              </div>

              {selected.merchantProfile ? (
                <>
                  <div className="flex justify-between gap-3 pt-2 border-t border-[#E2E0D8]">
                    <dt className="text-xs text-[#5C6866]">Responsable</dt>
                    <dd className="text-xs font-medium text-[#222B2A]">
                      {selected.merchantProfile.ownerFullName || 'Non renseigné'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-xs text-[#5C6866]">Catégorie</dt>
                    <dd className="text-xs font-medium text-[#222B2A]">
                      {selected.merchantProfile.businessCategory}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-xs text-[#5C6866]">Adresse</dt>
                    <dd className="text-xs font-medium text-[#222B2A] text-right">
                      {selected.merchantProfile.address || 'Non renseignée'}
                    </dd>
                  </div>
                  {selected.merchantProfile.businessEmail ? (
                    <div className="flex justify-between gap-3">
                      <dt className="text-xs text-[#5C6866]">E-mail boutique</dt>
                      <dd className="text-xs font-medium text-[#222B2A] truncate">
                        {selected.merchantProfile.businessEmail}
                      </dd>
                    </div>
                  ) : null}
                  {selected.merchantProfile.description ? (
                    <div className="pt-2 border-t border-[#E2E0D8] space-y-1">
                      <dt className="text-xs text-[#5C6866]">Description</dt>
                      <dd className="text-xs text-[#222B2A] leading-relaxed">
                        {selected.merchantProfile.description}
                      </dd>
                    </div>
                  ) : null}
                </>
              ) : null}

              {selected.courierProfile ? (
                <>
                  <div className="flex justify-between gap-3 pt-2 border-t border-[#E2E0D8]">
                    <dt className="text-xs text-[#5C6866]">Moto</dt>
                    <dd className="text-xs font-medium text-[#222B2A]">
                      {selected.courierProfile.vehicleBrandModel || 'Non renseignée'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-xs text-[#5C6866]">Immatriculation</dt>
                    <dd className="text-xs font-mono font-medium text-[#222B2A]">
                      {selected.courierProfile.vehicleRegistration || 'Non renseignée'}
                    </dd>
                  </div>
                  {selected.courierProfile.vehicleYear ? (
                    <div className="flex justify-between gap-3">
                      <dt className="text-xs text-[#5C6866]">Année</dt>
                      <dd className="text-xs font-medium text-[#222B2A] tabular-nums">
                        {selected.courierProfile.vehicleYear}
                      </dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between gap-3">
                    <dt className="text-xs text-[#5C6866]">Disponibilité</dt>
                    <dd className="text-xs font-medium text-[#222B2A]">
                      {selected.courierProfile.availabilityStatus === 'online'
                        ? 'En ligne'
                        : 'Hors ligne'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-xs text-[#5C6866]">Zones desservies</dt>
                    <dd className="text-xs font-medium text-[#222B2A] text-right">
                      {selected.courierProfile.serviceZones
                        .map((z) => PILOT_ZONE_MAP[z]?.name ?? z)
                        .join(', ')}
                    </dd>
                  </div>
                  {selected.courierProfile.verificationNotes ? (
                    <div className="pt-2 border-t border-[#E2E0D8] space-y-1">
                      <dt className="text-xs text-[#5C6866]">Informations complémentaires</dt>
                      <dd className="text-xs text-[#222B2A] leading-relaxed">
                        {selected.courierProfile.verificationNotes}
                      </dd>
                    </div>
                  ) : null}
                </>
              ) : null}
            </dl>

            {decisionMode ? (
              <div className="rounded-[14px] bg-white border border-[#123C35]/25 p-4 space-y-3">
                <p className="text-sm font-semibold text-[#123C35]">
                  {decisionMode === 'approved'
                    ? 'Confirmer l’approbation du dossier ?'
                    : decisionMode === 'rejected'
                      ? 'Motif du rejet (obligatoire)'
                      : 'Confirmer la suspension du compte ?'}
                </p>
                <p className="text-xs text-[#5C6866] leading-relaxed">
                  {decisionMode === 'approved'
                    ? 'Le rôle deviendra actif immédiatement et cette décision sera enregistrée dans auditLogs.'
                    : decisionMode === 'rejected'
                      ? 'Le partenaire verra ce motif et pourra corriger puis renvoyer son dossier.'
                      : 'Le compte sera bloqué et, s’il s’agit d’un conducteur, passé automatiquement hors ligne.'}
                </p>

                {decisionMode !== 'approved' ? (
                  <textarea
                    rows={3}
                    maxLength={300}
                    placeholder={
                      decisionMode === 'rejected'
                        ? 'Ex. Immatriculation illisible ou adresse trop imprécise...'
                        : 'Motif de la suspension (facultatif)...'
                    }
                    value={reasonInput}
                    onChange={(e) => setReasonInput(e.target.value)}
                    className="w-full rounded-[12px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-xs text-[#222B2A] placeholder:text-[#8A9492] focus:outline-none focus:border-[#123C35] resize-none"
                  />
                ) : null}

                {actionError ? (
                  <p role="alert" className="text-xs font-medium text-[#B4322B]">
                    {actionError}
                  </p>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={submitting}
                    onClick={() => void handleConfirmDecision()}
                  >
                    {submitting
                      ? 'Enregistrement...'
                      : decisionMode === 'approved'
                        ? 'Confirmer l’approbation'
                        : decisionMode === 'rejected'
                          ? 'Confirmer le rejet'
                          : 'Confirmer la suspension'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={submitting}
                    onClick={() => {
                      setDecisionMode(null);
                      setReasonInput('');
                      setActionError(null);
                    }}
                  >
                    Annuler
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </ModalSheet>
    </div>
  );
}
