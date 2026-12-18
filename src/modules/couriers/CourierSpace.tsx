import { useState } from 'react';
import { Bike, Map, User, Wallet } from 'lucide-react';
import { AppShell, type WorkspaceNavItem } from '@/src/components/layout/AppShell';
import { DemoBanner } from '@/src/components/layout/DemoBanner';
import { DEMO_COURIERS, DEMO_DELIVERIES, DEMO_SETTLEMENTS } from '@/src/data/demoData';
import { DeliveryDetailSheet } from '@/src/modules/deliveries/DeliveryDetailSheet';
import { PaymentsOverview } from '@/src/modules/payments/PaymentsOverview';
import { CourierMissionsView } from './CourierMissionsView';
import { CourierMapView } from './CourierMapView';
import { CourierProfileView } from './CourierProfileView';
import type { DeliveryRecord, WorkspaceId } from '@/src/types';

interface CourierSpaceProps {
  onSwitchWorkspace: (workspace: WorkspaceId) => void;
}

const NAV_ITEMS: WorkspaceNavItem[] = [
  { id: 'missions', label: 'Missions', shortLabel: 'Missions', icon: Bike },
  { id: 'map', label: 'Zones pilotes', shortLabel: 'Zones', icon: Map },
  { id: 'earnings', label: 'Revenus', shortLabel: 'Gains', icon: Wallet },
  { id: 'profile', label: 'Profil moto', shortLabel: 'Profil', icon: User },
];

export function CourierSpace({ onSwitchWorkspace }: CourierSpaceProps) {
  const [activeTab, setActiveTab] = useState('missions');
  const [onlinePreview, setOnlinePreview] = useState(true);
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryRecord | null>(null);

  const courier = DEMO_COURIERS[0];

  return (
    <AppShell
      workspaceLabel="Espace conducteur"
      workspaceId="courier"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSwitchWorkspace={onSwitchWorkspace}
      userSummary={{
        name: courier.fullName,
        subtitle: 'Conducteur démo · Dakar Nord',
      }}
    >
      <div className="space-y-6">
        <DemoBanner compact />

        {activeTab === 'missions' ? (
          <CourierMissionsView
            courier={courier}
            deliveries={DEMO_DELIVERIES}
            onlinePreview={onlinePreview}
            onToggleOnline={() => setOnlinePreview((prev) => !prev)}
            onSelectDelivery={setSelectedDelivery}
          />
        ) : null}

        {activeTab === 'map' ? <CourierMapView /> : null}

        {activeTab === 'earnings' ? (
          <PaymentsOverview
            settlements={DEMO_SETTLEMENTS}
            roleFilter="courier"
            title="Revenus conducteur (aperçu)"
            description="Historique illustratif des reversements Wave et Orange Money."
          />
        ) : null}

        {activeTab === 'profile' ? <CourierProfileView courier={courier} /> : null}
      </div>

      <DeliveryDetailSheet
        delivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
        perspective="courier"
      />
    </AppShell>
  );
}
