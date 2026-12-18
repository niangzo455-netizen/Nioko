import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/src/services/firebase/firebaseConfig';
import { signOutUser, refreshAuthUser } from '@/src/services/firebase/authService';
import {
  checkIsAdminServerMarker,
  ensureUserDocument,
  getCourierProfile,
  getMerchantProfile,
  syncAuthVerificationFlags,
} from '@/src/services/firebase/userService';
import type {
  CourierProfileDocument,
  MerchantProfileDocument,
  UserDocument,
} from '@/src/types/user';

interface AuthContextValue {
  firebaseUser: User | null;
  userDoc: UserDocument | null;
  merchantProfile: MerchantProfileDocument | null;
  courierProfile: CourierProfileDocument | null;
  authReady: boolean;
  profileLoading: boolean;
  profileError: string | null;
  isVerifiedIdentity: boolean;
  isAdmin: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userDoc, setUserDoc] = useState<UserDocument | null>(null);
  const [merchantProfile, setMerchantProfile] =
    useState<MerchantProfileDocument | null>(null);
  const [courierProfile, setCourierProfile] =
    useState<CourierProfileDocument | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const loadUserRecords = useCallback(async (user: User) => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const [tokenResult, markerEnabled] = await Promise.all([
        user.getIdTokenResult().catch(() => null),
        checkIsAdminServerMarker(user.uid),
      ]);
      setIsAdminVerified(
        tokenResult?.claims.admin === true || markerEnabled === true
      );

      const docData = await ensureUserDocument(user);
      const syncedDoc = await syncAuthVerificationFlags(user, docData);
      setUserDoc(syncedDoc ?? docData);

      const canReadProfiles =
        user.emailVerified === true || Boolean(user.phoneNumber);

      if (canReadProfiles) {
        const [merchant, courier] = await Promise.all([
          getMerchantProfile(user.uid).catch(() => null),
          getCourierProfile(user.uid).catch(() => null),
        ]);
        setMerchantProfile(merchant);
        setCourierProfile(courier);
      } else {
        setMerchantProfile(null);
        setCourierProfile(null);
      }
    } catch (error) {
      setIsAdminVerified(false);
      setProfileError(
        error instanceof Error
          ? 'Impossible de charger votre profil utilisateur.'
          : 'Erreur de session.'
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setUserDoc(null);
        setMerchantProfile(null);
        setCourierProfile(null);
        setProfileError(null);
        setIsAdminVerified(false);
        return;
      }

      void loadUserRecords(user);
    });

    return unsubscribe;
  }, [loadUserRecords]);

  const refreshSession = useCallback(async () => {
    if (!auth.currentUser) return;
    const reloaded = await refreshAuthUser(auth.currentUser);
    setFirebaseUser(reloaded);
    await loadUserRecords(reloaded);
  }, [loadUserRecords]);

  const signOut = useCallback(async () => {
    await signOutUser();
    setFirebaseUser(null);
    setUserDoc(null);
    setMerchantProfile(null);
    setCourierProfile(null);
    setIsAdminVerified(false);
  }, []);

  const isVerifiedIdentity = Boolean(
    firebaseUser &&
      (firebaseUser.emailVerified === true || Boolean(firebaseUser.phoneNumber))
  );

  // Admin privilege derived exclusively from trusted server claim (admin: true)
  // or server-managed /admins/{uid} marker with enabled === true.
  const isAdmin = isAdminVerified;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userDoc,
        merchantProfile,
        courierProfile,
        authReady,
        profileLoading,
        profileError,
        isVerifiedIdentity,
        isAdmin,
        refreshSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé à l’intérieur de AuthProvider.');
  }
  return ctx;
}
