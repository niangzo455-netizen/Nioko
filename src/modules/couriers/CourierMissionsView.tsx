import { useState } from 'react';
import { Card } from '@/src/components/ui/Card';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { Button } from '@/src/components/ui/Button';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { Avatar } from '@/src/components/ui/Avatar';
import { StatusText } from '@/src/components/ui/StatusText';
import { DeliveryListRow } from '@/src/modules/deliveries/DeliveryListRow';
import { formatFcfa } from '@/src/utils/formatters';
import type { CourierProfile, DeliveryRecord } from '@/src/types';

interface CourierMissionsViewProps {
  courier: CourierProfile;
  deliveries: DeliveryRecord[];
  onlinePreview: boolean;
  onToggleOnline: () => void;
  onSelectDelivery: (delivery: DeliveryRecord) => void;
}

export function CourierMissionsView({
  courier,
  deliveries,
  onlinePreview,
  onToggleOnline,
  onSelectDelivery,
}: CourierMissionsViewProps) {
  const [filter, setFilter] = useState<'disponibles' | 'actives' | 'terminees'>(
    'disponibles'
  );

  const visibleDeliveries = deliveries.filter((d) => {
    if (filter === 'disponibles') return d.status === 'en-attente';
    if (filter === 'actives')
      return d.status === 'assignee' || d.status === 'collectee' || d.status === 'en-cours';
    return d.status === 'livree';
  });

  return (
    <div className="space-y-6">
      {/* Courier hero card */}
      <Card tone="forest" padding="md" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <Avatar
              alt={courier.fullName}
              initials={courier.initials}
              size="lg"
              tone="lime"
            />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold text-white truncate">
                {courier.fullName}
              </h1>
              <p className="text-xs text-[#C6DCD7] leading-relaxed">
                <span>{courier.vehicleLabel}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono whitespace-nowrap">{courier.plateMasked}</span>
              </p>
            </div>
          </div>

          <Button
            variant={onlinePreview ? 'lime' : 'secondary'}
            onClick={onToggleOnline}
          >
            {onlinePreview ? 'Passer hors ligne (aperçu)' : 'Passer en ligne (aperçu)'}
          </Button>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#E3EFEC]">
            État maquette :{' '}
            <strong className="font-semibold text-[#B9F36B]">
              {onlinePreview ? 'Disponible pour colis' : 'Hors service'}
            </strong>
          </span>
          <span className="text-[#C6DCD7]">
            Exclusivement livraison de colis commerciaux
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1">
          <StatBlock
            label="Gains du jour (démo)"
            value={formatFcfa(courier.todayEarningsFcfaDemo)}
            context="Part conducteur estimée"
          />
        </div>
        <StatBlock
          label="Colis livrés (démo)"
          value={String(courier.completedDeliveriesDemo)}
          context="Historique cumulé"
        />
        <StatBlock
          label="Note moyenne (démo)"
          value={`${courier.ratingDemo.toFixed(1)} / 5`}
          context="Évaluation commerçants"
        />
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#123C35]">
            Missions de livraison
          </h2>
          <SegmentedControl
            ariaLabel="Filtrer les missions conducteur"
            value={filter}
            onChange={setFilter}
            options={[
              {
                value: 'disponibles',
                label: 'Disponibles',
                count: deliveries.filter((d) => d.status === 'en-attente').length,
              },
              {
                value: 'actives',
                label: 'En cours',
                count: deliveries.filter(
                  (d) =>
                    d.status === 'assignee' ||
                    d.status === 'collectee' ||
                    d.status === 'en-cours'
                ).length,
              },
              {
                value: 'terminees',
                label: 'Livrées',
                count: deliveries.filter((d) => d.status === 'livree').length,
              },
            ]}
          />
        </div>

        <Card padding="none" className="overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E0D8] flex items-center justify-between gap-2 bg-[#FAF9F6]">
            <StatusText
              label={
                onlinePreview
                  ? 'Aperçu en ligne — missions consultables'
                  : 'Aperçu hors ligne — mode lecture seule'
              }
              tone={onlinePreview ? 'success' : 'neutral'}
            />
            <span className="text-xs text-[#5C6866] tabular-nums">
              {visibleDeliveries.length} mission{visibleDeliveries.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="divide-y divide-[#E2E0D8]">
            {visibleDeliveries.map((delivery) => (
              <DeliveryListRow
                key={delivery.id}
                delivery={delivery}
                amountMode="courier"
                onSelect={onSelectDelivery}
              />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
