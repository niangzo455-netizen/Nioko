import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Avatar } from '@/src/components/ui/Avatar';
import { StatusText } from '@/src/components/ui/StatusText';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import { formatSenegalPhone } from '@/src/utils/formatters';
import type { MerchantProfile } from '@/src/types';

interface MerchantSettingsViewProps {
  merchant: MerchantProfile;
}

export function MerchantSettingsView({ merchant }: MerchantSettingsViewProps) {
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
