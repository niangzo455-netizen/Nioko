import { useState } from 'react';
import { AlertCircle, Clock3, MailCheck, ShieldAlert } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { StatusText } from '@/src/components/ui/StatusText';
import { PROFILE_STATUS_META } from '@/src/modules/onboarding/profileValidation';
import { resendVerificationEmail } from '@/src/services/firebase/authService';
import { normalizeAppError } from '@/src/services/errors/AppError';
import { useAuth } from '../AuthContext';

export function VerifyEmailView({ onVerified }: { onVerified: () => void }) {
  const { firebaseUser, refreshSession, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    if (!firebaseUser) return;
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      await resendVerificationEmail(firebaseUser);
      setMessage('Nouveau lien de vérification envoyé.');
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = async () => {
    setError(null);
    setLoading(true);
    try {
      await refreshSession();
      onVerified();
    } catch (err) {
      setError(normalizeAppError(err).userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="h-12 w-12 rounded-[14px] bg-[#E7F1F6] text-[#1E5A7A] flex items-center justify-center">
        <MailCheck className="h-6 w-6" aria-hidden="true" />
      </div>

      <p className="text-sm text-[#465250] leading-relaxed">
        Un lien de confirmation a été transmis à{' '}
        <strong className="text-[#123C35]">{firebaseUser?.email}</strong>. Ouvrez-le puis cliquez sur le bouton ci-dessous.
      </p>

      {message ? (
        <p role="status" className="rounded-[12px] bg-[#E8F4EE] text-[#16794F] px-3.5 py-2.5 text-xs font-medium">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-2.5 text-xs font-medium">
          {error}
        </p>
      ) : null}

      <Button
        variant="primary"
        fullWidth
        disabled={loading}
        onClick={() => void handleCheck()}
      >
        {loading ? 'Vérification...' : 'J’ai vérifié mon e-mail'}
      </Button>

      <div className="flex items-center justify-between gap-2 pt-1 text-xs">
        <button
          type="button"
          disabled={loading}
          onClick={() => void handleResend()}
          className="font-medium text-[#123C35] hover:underline cursor-pointer disabled:opacity-50"
        >
          Renvoyer l’e-mail
        </button>
        <button
          type="button"
          onClick={() => void signOut()}
          className="text-[#5C6866] hover:text-[#123C35] cursor-pointer"
        >
          Se déconnecter
        </button>
      </div>
    </div>
  );
}

export function MerchantPendingView({
  onEditProfile,
  onOpenLinking,
}: {
  onEditProfile: () => void;
  onOpenLinking: () => void;
}) {
  const { merchantProfile, refreshSession, signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  const status = merchantProfile?.verificationStatus ?? 'pending';
  const statusMeta = PROFILE_STATUS_META[status];
  const isRejectedOrDraft = status === 'rejected' || status === 'incomplete';

  return (
    <div className="space-y-4">
      <div
        className={`h-12 w-12 rounded-[14px] flex items-center justify-center ${
          status === 'rejected'
            ? 'bg-[#FBE9E8] text-[#B4322B]'
            : 'bg-[#FBF1DF] text-[#A66509]'
        }`}
      >
        {status === 'rejected' ? (
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Clock3 className="h-6 w-6" aria-hidden="true" />
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-[#123C35]">
          {status === 'rejected'
            ? 'Votre dossier boutique nécessite des corrections.'
            : status === 'incomplete'
              ? 'Votre dossier boutique est encore en brouillon.'
              : 'Votre dossier boutique est en cours de vérification.'}
        </p>
        <p className="text-xs text-[#5C6866] leading-relaxed">
          {status === 'rejected'
            ? 'Mettez à jour les informations indiquées ci-dessous puis soumettez à nouveau votre demande.'
            : status === 'incomplete'
              ? 'Complétez les champs obligatoires et soumettez votre dossier pour revue administrative.'
              : 'Un administrateur NIOKO examinera votre profil commerçant avant l’ouverture de votre espace opérationnel.'}
        </p>
      </div>

      {status === 'rejected' && merchantProfile?.rejectionReason ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-3 text-xs space-y-1"
        >
          <p className="font-semibold">Motif du rejet</p>
          <p className="leading-relaxed">{merchantProfile.rejectionReason}</p>
        </div>
      ) : null}

      {merchantProfile ? (
        <dl className="rounded-[12px] bg-[#FAF9F6] border border-[#E2E0D8] p-4 space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-[#5C6866]">Boutique</dt>
            <dd className="font-medium text-[#222B2A]">{merchantProfile.businessName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#5C6866]">Catégorie</dt>
            <dd className="font-medium text-[#222B2A]">{merchantProfile.businessCategory}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#5C6866]">Statut du dossier</dt>
            <dd>
              <StatusText label={statusMeta.label} tone={statusMeta.tone} />
            </dd>
          </div>
        </dl>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {isRejectedOrDraft ? (
          <Button variant="primary" onClick={onEditProfile}>
            {status === 'rejected' ? 'Corriger le dossier' : 'Compléter le dossier'}
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              void refreshSession().finally(() => setLoading(false));
            }}
          >
            {loading ? 'Actualisation...' : 'Actualiser le statut'}
          </Button>
        )}
        <Button variant="secondary" onClick={onOpenLinking}>
          Associer un identifiant
        </Button>
      </div>

      {!isRejectedOrDraft ? (
        <button
          type="button"
          onClick={onEditProfile}
          className="w-full text-center text-xs font-medium text-[#123C35] hover:underline cursor-pointer"
        >
          Modifier les informations de ma boutique
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => void signOut()}
        className="w-full text-center text-xs text-[#5C6866] hover:text-[#123C35] cursor-pointer pt-1"
      >
        Se déconnecter
      </button>
    </div>
  );
}

export function CourierPendingView({
  onEditProfile,
  onOpenLinking,
}: {
  onEditProfile: () => void;
  onOpenLinking: () => void;
}) {
  const { courierProfile, refreshSession, signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  const status = courierProfile?.verificationStatus ?? 'pending';
  const statusMeta = PROFILE_STATUS_META[status];
  const isRejectedOrDraft = status === 'rejected' || status === 'incomplete';

  return (
    <div className="space-y-4">
      <div
        className={`h-12 w-12 rounded-[14px] flex items-center justify-center ${
          status === 'rejected'
            ? 'bg-[#FBE9E8] text-[#B4322B]'
            : 'bg-[#FBF1DF] text-[#A66509]'
        }`}
      >
        {status === 'rejected' ? (
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Clock3 className="h-6 w-6" aria-hidden="true" />
        )}
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-[#123C35]">
          {status === 'rejected'
            ? 'Votre dossier conducteur nécessite des corrections.'
            : status === 'incomplete'
              ? 'Votre dossier conducteur est encore en brouillon.'
              : 'Votre dossier conducteur est en cours de vérification.'}
        </p>
        <p className="text-xs text-[#5C6866] leading-relaxed">
          {status === 'rejected'
            ? 'Corrigez les points signalés ci-dessous puis renvoyez votre dossier pour validation.'
            : status === 'incomplete'
              ? 'Complétez les informations de votre moto pour soumettre votre candidature.'
              : 'Un administrateur NIOKO doit approuver votre profil avant que vous puissiez passer en ligne.'}
        </p>
      </div>

      {status === 'rejected' && courierProfile?.rejectionReason ? (
        <div
          role="alert"
          className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-3.5 py-3 text-xs space-y-1"
        >
          <p className="font-semibold">Motif du rejet</p>
          <p className="leading-relaxed">{courierProfile.rejectionReason}</p>
        </div>
      ) : null}

      {courierProfile ? (
        <dl className="rounded-[12px] bg-[#FAF9F6] border border-[#E2E0D8] p-4 space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-[#5C6866]">Conducteur</dt>
            <dd className="font-medium text-[#222B2A]">{courierProfile.fullName}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#5C6866]">Moto</dt>
            <dd className="font-medium text-[#222B2A]">
              {courierProfile.vehicleBrandModel || 'Non renseignée'}
            </dd>
          </div>
          {courierProfile.vehicleRegistration ? (
            <div className="flex justify-between gap-2">
              <dt className="text-[#5C6866]">Immatriculation</dt>
              <dd className="font-mono font-medium text-[#222B2A]">
                {courierProfile.vehicleRegistration}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-2">
            <dt className="text-[#5C6866]">Statut du dossier</dt>
            <dd>
              <StatusText label={statusMeta.label} tone={statusMeta.tone} />
            </dd>
          </div>
        </dl>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {isRejectedOrDraft ? (
          <Button variant="primary" onClick={onEditProfile}>
            {status === 'rejected' ? 'Corriger le dossier' : 'Compléter le dossier'}
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              void refreshSession().finally(() => setLoading(false));
            }}
          >
            {loading ? 'Actualisation...' : 'Actualiser le statut'}
          </Button>
        )}
        <Button variant="secondary" onClick={onOpenLinking}>
          Associer un identifiant
        </Button>
      </div>

      {!isRejectedOrDraft ? (
        <button
          type="button"
          onClick={onEditProfile}
          className="w-full text-center text-xs font-medium text-[#123C35] hover:underline cursor-pointer"
        >
          Modifier les informations de mon dossier
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => void signOut()}
        className="w-full text-center text-xs text-[#5C6866] hover:text-[#123C35] cursor-pointer pt-1"
      >
        Se déconnecter
      </button>
    </div>
  );
}

export function AccountSuspendedView() {
  const { signOut } = useAuth();

  return (
    <div className="space-y-4">
      <div className="h-12 w-12 rounded-[14px] bg-[#FBE9E8] text-[#B4322B] flex items-center justify-center">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-[#123C35]">
          L’accès à ce compte est actuellement suspendu.
        </p>
        <p className="text-xs text-[#5C6866] leading-relaxed">
          Conformément aux règles de sécurité NIOKO, vous ne pouvez plus accéder aux espaces opérationnels ni modifier vos paramètres. Contactez l’équipe d’administration pour toute demande de réexamen.
        </p>
      </div>

      <Button variant="primary" fullWidth onClick={() => void signOut()}>
        Se déconnecter
      </Button>
    </div>
  );
}
