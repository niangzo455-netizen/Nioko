import { useState } from 'react';
import { Bike, Map, User, Wallet } from 'lucide-react';
import { AppShell, type WorkspaceNavItem } from '@/src/components/layout/AppShell';
import { DemoBanner } from '@/src/components/layout/DemoBanner';
import { DEMO_COURIERS, DEMO_DELIVERIES, DEMO_SETTLEMENTS } from '@/src/data/demoData';
import { DeliveryDetailSheet } from '@/src/modules/deliveries/DeliveryDetailSheet';
import { PaymentsOverview } from '@/src/modules/payments/PaymentsOverview';
import { useAuth } from '@/src/modules/auth/AuthContext';
import { canCourierGoOnline } from '@/src/modules/onboarding/profileValidation';
import { setCourierAvailability } from '@/src/services/firebase/userService';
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
  const { firebaseUser, userDoc, courierProfile, isVerifiedIdentity, refreshSession } = useAuth();
  const [activeTab, setActiveTab] = useState('missions');
  const [onlinePreview, setOnlinePreview] = useState(true);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryRecord | null>(null);

  const demoCourier = DEMO_COURIERS[0];
  const isLiveCourier = Boolean(courierProfile && firebaseUser);
  const isOnline = isLiveCourier
    ? courierProfile?.availabilityStatus === 'online'
    : onlinePreview;

  const handleToggleOnline = () => {
    setAvailabilityError(null);
    if (isLiveCourier && firebaseUser && courierProfile) {
      const allowed = canCourierGoOnline({
        accountStatus: userDoc?.accountStatus,
        verificationStatus: courierProfile.verificationStatus,
        isVerifiedIdentity,
      });
      if (!allowed && !isOnline) {
        setAvailabilityError(
          'Votre compte et votre dossier doivent être approuvés avant de passer en ligne.'
        );
        return;
      }
      void setCourierAvailability(firebaseUser.uid, isOnline ? 'offline' : 'online')
        .then(() => refreshSession())
        .catch(() => {
          setAvailabilityError('Impossible de mettre à jour votre disponibilité pour le moment.');
        });
      return;
    }
    setOnlinePreview((prev) => !prev);
  };

  return (
    <AppShell
      workspaceLabel="Espace conducteur"
      workspaceId="courier"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSwitchWorkspace={onSwitchWorkspace}
      userSummary={{
        name: courierProfile?.fullName ?? demoCourier.fullName,
        subtitle: courierProfile
          ? `Moto · ${courierProfile.availabilityStatus === 'online' ? 'En ligne' : 'Hors ligne'}`
          : 'Conducteur démo · Dakar Nord',
      }}
    >
      <div className="space-y-6">
        <DemoBanner compact />

        {availabilityError ? (
          <div
            role="alert"
            className="rounded-xl border border-[#C93B2B]/30 bg-[#FDF1EF] px-4 py-3 text-sm text-[#8F261A]"
          >
            {availabilityError}
          </div>
        ) : null}

        {activeTab === 'missions' ? (
          <CourierMissionsView
            courier={demoCourier}
            deliveries={DEMO_DELIVERIES}
            onlinePreview={isOnline}
            onToggleOnline={handleToggleOnline}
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

        {activeTab === 'profile' ? <CourierProfileView courier={demoCourier} /> : null}
      </div>

      <DeliveryDetailSheet
        delivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
        perspective="courier"
      />
    </AppShell>
  );
}
