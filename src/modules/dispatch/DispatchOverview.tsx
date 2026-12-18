import { useState } from 'react';
import { Card } from '@/src/components/ui/Card';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { DakarPilotMap } from '@/src/components/ui/DakarPilotMap';
import { DeliveryListRow } from '@/src/modules/deliveries/DeliveryListRow';
import { StatusText } from '@/src/components/ui/StatusText';
import type { CourierProfile, DeliveryRecord, PilotZoneId } from '@/src/types';

interface DispatchOverviewProps {
  deliveries: DeliveryRecord[];
  couriers: CourierProfile[];
  onSelectDelivery: (delivery: DeliveryRecord) => void;
}

export function DispatchOverview({
  deliveries,
  couriers,
  onSelectDelivery,
}: DispatchOverviewProps) {
  const [selectedZone, setSelectedZone] = useState<PilotZoneId>('camberene-2');

  const unassigned = deliveries.filter((d) => d.status === 'en-attente');
  const active = deliveries.filter(
    (d) => d.status === 'assignee' || d.status === 'collectee' || d.status === 'en-cours'
  );
  const availableCouriers = couriers.filter((c) => c.availability === 'en-ligne');

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Centre de dispatch"
        description="Supervision visuelle des colis en attente d’affectation et des conducteurs disponibles sur les zones pilotes."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-4">
          <DakarPilotMap
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
          />

          <Card padding="none" className="overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E0D8] flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#123C35]">
                Courses en cours d’exécution
              </h3>
              <span className="text-xs text-[#5C6866] tabular-nums">
                {active.length} active{active.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="divide-y divide-[#E2E0D8]">
              {active.map((delivery) => (
                <DeliveryListRow
                  key={delivery.id}
                  delivery={delivery}
                  showMerchant
                  onSelect={onSelectDelivery}
                />
              ))}
            </div>
          </Card>
        </div>

        <div className="xl:col-span-5 space-y-5">
          <Card padding="none" className="overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E0D8] flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#123C35]">
                File d’attente dispatch
              </h3>
              <span className="text-xs text-[#A66509] font-medium tabular-nums">
                {unassigned.length} à affecter
              </span>
            </div>
            <div className="divide-y divide-[#E2E0D8]">
              {unassigned.map((delivery) => (
                <DeliveryListRow
                  key={delivery.id}
                  delivery={delivery}
                  showMerchant
                  onSelect={onSelectDelivery}
                />
              ))}
            </div>
            <div className="px-5 py-3.5 bg-[#FAF9F6] border-t border-[#E2E0D8]">
              <p className="text-xs text-[#5C6866]">
                L’algorithme d’affectation manuelle et assistée sera branché à l’étape métier.
              </p>
            </div>
          </Card>

          <Card padding="none" className="overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E0D8] flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#123C35]">
                Conducteurs disponibles
              </h3>
              <span className="text-xs text-[#5C6866] tabular-nums">
                {availableCouriers.length} en ligne
              </span>
            </div>
            <ul className="divide-y divide-[#E2E0D8]">
              {couriers.map((courier) => (
                <li
                  key={courier.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#222B2A] truncate">
                      {courier.fullName}
                    </p>
                    <p className="text-xs text-[#5C6866] truncate">
                      {courier.vehicleLabel}
                    </p>
                  </div>
                  <StatusText
                    label={
                      courier.availability === 'en-ligne'
                        ? 'En ligne'
                        : courier.availability === 'en-mission'
                          ? 'En mission'
                          : 'Hors ligne'
                    }
                    tone={
                      courier.availability === 'en-ligne'
                        ? 'success'
                        : courier.availability === 'en-mission'
                          ? 'info'
                          : 'neutral'
                    }
                  />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
