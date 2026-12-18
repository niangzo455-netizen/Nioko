import type {
  CourierProfile,
  DeliveryRecord,
  MerchantProfile,
  SelfAssignableRole,
  SettlementRecord,
  UserRole,
} from '@/src/types';

export interface AuthSessionSummary {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  verifiedAt: string;
}

/**
 * Contrat d'authentification Firebase Auth (implémentation prévue à l'étape suivante).
 * Important : le rôle administrateur ne peut jamais être demandé ou attribué par l'utilisateur.
 */
export interface AuthRepository {
  getCurrentSession(): Promise<AuthSessionSummary | null>;
  requestOnboardingRole(role: SelfAssignableRole): Promise<void>;
  signOut(): Promise<void>;
}

/**
 * Contrat Cloud Firestore pour les collections principales NIOKO.
 */
export interface DeliveriesRepository {
  listByMerchant(merchantId: string): Promise<DeliveryRecord[]>;
  listAvailableForCouriers(): Promise<DeliveryRecord[]>;
  listAllForAdmin(): Promise<DeliveryRecord[]>;
}

export interface MerchantsRepository {
  listAll(): Promise<MerchantProfile[]>;
}

export interface CouriersRepository {
  listAll(): Promise<CourierProfile[]>;
}

export interface PaymentsRepository {
  listSettlements(): Promise<SettlementRecord[]>;
}
