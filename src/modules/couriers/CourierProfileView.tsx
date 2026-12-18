import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Avatar } from '@/src/components/ui/Avatar';
import { StatusText } from '@/src/components/ui/StatusText';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import { formatSenegalPhone } from '@/src/utils/formatters';
import type { CourierProfile } from '@/src/types';

interface CourierProfileViewProps {
  courier: CourierProfile;
}

export function CourierProfileView({ courier }: CourierProfileViewProps) {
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
