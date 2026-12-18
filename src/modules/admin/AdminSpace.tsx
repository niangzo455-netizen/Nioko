import { useState } from 'react';
import {
  BarChart3,
  Bike,
  ClipboardCheck,
  LayoutGrid,
  Navigation,
  Store,
  Tag,
  Wallet,
} from 'lucide-react';
import { AppShell, type WorkspaceNavItem } from '@/src/components/layout/AppShell';
import { DemoBanner } from '@/src/components/layout/DemoBanner';
import {
  DEMO_COURIERS,
  DEMO_DELIVERIES,
  DEMO_MERCHANTS,
  DEMO_SETTLEMENTS,
} from '@/src/data/demoData';
import { DeliveryDetailSheet } from '@/src/modules/deliveries/DeliveryDetailSheet';
import { DispatchOverview } from '@/src/modules/dispatch/DispatchOverview';
import { PaymentsOverview } from '@/src/modules/payments/PaymentsOverview';
import { AnalyticsOverview } from '@/src/modules/analytics/AnalyticsOverview';
import { StatBlock } from '@/src/components/ui/StatBlock';
import { Card } from '@/src/components/ui/Card';
import { DeliveryListRow } from '@/src/modules/deliveries/DeliveryListRow';
import { summarizeDeliveries } from '@/src/modules/deliveries/filters';
import { formatFcfa } from '@/src/utils/formatters';
import { AdminMerchantsView } from './AdminMerchantsView';
import { AdminCouriersView } from './AdminCouriersView';
import { AdminPricingView } from './AdminPricingView';
import { AdminValidationsView } from './AdminValidationsView';
import type { DeliveryRecord, WorkspaceId } from '@/src/types';

interface AdminSpaceProps {
  onSwitchWorkspace: (workspace: WorkspaceId) => void;
}

const NAV_ITEMS: WorkspaceNavItem[] = [
  { id: 'overview', label: 'Vue générale', shortLabel: 'Aperçu', icon: LayoutGrid },
  { id: 'validations', label: 'Validations', shortLabel: 'Revues', icon: ClipboardCheck },
  { id: 'dispatch', label: 'Dispatch', shortLabel: 'Dispatch', icon: Navigation },
  { id: 'merchants', label: 'Commerçants', shortLabel: 'Boutiques', icon: Store },
  { id: 'couriers', label: 'Conducteurs', shortLabel: 'Flotte', icon: Bike },
  { id: 'pricing', label: 'Tarifs zones', shortLabel: 'Tarifs', icon: Tag },
  { id: 'payments', label: 'Paiements', shortLabel: 'Flux', icon: Wallet },
  { id: 'analytics', label: 'Analytique', shortLabel: 'Stats', icon: BarChart3 },
];

export function AdminSpace({ onSwitchWorkspace }: AdminSpaceProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryRecord | null>(null);

  const stats = summarizeDeliveries(DEMO_DELIVERIES);
  const onlineCouriers = DEMO_COURIERS.filter((c) => c.availability === 'en-ligne').length;

  return (
    <AppShell
      workspaceLabel="Espace administrateur"
      workspaceId="admin"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSwitchWorkspace={onSwitchWorkspace}
      userSummary={{
        name: 'Maquette Administration',
        subtitle: 'Accès serveur uniquement',
      }}
    >
      <div className="space-y-6">
        {activeTab !== 'validations' ? <DemoBanner /> : null}

        {activeTab === 'validations' ? <AdminValidationsView /> : null}

        {activeTab === 'overview' ? (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#123C35]">
                Supervision Dakar Nord
              </h1>
              <p className="text-sm text-[#5C6866] mt-1">
                Pilotage synthétique des zones Cambérène 2, Yoff et Parcelles Assainies (données de démonstration).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatBlock
                label="Courses suivies (démo)"
                value={String(stats.total)}
                context={`${stats.pending} en attente d’affectation`}
                tone="forest"
              />
              <StatBlock
                label="Conducteurs en ligne"
                value={`${onlineCouriers} / ${DEMO_COURIERS.length}`}
                context="Échantillon flotte pilote"
              />
              <StatBlock
                label="Commerçants démo"
                value={String(DEMO_MERCHANTS.length)}
                context="Boutiques actives et revue"
              />
              <StatBlock
                label="Volume frais (démo)"
                value={formatFcfa(stats.totalFeesFcfa)}
                context="Sur les courses affichées"
              />
            </div>

            <Card padding="none" className="overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E2E0D8]">
                <h2 className="text-sm font-semibold text-[#123C35]">
                  Activité récente des colis (démo)
                </h2>
              </div>
              <div className="divide-y divide-[#E2E0D8]">
                {DEMO_DELIVERIES.map((delivery) => (
                  <DeliveryListRow
                    key={delivery.id}
                    delivery={delivery}
                    showMerchant
                    onSelect={setSelectedDelivery}
                  />
                ))}
              </div>
            </Card>
          </div>
        ) : null}

        {activeTab === 'dispatch' ? (
          <DispatchOverview
            deliveries={DEMO_DELIVERIES}
            couriers={DEMO_COURIERS}
            onSelectDelivery={setSelectedDelivery}
          />
        ) : null}

        {activeTab === 'merchants' ? (
          <AdminMerchantsView merchants={DEMO_MERCHANTS} />
        ) : null}

        {activeTab === 'couriers' ? (
          <AdminCouriersView couriers={DEMO_COURIERS} />
        ) : null}

        {activeTab === 'pricing' ? <AdminPricingView /> : null}

        {activeTab === 'payments' ? (
          <PaymentsOverview settlements={DEMO_SETTLEMENTS} roleFilter="all" />
        ) : null}

        {activeTab === 'analytics' ? <AnalyticsOverview /> : null}
      </div>

      <DeliveryDetailSheet
        delivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
        perspective="admin"
      />
    </AppShell>
  );
}
