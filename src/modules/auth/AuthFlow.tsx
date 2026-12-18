import { useEffect, useState } from 'react';
import { AuthLayout } from './AuthLayout';
import { useAuth } from './AuthContext';
import {
  EmailLoginView,
  ForgotPasswordView,
  LoginHubView,
} from './views/LoginViews';
import { RegisterView } from './views/RegisterView';
import { PhoneLoginView, VerifyOtpView } from './views/PhoneAuthViews';
import {
  AccountSuspendedView,
  CourierPendingView,
  MerchantPendingView,
  VerifyEmailView,
} from './views/AccountStatusViews';
import {
  OnboardingCourierView,
  OnboardingMerchantView,
} from './views/OnboardingViews';
import { AccountLinkingView } from './views/AccountLinkingView';
import {
  isCourierProfileOperational,
  isMerchantProfileOperational,
} from '@/src/modules/onboarding/profileValidation';
import type { WorkspaceId } from '@/src/types';
import type { AuthScreenId } from '@/src/types/user';

interface AuthFlowProps {
  initialScreen?: AuthScreenId;
  onSelectWorkspace: (workspace: WorkspaceId) => void;
}

const TITLES: Record<AuthScreenId, { title: string; subtitle: string }> = {
  login: {
    title: 'Connexion',
    subtitle: 'Accédez à votre compte commerçant, conducteur ou administrateur.',
  },
  register: {
    title: 'Créer un compte',
    subtitle: 'Choisissez votre profil partenaire (commerçant ou conducteur moto).',
  },
  'login-email': {
    title: 'Connexion par e-mail',
    subtitle: 'Saisissez votre adresse e-mail et votre mot de passe.',
  },
  'login-phone': {
    title: 'Connexion par téléphone',
    subtitle: 'Recevez un code OTP sécurisé sur votre mobile (+221).',
  },
  'verify-otp': {
    title: 'Vérification OTP',
    subtitle: 'Entrez le code de confirmation à 6 chiffres.',
  },
  'forgot-password': {
    title: 'Mot de passe oublié',
    subtitle: 'Nous vous enverrons un lien sécurisé de réinitialisation.',
  },
  'verify-email': {
    title: 'Vérifiez votre adresse e-mail',
    subtitle: 'Cette étape protège votre compte avant la création de votre profil.',
  },
  'onboarding-merchant': {
    title: 'Profil commerçant',
    subtitle: 'Renseignez les informations de votre boutique à Dakar.',
  },
  'onboarding-courier': {
    title: 'Profil conducteur moto',
    subtitle: 'Complétez les informations de votre moto pour vérification.',
  },
  'merchant-pending': {
    title: 'Dossier boutique',
    subtitle: 'Suivi de la validation administrative de votre compte commerçant.',
  },
  'courier-pending': {
    title: 'Dossier conducteur',
    subtitle: 'Suivi de la validation administrative de votre profil moto.',
  },
  'account-suspended': {
    title: 'Compte suspendu',
    subtitle: 'Votre accès opérationnel a été temporairement désactivé.',
  },
  'account-linking': {
    title: 'Méthodes de connexion',
    subtitle: 'Associez votre e-mail et votre téléphone à ce même compte.',
  },
};

