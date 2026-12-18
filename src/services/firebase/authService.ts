import {
  EmailAuthProvider,
  GoogleAuthProvider,
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  linkWithCredential,
  linkWithPhoneNumber,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { auth } from './firebaseConfig';
import {
  isAllowedSmsRegionNumber,
  isValidE164,
  normalizeToE164,
} from '@/src/utils/phone';
import { AppError } from '../errors/AppError';

let activeRecaptchaVerifier: RecaptchaVerifier | null = null;
let pendingConfirmationResult: ConfirmationResult | null = null;
let pendingPhoneMode: 'sign-in' | 'link' = 'sign-in';
let pendingInitiatorUid: string | null = null;

export function mapAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.';
    case 'auth/user-disabled':
      return 'Ce compte a été désactivé par l’administration.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Identifiants incorrects. Vérifiez votre e-mail et votre mot de passe.';
    case 'auth/email-already-in-use':
      return 'Cette adresse e-mail est déjà utilisée par un compte existant.';
    case 'auth/weak-password':
      return 'Mot de passe trop faible (minimum 6 caractères recommandés, 8+ idéal).';
    case 'auth/too-many-requests':
      return 'Trop de tentatives récentes. Patientez quelques instants avant de réessayer.';
    case 'auth/invalid-phone-number':
      return 'Numéro de téléphone invalide. Utilisez le format +221 77 123 45 67.';
    case 'auth/invalid-verification-code':
      return 'Code OTP incorrect. Vérifiez les 6 chiffres saisis.';
    case 'auth/code-expired':
      return 'Le code OTP a expiré. Demandez un nouveau code.';
    case 'auth/quota-exceeded':
    case 'auth/billing-not-enabled':
      return 'Envoi SMS indisponible. Utilisez les numéros de test Firebase en développement ou activez le fournisseur SMS dans la console.';
    case 'auth/operation-not-allowed':
      return 'Cette méthode de connexion n’est pas encore activée dans Firebase Console (Authentication → Sign-in method).';
    case 'auth/credential-already-in-use':
    case 'auth/provider-already-linked':
      return 'Cet identifiant est déjà lié à un compte existant. Aucune fusion automatique n’a été effectuée pour des raisons de sécurité.';
    case 'auth/popup-closed-by-user':
      return 'Fenêtre de connexion fermée avant la fin.';
    case 'auth/captcha-check-failed':
      return 'La vérification reCAPTCHA a échoué. Rechargez la page et réessayez.';
    case 'auth/requires-recent-login':
      return 'Pour des raisons de sécurité, reconnectez-vous avant d’effectuer cette action.';
    case 'auth/network-request-failed':
      return 'Erreur réseau. Vérifiez votre connexion Internet.';
    default:
      if (error instanceof AppError) return error.userMessage;
      return 'Authentification impossible pour le moment. Réessayez.';
  }
}

export async function signUpWithEmail(
  displayName: string,
  email: string,
  password: string
): Promise<User> {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    const cleanName = displayName.trim().slice(0, 80);
    if (cleanName) {
      await updateProfile(credential.user, { displayName: cleanName });
    }
    await sendEmailVerification(credential.user);
    return credential.user;
  } catch (error) {
    throw new AppError('UNAUTHORIZED', mapAuthErrorMessage(error), error);
  }
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    return credential.user;
  } catch (error) {
    throw new AppError('UNAUTHORIZED', mapAuthErrorMessage(error), error);
  }
}

export async function signInWithGoogle(): Promise<User> {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  } catch (error) {
    throw new AppError('UNAUTHORIZED', mapAuthErrorMessage(error), error);
  }
}

export async function resendVerificationEmail(user: User): Promise<void> {
  try {
    await sendEmailVerification(user);
  } catch (error) {
    throw new AppError('UNEXPECTED', mapAuthErrorMessage(error), error);
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (error) {
    throw new AppError('VALIDATION_ERROR', mapAuthErrorMessage(error), error);
  }
}

export function clearRecaptcha(): void {
  if (activeRecaptchaVerifier) {
    try {
      activeRecaptchaVerifier.clear();
    } catch {
      // ignore cleanup errors
    }
    activeRecaptchaVerifier = null;
  }
}

function getOrCreateRecaptcha(containerId: string): RecaptchaVerifier {
  clearRecaptcha();
  activeRecaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: 'normal',
  });
  return activeRecaptchaVerifier;
}

