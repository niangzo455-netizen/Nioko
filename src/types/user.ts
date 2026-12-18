import type { Timestamp } from 'firebase/firestore';
import type { PilotZoneId, SelfAssignableRole, UserRole } from './index';

export type AccountStatus = 'pending' | 'active' | 'suspended';

export type ProfileVerificationStatus =
  | 'incomplete'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'suspended';

export type CourierVerificationStatus = ProfileVerificationStatus;

export type CourierAvailabilityStatus = 'offline' | 'online';

export type VehicleType = 'moto';

export type RoleRequestStatus = 'pending' | 'approved' | 'rejected';

export type AuditTargetType =
  | 'user'
  | 'merchantProfile'
  | 'courierProfile'
  | 'roleRequest'
  | 'delivery'
  | 'pricingRule';

export interface UserDocument {
  uid: string;
  displayName: string;
  email: string | null;
  phoneNumber: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: UserRole | null;
  requestedRole: SelfAssignableRole | null;
  accountStatus: AccountStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface MerchantProfileDocument {
  userId: string;
  businessName: string;
  ownerFullName: string;
  businessPhone: string;
  businessEmail: string | null;
  businessCategory: string;
  zone: PilotZoneId;
  address: string;
  description: string | null;
  logoUrl: string | null;
  verificationStatus: ProfileVerificationStatus;
  rejectionReason: string | null;
  reviewedAt: Timestamp | null;
  reviewedBy: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CourierProfileDocument {
  userId: string;
  fullName: string;
  phoneNumber: string;
  email: string | null;
  residenceZone: PilotZoneId;
  residenceAddress: string | null;
  vehicleType: VehicleType;
  vehicleBrandModel: string;
  vehicleRegistration: string | null;
  vehicleYear: number | null;
  verificationNotes: string | null;
  verificationStatus: ProfileVerificationStatus;
  rejectionReason: string | null;
  availabilityStatus: CourierAvailabilityStatus;
  serviceZones: PilotZoneId[];
  reviewedAt: Timestamp | null;
  reviewedBy: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface RoleRequestDocument {
  id?: string;
  userId: string;
  requestedRole: SelfAssignableRole;
  status: RoleRequestStatus;
  rejectionReason: string | null;
  submittedAt: Timestamp;
  reviewedAt: Timestamp | null;
  reviewedBy: string | null;
}

export interface AuditLogDocument {
  id?: string;
  actorId: string;
  action: string;
  targetId: string;
  targetType: AuditTargetType;
  timestamp: Timestamp;
  metadata: Record<string, string | number | boolean | null>;
}

export interface CreateMerchantProfileInput {
  businessName: string;
  ownerFullName: string;
  businessPhone: string;
  businessEmail: string | null;
  businessCategory: string;
  zone: PilotZoneId;
  address: string;
  description: string | null;
}

export interface CreateCourierProfileInput {
  fullName: string;
  phoneNumber: string;
  email: string | null;
  residenceZone: PilotZoneId;
  residenceAddress: string | null;
  vehicleType: VehicleType;
  vehicleBrandModel: string;
  vehicleRegistration: string | null;
  vehicleYear: number | null;
  verificationNotes: string | null;
  serviceZones: PilotZoneId[];
}

export type AuthScreenId =
  | 'login'
  | 'register'
  | 'login-email'
  | 'login-phone'
  | 'verify-otp'
  | 'forgot-password'
  | 'verify-email'
  | 'onboarding-merchant'
  | 'onboarding-courier'
  | 'merchant-pending'
  | 'courier-pending'
  | 'account-suspended'
  | 'account-linking';
