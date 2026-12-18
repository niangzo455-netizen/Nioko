import { ArrowRight, PlusCircle } from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { Button } from '@/src/components/ui/Button';
import { Avatar } from '@/src/components/ui/Avatar';
import { DeliveryListRow } from '@/src/modules/deliveries/DeliveryListRow';
import { summarizeDeliveries } from '@/src/modules/deliveries/filters';
import { formatFcfa } from '@/src/utils/formatters';
import type { DeliveryRecord, MerchantProfile } from '@/src/types';

interface MerchantDashboardProps {
  merchant: MerchantProfile;
  deliveries: DeliveryRecord[];
  onSelectDelivery: (delivery: DeliveryRecord) => void;
  onOpenDeliveries: () => void;
  onOpenSimulator: () => void;
}

export function MerchantDashboard({
  merchant,
  deliveries,
  onSelectDelivery,
  onOpenDeliveries,
  onOpenSimulator,
}: MerchantDashboardProps) {
  const stats = summarizeDeliveries(deliveries);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <Avatar
            src={merchant.avatarUrl}
            alt={merchant.ownerName}
            initials={merchant.initials}
            size="lg"
          />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#123C35] truncate">
              {merchant.businessName}
            </h1>
            <p className="text-xs sm:text-sm text-[#5C6866] truncate">
              {merchant.ownerName} · {merchant.landmark}
            </p>
          </div>
        </div>
        <Button variant="lime" onClick={onOpenSimulator}>
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Simuler un tarif</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBlock
          label="En cours (démo)"
          value={String(stats.active)}
          context="Collectées ou en route"
          tone="forest"
        />
        <StatBlock
          label="En attente (démo)"
          value={String(stats.pending)}
          context="Affectation conducteur"
        />
        <StatBlock
          label="Livrées (démo)"
          value={String(stats.completed)}
          context="Sur l’échantillon actif"
        />
        <StatBlock
          label="Frais cumulés (démo)"
          value={formatFcfa(stats.totalFeesFcfa)}
          context="Échantillon non facturé"
        />
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E0D8] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#123C35]">
              Dernières expéditions (démo)
            </h2>
            <p className="text-xs text-[#5C6866]">
              Cliquez sur une ligne pour consulter l’itinéraire et la chronologie.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onOpenDeliveries}>
            <span>Tout voir</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div className="divide-y divide-[#E2E0D8]">
          {deliveries.slice(0, 4).map((delivery) => (
            <DeliveryListRow
              key={delivery.id}
              delivery={delivery}
              onSelect={onSelectDelivery}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