export async function sendPhoneOtp(
  rawPhone: string,
  recaptchaContainerId: string,
  mode: 'sign-in' | 'link' = 'sign-in'
): Promise<string> {
  const e164 = normalizeToE164(rawPhone);
  if (!isValidE164(e164)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Saisissez un numéro valide au format sénégalais (+221 77 123 45 67).'
    );
  }

  if (!isAllowedSmsRegionNumber(e164)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Seuls les numéros des régions SMS autorisées (+221 Sénégal) sont acceptés.'
    );
  }

  try {
    const verifier = getOrCreateRecaptcha(recaptchaContainerId);
    pendingPhoneMode = mode;

    if (mode === 'link') {
      const current = auth.currentUser;
      if (!current) {
        throw new AppError(
          'UNAUTHORIZED',
          'Connectez-vous avant de lier un numéro de téléphone.'
        );
      }
      pendingInitiatorUid = current.uid;
      pendingConfirmationResult = await linkWithPhoneNumber(
        current,
        e164,
        verifier
      );
    } else {
      pendingInitiatorUid = null;
      pendingConfirmationResult = await signInWithPhoneNumber(
        auth,
        e164,
        verifier
      );
    }
    return e164;
  } catch (error) {
    clearRecaptcha();
    throw new AppError('UNAUTHORIZED', mapAuthErrorMessage(error), error);
  }
}

export async function confirmPhoneOtp(otpCode: string): Promise<{
  user: User;
  mode: 'sign-in' | 'link';
}> {
  const cleanCode = otpCode.replace(/\D/g, '');
  if (cleanCode.length !== 6) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Le code de vérification doit contenir exactement 6 chiffres.'
    );
  }

  if (!pendingConfirmationResult) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Aucune demande de code active. Veuillez renvoyer un code OTP.'
    );
  }

  if (pendingPhoneMode === 'link' && auth.currentUser?.uid !== pendingInitiatorUid) {
    pendingConfirmationResult = null;
    pendingInitiatorUid = null;
    pendingPhoneMode = 'sign-in';
    throw new AppError(
      'UNAUTHORIZED',
      'La session active a changé. Relancez la liaison du numéro de téléphone.'
    );
  }

  try {
    const credential = await pendingConfirmationResult.confirm(cleanCode);
    const mode = pendingPhoneMode;
    pendingConfirmationResult = null;
    pendingInitiatorUid = null;
    pendingPhoneMode = 'sign-in';
    clearRecaptcha();
    return { user: credential.user, mode };
  } catch (error) {
    throw new AppError('UNAUTHORIZED', mapAuthErrorMessage(error), error);
  }
}

/**
 * Associe un e-mail/mot de passe au compte actuellement authentifié (ex. via téléphone)
 * en utilisant exclusivement linkWithCredential sans fusion automatique de comptes.
 */
export async function linkEmailToCurrentAccount(
  email: string,
  password: string
): Promise<User> {
  const current = auth.currentUser;
  if (!current) {
    throw new AppError(
      'UNAUTHORIZED',
      'Connectez-vous pour associer une adresse e-mail.'
    );
  }

  try {
    const credential = EmailAuthProvider.credential(email.trim(), password);
    const result = await linkWithCredential(current, credential);
    await sendEmailVerification(result.user);
    return result.user;
  } catch (error) {
    throw new AppError('UNAUTHORIZED', mapAuthErrorMessage(error), error);
  }
}

export async function refreshAuthUser(user: User): Promise<User> {
  await user.reload();
  const refreshed = auth.currentUser ?? user;
  await refreshed.getIdToken(true);
  return refreshed;
}

export async function signOutUser(): Promise<void> {
  pendingConfirmationResult = null;
  pendingInitiatorUid = null;
  pendingPhoneMode = 'sign-in';
  clearRecaptcha();
  await firebaseSignOut(auth);
}
