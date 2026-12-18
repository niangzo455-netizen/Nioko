import { useState } from 'react';
import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Avatar } from '@/src/components/ui/Avatar';
import { StatusText } from '@/src/components/ui/StatusText';
import { Button } from '@/src/components/ui/Button';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import {
  PROFILE_STATUS_META,
  canCourierGoOnline,
} from '@/src/modules/onboarding/profileValidation';
import { OnboardingCourierView } from '@/src/modules/auth/views/OnboardingViews';
import { useAuth } from '@/src/modules/auth/AuthContext';
import { setCourierAvailability } from '@/src/services/firebase/userService';
import { getFriendlyFirestoreMessage } from '@/src/services/firebase/firestoreService';
import { formatSenegalPhone } from '@/src/utils/formatters';
import type { CourierProfile } from '@/src/types';

interface CourierProfileViewProps {
  courier: CourierProfile;
}

export function CourierProfileView({ courier }: CourierProfileViewProps) {
  const { firebaseUser, userDoc, courierProfile, isVerifiedIdentity, refreshSession } = useAuth();
  const [editing, setEditing] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (courierProfile && firebaseUser) {
    const statusMeta = PROFILE_STATUS_META[courierProfile.verificationStatus];
    const allowedOnline = canCourierGoOnline({
      accountStatus: userDoc?.accountStatus,
      verificationStatus: courierProfile.verificationStatus,
      isVerifiedIdentity,
    });
    const isOnline = courierProfile.availabilityStatus === 'online';

    const handleToggleAvailability = async () => {
      if (!allowedOnline && !isOnline) return;
      setError(null);
      setToggling(true);
      try {
        await setCourierAvailability(firebaseUser.uid, isOnline ? 'offline' : 'online');
        await refreshSession();
      } catch (err) {
        setError(getFriendlyFirestoreMessage(err));
      } finally {
        setToggling(false);
      }
    };

    return (
      <div className="space-y-6">
        <SectionHeader
          title="Profil conducteur"
          description="Profil moto réel enregistré dans Cloud Firestore et statut de disponibilité."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditing((prev) => !prev)}
            >
              {editing ? 'Annuler' : 'Modifier mon profil'}
            </Button>
          }
        />

        {error ? (
          <p role="alert" className="rounded-[12px] bg-[#FBE9E8] text-[#B4322B] px-4 py-3 text-xs font-medium">
            {error}
          </p>
        ) : null}

        {editing ? (
          <Card>
            <OnboardingCourierView onComplete={() => setEditing(false)} />
          </Card>
        ) : (
          <Card className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E0D8]">
              <div className="flex items-center gap-4 min-w-0">
                <Avatar
                  alt={courierProfile.fullName}
                  initials={courierProfile.fullName.slice(0, 2).toUpperCase()}
                  size="lg"
                />
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-[#123C35]">
                    {courierProfile.fullName}
                  </h3>
                  <p className="text-sm text-[#5C6866]">
                    Moto · {courierProfile.vehicleBrandModel || 'Modèle à renseigner'}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <StatusText label={statusMeta.label} tone={statusMeta.tone} />
                    <StatusText
                      label={isOnline ? 'En ligne' : 'Hors ligne'}
                      tone={isOnline ? 'success' : 'neutral'}
                    />
                  </div>
                </div>
              </div>

              <Button
                variant={isOnline ? 'secondary' : 'primary'}
                size="sm"
                disabled={toggling || (!allowedOnline && !isOnline)}
                onClick={() => void handleToggleAvailability()}
              >
                {toggling
                  ? 'Mise à jour...'
                  : isOnline
                    ? 'Passer hors ligne'
                    : 'Passer en ligne'}
              </Button>
            </div>

            {!allowedOnline ? (
              <p className="text-xs text-[#A66509] bg-[#FBF1DF] rounded-[12px] px-3.5 py-2.5">
                La mise en ligne nécessite un compte actif, un dossier approuvé et une identité vérifiée.
              </p>
            ) : null}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <dt className="text-xs text-[#5C6866]">Téléphone</dt>
                <dd className="font-medium text-[#222B2A] mt-0.5 tabular-nums">
                  {formatSenegalPhone(courierProfile.phoneNumber)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C6866]">Quartier de résidence</dt>
                <dd className="font-medium text-[#222B2A] mt-0.5">
                  {PILOT_ZONE_MAP[courierProfile.residenceZone].name}
                </dd>
              </div>
              {courierProfile.vehicleRegistration ? (
                <div>
                  <dt className="text-xs text-[#5C6866]">Immatriculation</dt>
                  <dd className="font-mono font-medium text-[#222B2A] mt-0.5">
                    {courierProfile.vehicleRegistration}
                  </dd>
                </div>
              ) : null}
              {courierProfile.vehicleYear ? (
                <div>
                  <dt className="text-xs text-[#5C6866]">Année</dt>
                  <dd className="font-medium text-[#222B2A] mt-0.5 tabular-nums">
                    {courierProfile.vehicleYear}
                  </dd>
                </div>
              ) : null}
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#5C6866]">Zones pilotes desservies</dt>
                <dd className="font-medium text-[#222B2A] mt-0.5">
                  {courierProfile.serviceZones
                    .map((z) => PILOT_ZONE_MAP[z]?.name ?? z)
                    .join(' · ')}
                </dd>
              </div>
              {courierProfile.verificationNotes ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#5C6866]">Informations complémentaires</dt>
                  <dd className="font-medium text-[#222B2A] mt-0.5 leading-relaxed">
                    {courierProfile.verificationNotes}
                  </dd>
                </div>
              ) : null}
            </dl>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profil conducteur"
        description="Aperçu des informations véhicule et vérification partenaire (maquette étape 01)."
      />

      <Card className="space-y-6">
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#E2E0D8]">
          <Avatar alt={courier.fullName} initials={courier.initials} size="lg" />
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-[#123C35]">{courier.fullName}</h3>
            <p className="text-sm text-[#5C6866]">{courier.vehicleLabel}</p>
            <div className="mt-1">
              <StatusText label="Dossier vérifié (démo)" tone="success" />
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <dt className="text-xs text-[#5C6866]">Téléphone</dt>
            <dd className="font-medium text-[#222B2A] mt-0.5 tabular-nums">
              {formatSenegalPhone(courier.phone)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C6866]">Zone de rattachement</dt>
            <dd className="font-medium text-[#222B2A] mt-0.5">
              {PILOT_ZONE_MAP[courier.zoneId].name}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C6866]">Immatriculation (masquée)</dt>
            <dd className="font-mono font-medium text-[#222B2A] mt-0.5">
              {courier.plateMasked}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C6866]">Membre depuis</dt>
            <dd className="font-medium text-[#222B2A] mt-0.5 tabular-nums">
              {courier.joinedAt}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
