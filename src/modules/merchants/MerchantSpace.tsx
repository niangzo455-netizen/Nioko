import { useState } from 'react';
import {
  Calculator,
  LayoutDashboard,
  Package,
  Store,
  Wallet,
} from 'lucide-react';
import { AppShell, type WorkspaceNavItem } from '@/src/components/layout/AppShell';
import { DemoBanner } from '@/src/components/layout/DemoBanner';
import { DEMO_DELIVERIES, DEMO_MERCHANTS, DEMO_SETTLEMENTS } from '@/src/data/demoData';
import { DeliveryDetailSheet } from '@/src/modules/deliveries/DeliveryDetailSheet';
import { PaymentsOverview } from '@/src/modules/payments/PaymentsOverview';
import { MerchantDashboard } from './MerchantDashboard';
import { MerchantDeliveriesView } from './MerchantDeliveriesView';
import { MerchantTariffPreview } from './MerchantTariffPreview';
import { MerchantSettingsView } from './MerchantSettingsView';
import { MerchantLiveDeliveriesView } from './MerchantLiveDeliveriesView';
import { useAuth } from '@/src/modules/auth/AuthContext';
import { isMerchantProfileOperational } from '@/src/modules/onboarding/profileValidation';
import { PILOT_ZONE_MAP } from '@/src/config/app';
import type { DeliveryRecord, WorkspaceId } from '@/src/types';

interface MerchantSpaceProps {
  onSwitchWorkspace: (workspace: WorkspaceId) => void;
}

const NAV_ITEMS: WorkspaceNavItem[] = [
  { id: 'overview', label: 'Tableau de bord', shortLabel: 'Accueil', icon: LayoutDashboard },
  { id: 'deliveries', label: 'Mes livraisons', shortLabel: 'Colis', icon: Package },
  { id: 'simulator', label: 'Simulateur tarif', shortLabel: 'Tarifs', icon: Calculator },
  { id: 'billing', label: 'Règlements', shortLabel: 'Paiements', icon: Wallet },
  { id: 'profile', label: 'Profil boutique', shortLabel: 'Boutique', icon: Store },
];

export function MerchantSpace({ onSwitchWorkspace }: MerchantSpaceProps) {
  const { firebaseUser, userDoc, merchantProfile, isVerifiedIdentity } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryRecord | null>(null);

  const merchant = DEMO_MERCHANTS[0];
  const merchantDeliveries = DEMO_DELIVERIES.filter((d) => d.merchantId === merchant.id);

  const isLiveApprovedMerchant = Boolean(
    firebaseUser &&
      isVerifiedIdentity &&
      userDoc?.role === 'merchant' &&
      merchantProfile &&
      isMerchantProfileOperational(userDoc.accountStatus, merchantProfile)
  );

  return (
    <AppShell
      workspaceLabel="Espace commerçant"
      workspaceId="merchant"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSwitchWorkspace={onSwitchWorkspace}
      userSummary={{
        name: merchantProfile?.businessName ?? merchant.businessName,
        subtitle: merchantProfile
          ? `Commerçant · ${PILOT_ZONE_MAP[merchantProfile.zone]?.name ?? merchantProfile.zone}`
          : 'Commerçant démo · Cambérène 2',
      }}
    >
      <div className="space-y-6">
        {!(activeTab === 'deliveries' && isLiveApprovedMerchant) ? <DemoBanner /> : null}

        {activeTab === 'overview' ? (
          <MerchantDashboard
            merchant={merchant}
            deliveries={merchantDeliveries}
            onSelectDelivery={setSelectedDelivery}
            onOpenDeliveries={() => setActiveTab('deliveries')}
            onOpenSimulator={() => setActiveTab('simulator')}
          />
        ) : null}

        {activeTab === 'deliveries' ? (
          isLiveApprovedMerchant && firebaseUser && merchantProfile ? (
            <MerchantLiveDeliveriesView
              merchantUid={firebaseUser.uid}
              merchantProfile={merchantProfile}
            />
          ) : (
            <MerchantDeliveriesView
              deliveries={merchantDeliveries}
              onSelectDelivery={setSelectedDelivery}
            />
          )
        ) : null}

        {activeTab === 'simulator' ? <MerchantTariffPreview /> : null}

        {activeTab === 'billing' ? (
          <PaymentsOverview
            settlements={DEMO_SETTLEMENTS}
            roleFilter="merchant"
            title="Règlements commerçant (aperçu)"
            description="Suivi illustratif des frais de livraison et encaissements à la livraison (COD)."
          />
        ) : null}

        {activeTab === 'profile' ? (
          <MerchantSettingsView merchant={merchant} />
        ) : null}
      </div>

      <DeliveryDetailSheet
        delivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
        perspective="merchant"
      />
    </AppShell>
  );
}
