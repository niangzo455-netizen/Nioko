import { useState } from 'react';
import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { DakarPilotMap } from '@/src/components/ui/DakarPilotMap';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import { formatFcfa } from '@/src/utils/formatters';
import type { PilotZoneId } from '@/src/types';

export function CourierMapView() {
  const [selectedZone, setSelectedZone] = useState<PilotZoneId>('camberene-2');
  const zone = PILOT_ZONE_MAP[selectedZone];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Zones pilotes Dakar"
        description="Touchez un quartier sur la carte schématique pour consulter les repères de retrait fréquents."
      />

      <DakarPilotMap
        selectedZone={selectedZone}
        onSelectZone={setSelectedZone}
        variant="dark"
      />

      <Card className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <p className="text-xs text-[#5C6866]">Quartier sélectionné</p>
          <p className="text-base font-semibold text-[#123C35] mt-0.5">{zone.name}</p>
          <p className="text-xs text-[#5C6866] mt-1">{zone.landmarks}</p>
        </div>
        <div>
          <p className="text-xs text-[#5C6866]">Tarif de départ indicatif</p>
          <p className="text-base font-semibold text-[#123C35] tabular-nums mt-0.5">
            {formatFcfa(zone.baseFeeFcfa)}
          </p>
          <p className="text-xs text-[#5C6866] mt-1">Course intra-zone colis</p>
        </div>
        <div>
          <p className="text-xs text-[#5C6866]">Activité démo</p>
          <p className="text-base font-semibold text-[#123C35] tabular-nums mt-0.5">
            {zone.activeMerchantsDemo} boutiques
          </p>
          <p className="text-xs text-[#5C6866] mt-1">
            {zone.activeCouriersDemo} conducteurs référencés
          </p>
        </div>
      </Card>
    </div>
  );
}
