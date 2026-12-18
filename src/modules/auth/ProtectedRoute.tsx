import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from './AuthContext';
import { AuthFlow } from './AuthFlow';
import { AuthLayout } from './AuthLayout';
import {
  isCourierProfileOperational,
  isMerchantProfileOperational,
} from '@/src/modules/onboarding/profileValidation';
import type { UserRole, WorkspaceId } from '@/src/types';

interface ProtectedRouteProps {
  requiredRole: UserRole;
  onSelectWorkspace: (workspace: WorkspaceId) => void;
  children: ReactNode;
}

export function ProtectedRoute({
  requiredRole,
  onSelectWorkspace,
  children,
}: ProtectedRouteProps) {
  const {
    firebaseUser,
    userDoc,
    merchantProfile,
    courierProfile,
    authReady,
    profileLoading,
    isVerifiedIdentity,
    isAdmin,
    signOut,
  } = useAuth();

  if (!authReady || (firebaseUser && profileLoading && !userDoc)) {
    return (
      <main className="min-h-screen bg-[#F5F4EF] flex items-center justify-center p-6">
        <div className="rounded-[20px] bg-white border border-[#E2E0D8] px-8 py-6 text-center space-y-2">
          <p className="text-sm font-semibold text-[#123C35]">
            Vérification de la session...
          </p>
          <p className="text-xs text-[#5C6866]">Chargement sécurisé Firebase.</p>
        </div>
      </main>
    );
  }

  if (!firebaseUser) {
    return (
      <AuthFlow
        initialScreen="login"
        onSelectWorkspace={onSelectWorkspace}
      />
    );
  }

  if (
    userDoc?.accountStatus === 'suspended' ||
    merchantProfile?.verificationStatus === 'suspended' ||
    courierProfile?.verificationStatus === 'suspended'
  ) {
    return (
      <AuthFlow
        initialScreen="account-suspended"
        onSelectWorkspace={onSelectWorkspace}
      />
    );
  }

  if (!isVerifiedIdentity) {
    return (
      <AuthFlow
        initialScreen="verify-email"
        onSelectWorkspace={onSelectWorkspace}
      />
    );
  }

  // Admin can inspect all three operational spaces safely
  if (isAdmin) {
    return <>{children}</>;
  }

  if (requiredRole === 'admin') {
    return (
      <AuthLayout
        title="Accès restreint"
        subtitle="Cet espace est réservé aux administrateurs NIOKO habilités."
        onBackHome={() => onSelectWorkspace('home')}
      >
        <div className="space-y-4">
          <div className="h-11 w-11 rounded-[14px] bg-[#FBE9E8] text-[#B4322B] flex items-center justify-center">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm text-[#465250] leading-relaxed">
            Votre compte ne dispose pas des droits administrateur. Les autorisations sont attribuées uniquement côté serveur.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => onSelectWorkspace('home')}>
              Retour à l’accueil
            </Button>
            <Button variant="secondary" onClick={() => void signOut()}>
              Se déconnecter
            </Button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (requiredRole === 'merchant') {
    if (!merchantProfile && (userDoc?.requestedRole === 'merchant' || userDoc?.role === 'merchant' || !userDoc?.requestedRole)) {
      return (
        <AuthFlow
          initialScreen="onboarding-merchant"
          onSelectWorkspace={onSelectWorkspace}
        />
      );
    }
    if (merchantProfile && !isMerchantProfileOperational(userDoc?.accountStatus, merchantProfile)) {
      return (
        <AuthFlow
          initialScreen="merchant-pending"
          onSelectWorkspace={onSelectWorkspace}
        />
      );
    }
    if (userDoc?.role !== 'merchant' || userDoc?.accountStatus !== 'active') {
      return (
        <AuthLayout
          title="Espace commerçant protégé"
          subtitle="Votre compte n’est pas rattaché à un rôle commerçant actif."
          onBackHome={() => onSelectWorkspace('home')}
        >
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => onSelectWorkspace('home')}>
              Retour à l’accueil
            </Button>
            <Button variant="secondary" onClick={() => void signOut()}>
              Se déconnecter
            </Button>
          </div>
        </AuthLayout>
      );
    }
  }

  if (requiredRole === 'courier') {
    if (!courierProfile) {
      return (
        <AuthFlow
          initialScreen="onboarding-courier"
          onSelectWorkspace={onSelectWorkspace}
        />
      );
    }
    if (!isCourierProfileOperational(userDoc?.accountStatus, courierProfile)) {
      return (
        <AuthFlow
          initialScreen="courier-pending"
          onSelectWorkspace={onSelectWorkspace}
        />
      );
    }
    if (userDoc?.role !== 'courier') {
      return (
        <AuthFlow
          initialScreen="courier-pending"
          onSelectWorkspace={onSelectWorkspace}
        />
      );
    }
  }

  return <>{children}</>;
}
