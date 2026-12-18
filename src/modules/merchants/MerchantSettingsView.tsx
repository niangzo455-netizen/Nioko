import { useState } from 'react';
import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Avatar } from '@/src/components/ui/Avatar';
import { StatusText } from '@/src/components/ui/StatusText';
import { Button } from '@/src/components/ui/Button';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import { PROFILE_STATUS_META } from '@/src/modules/onboarding/profileValidation';
import { OnboardingMerchantView } from '@/src/modules/auth/views/OnboardingViews';
import { useAuth } from '@/src/modules/auth/AuthContext';
import { formatSenegalPhone } from '@/src/utils/formatters';
import type { MerchantProfile } from '@/src/types';

interface MerchantSettingsViewProps {
  merchant: MerchantProfile;
}

export function MerchantSettingsView({ merchant }: MerchantSettingsViewProps) {
  const { merchantProfile } = useAuth();
  const [editing, setEditing] = useState(false);

  if (merchantProfile) {
    const statusMeta = PROFILE_STATUS_META[merchantProfile.verificationStatus];
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Profil boutique"
          description="Informations professionnelles réelles enregistrées dans Cloud Firestore."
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

        {editing ? (
          <Card>
            <OnboardingMerchantView onComplete={() => setEditing(false)} />
          </Card>
        ) : (
          <Card className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#E2E0D8]">
              <Avatar
                alt={merchantProfile.ownerFullName || merchantProfile.businessName}
                initials={merchantProfile.businessName.slice(0, 2).toUpperCase()}
                size="lg"
              />
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-[#123C35]">
                  {merchantProfile.businessName}
                </h3>
                <p className="text-sm text-[#5C6866]">{merchantProfile.ownerFullName}</p>
                <div className="mt-1">
                  <StatusText label={statusMeta.label} tone={statusMeta.tone} />
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div>
                <dt className="text-xs text-[#5C6866]">Catégorie</dt>
                <dd className="font-medium text-[#222B2A] mt-0.5">
                  {merchantProfile.businessCategory}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C6866]">Téléphone</dt>
                <dd className="font-medium text-[#222B2A] mt-0.5 tabular-nums">
                  {formatSenegalPhone(merchantProfile.businessPhone)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C6866]">Zone pilote principale</dt>
                <dd className="font-medium text-[#222B2A] mt-0.5">
                  {PILOT_ZONE_MAP[merchantProfile.zone].name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C6866]">Adresse / quartier</dt>
                <dd className="font-medium text-[#222B2A] mt-0.5">
                  {merchantProfile.address}
                </dd>
              </div>
              {merchantProfile.businessEmail ? (
                <div>
                  <dt className="text-xs text-[#5C6866]">E-mail professionnel</dt>
                  <dd className="font-medium text-[#222B2A] mt-0.5">
                    {merchantProfile.businessEmail}
                  </dd>
                </div>
              ) : null}
              {merchantProfile.description ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#5C6866]">Description</dt>
                  <dd className="font-medium text-[#222B2A] mt-0.5 leading-relaxed">
                    {merchantProfile.description}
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
        title="Profil boutique"
        description="Aperçu des informations commerçant affichées dans la maquette."
      />

      <Card className="space-y-6">
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#E2E0D8]">
          <Avatar
            src={merchant.avatarUrl}
            alt={merchant.ownerName}
            initials={merchant.initials}
            size="lg"
          />
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-[#123C35]">
              {merchant.businessName}
            </h3>
            <p className="text-sm text-[#5C6866]">{merchant.ownerName}</p>
            <div className="mt-1">
              <StatusText label="Compte démo actif" tone="success" />
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <dt className="text-xs text-[#5C6866]">Secteur</dt>
            <dd className="font-medium text-[#222B2A] mt-0.5">{merchant.category}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C6866]">Téléphone</dt>
            <dd className="font-medium text-[#222B2A] mt-0.5 tabular-nums">
              {formatSenegalPhone(merchant.phone)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C6866]">Zone de retrait principale</dt>
            <dd className="font-medium text-[#222B2A] mt-0.5">
              {PILOT_ZONE_MAP[merchant.zoneId].name}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5C6866]">Repère</dt>
            <dd className="font-medium text-[#222B2A] mt-0.5">{merchant.landmark}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