export function AuthFlow({
  initialScreen = 'login',
  onSelectWorkspace,
}: AuthFlowProps) {
  const {
    firebaseUser,
    userDoc,
    merchantProfile,
    courierProfile,
    isVerifiedIdentity,
    isAdmin,
  } = useAuth();

  const [screen, setScreen] = useState<AuthScreenId>(initialScreen);
  const [phoneForOtp, setPhoneForOtp] = useState('');
  const [phoneMode, setPhoneMode] = useState<'sign-in' | 'link'>('sign-in');

  useEffect(() => {
    if (!firebaseUser) return;
    if (
      screen === 'account-linking' ||
      screen === 'login-phone' ||
      screen === 'verify-otp' ||
      screen === 'onboarding-merchant' ||
      screen === 'onboarding-courier'
    ) {
      return;
    }
    if (
      userDoc?.accountStatus === 'suspended' ||
      merchantProfile?.verificationStatus === 'suspended' ||
      courierProfile?.verificationStatus === 'suspended'
    ) {
      setScreen('account-suspended');
      return;
    }
    if (!isVerifiedIdentity) {
      setScreen('verify-email');
      return;
    }
    if (isAdmin) {
      return;
    }
    if (userDoc?.requestedRole === 'courier' && !courierProfile) {
      setScreen('onboarding-courier');
      return;
    }
    if (courierProfile && !isCourierProfileOperational(userDoc?.accountStatus, courierProfile)) {
      setScreen('courier-pending');
      return;
    }
    if (userDoc?.requestedRole === 'merchant' && !merchantProfile) {
      setScreen('onboarding-merchant');
      return;
    }
    if (merchantProfile && !isMerchantProfileOperational(userDoc?.accountStatus, merchantProfile)) {
      setScreen('merchant-pending');
    }
  }, [firebaseUser, userDoc, merchantProfile, courierProfile, isVerifiedIdentity, isAdmin, screen]);

  const handleAfterAuth = () => {
    if (isAdmin) {
      onSelectWorkspace('admin');
      return;
    }
    if (
      userDoc?.role === 'merchant' &&
      isMerchantProfileOperational(userDoc.accountStatus, merchantProfile)
    ) {
      onSelectWorkspace('merchant');
      return;
    }
    if (
      userDoc?.role === 'courier' &&
      isCourierProfileOperational(userDoc.accountStatus, courierProfile)
    ) {
      onSelectWorkspace('courier');
    }
  };

  const meta = TITLES[screen];

  return (
    <AuthLayout
      title={meta.title}
      subtitle={meta.subtitle}
      onBackHome={() => onSelectWorkspace('home')}
      footer={
        firebaseUser && screen !== 'account-linking' && screen !== 'account-suspended' ? (
          <button
            type="button"
            onClick={() => setScreen('account-linking')}
            className="underline hover:text-[#123C35] cursor-pointer"
          >
            Gérer les méthodes de connexion liées (e-mail / téléphone)
          </button>
        ) : undefined
      }
    >
      {screen === 'login' ? (
        <LoginHubView onNavigate={setScreen} onSuccess={handleAfterAuth} />
      ) : null}

      {screen === 'login-email' ? (
        <EmailLoginView onNavigate={setScreen} onSuccess={handleAfterAuth} />
      ) : null}

      {screen === 'register' ? (
        <RegisterView
          onNavigate={setScreen}
          onRegistered={() => setScreen('verify-email')}
        />
      ) : null}

      {screen === 'forgot-password' ? (
        <ForgotPasswordView onNavigate={setScreen} />
      ) : null}

      {screen === 'login-phone' ? (
        <PhoneLoginView
          mode={phoneMode}
          onCodeSent={(e164) => {
            setPhoneForOtp(e164);
            setScreen('verify-otp');
          }}
          onCancel={() => {
            setPhoneMode('sign-in');
            setScreen(firebaseUser ? 'account-linking' : 'login');
          }}
        />
      ) : null}

      {screen === 'verify-otp' ? (
        <VerifyOtpView
          phoneE164={phoneForOtp}
          onBack={setScreen}
          onVerified={(mode) => {
            setPhoneMode('sign-in');
            if (mode === 'link') {
              setScreen('account-linking');
            } else {
              handleAfterAuth();
            }
          }}
        />
      ) : null}

      {screen === 'verify-email' ? (
        <VerifyEmailView onVerified={handleAfterAuth} />
      ) : null}

      {screen === 'onboarding-merchant' ? (
        <OnboardingMerchantView onComplete={() => setScreen('merchant-pending')} />
      ) : null}

      {screen === 'onboarding-courier' ? (
        <OnboardingCourierView onComplete={() => setScreen('courier-pending')} />
      ) : null}

      {screen === 'merchant-pending' ? (
        <MerchantPendingView
          onEditProfile={() => setScreen('onboarding-merchant')}
          onOpenLinking={() => setScreen('account-linking')}
        />
      ) : null}

      {screen === 'courier-pending' ? (
        <CourierPendingView
          onEditProfile={() => setScreen('onboarding-courier')}
          onOpenLinking={() => setScreen('account-linking')}
        />
      ) : null}

      {screen === 'account-suspended' ? <AccountSuspendedView /> : null}

      {screen === 'account-linking' ? (
        <AccountLinkingView
          onStartPhoneLink={() => {
            setPhoneMode('link');
            setScreen('login-phone');
          }}
          onDone={() => {
            if (isAdmin) onSelectWorkspace('admin');
            else if (
              userDoc?.role === 'merchant' &&
              isMerchantProfileOperational(userDoc.accountStatus, merchantProfile)
            ) {
              onSelectWorkspace('merchant');
            } else if (
              userDoc?.role === 'courier' &&
              isCourierProfileOperational(userDoc.accountStatus, courierProfile)
            ) {
              onSelectWorkspace('courier');
            } else if (merchantProfile) {
              setScreen('merchant-pending');
            } else {
              setScreen('courier-pending');
            }
          }}
        />
      ) : null}
    </AuthLayout>
  );
}
