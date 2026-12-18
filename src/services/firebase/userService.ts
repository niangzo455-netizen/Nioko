import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from './firebaseConfig';
import { handleFirestoreError, OperationType } from './firestoreService';
import { normalizeToE164, isValidE164 } from '@/src/utils/phone';
import { AppError } from '../errors/AppError';
import {
  validateCourierProfileInput,
  validateMerchantProfileInput,
  validateRejectionReason,
} from '@/src/modules/onboarding/profileValidation';
import type {
  AuditTargetType,
  CourierAvailabilityStatus,
  CourierProfileDocument,
  CreateCourierProfileInput,
  CreateMerchantProfileInput,
  MerchantProfileDocument,
  RoleRequestDocument,
  UserDocument,
} from '@/src/types/user';
import type { SelfAssignableRole } from '@/src/types';

function cleanStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function cleanOptionalStr(value: string | null | undefined, maxLen: number): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : null;
}

export async function getUserDocument(uid: string): Promise<UserDocument | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserDocument) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Vérifie la présence d'un document serveur /admins/{uid} avec enabled === true.
 * Ce document n'est jamais modifiable depuis le SDK client.
 */
export async function checkIsAdminServerMarker(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.enabled === true;
  } catch {
    return false;
  }
}

export async function ensureUserDocument(
  authUser: User,
  requestedRole: SelfAssignableRole | null = null,
  fallbackDisplayName?: string
): Promise<UserDocument> {
  const existing = await getUserDocument(authUser.uid);
  if (existing) {
    return existing;
  }

  const path = `users/${authUser.uid}`;
  const displayName = cleanStr(
    fallbackDisplayName || authUser.displayName || authUser.email?.split('@')[0] || 'Utilisateur NIOKO',
    80
  );
  const phone = authUser.phoneNumber && isValidE164(authUser.phoneNumber)
    ? authUser.phoneNumber
    : null;
  const email = authUser.email ? cleanStr(authUser.email, 160) : null;

  try {
    await setDoc(doc(db, 'users', authUser.uid), {
      uid: authUser.uid,
      displayName,
      email,
      phoneNumber: phone,
      emailVerified: authUser.emailVerified === true,
      phoneVerified: Boolean(phone),
      role: null,
      requestedRole,
      accountStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await appendAuditLog({
      actorId: authUser.uid,
      action: 'USER_REGISTERED',
      targetId: authUser.uid,
      targetType: 'user',
      metadata: {
        requestedRole,
        hasEmail: Boolean(email),
        hasPhone: Boolean(phone),
      },
    });

    const created = await getUserDocument(authUser.uid);
    if (!created) {
      throw new AppError('UNEXPECTED', 'Impossible de relire le profil créé.');
    }
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncAuthVerificationFlags(
  authUser: User,
  existingDoc?: UserDocument | null
): Promise<UserDocument | null> {
  const current = existingDoc ?? (await getUserDocument(authUser.uid));
  if (!current || current.accountStatus === 'suspended') return current;

  const nextEmail = authUser.email ? cleanStr(authUser.email, 160) : current.email;
  const nextPhone =
    authUser.phoneNumber && isValidE164(authUser.phoneNumber)
      ? authUser.phoneNumber
      : current.phoneNumber;
  const nextEmailVerified =
    nextEmail === current.email
      ? current.emailVerified || authUser.emailVerified === true
      : authUser.emailVerified === true;
  const nextPhoneVerified =
    nextPhone === current.phoneNumber
      ? current.phoneVerified || Boolean(authUser.phoneNumber)
      : Boolean(authUser.phoneNumber);

  if (
    nextEmail === current.email &&
    nextPhone === current.phoneNumber &&
    nextEmailVerified === current.emailVerified &&
    nextPhoneVerified === current.phoneVerified
  ) {
    return current;
  }

  const path = `users/${authUser.uid}`;
  try {
    await updateDoc(doc(db, 'users', authUser.uid), {
      email: nextEmail,
      phoneNumber: nextPhone,
      emailVerified: nextEmailVerified,
      phoneVerified: nextPhoneVerified,
      updatedAt: serverTimestamp(),
    });
    return {
      ...current,
      email: nextEmail,
      phoneNumber: nextPhone,
      emailVerified: nextEmailVerified,
      phoneVerified: nextPhoneVerified,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitInitialRoleRequest(
  uid: string,
  requestedRole: SelfAssignableRole
): Promise<void> {
  const userDoc = await getUserDocument(uid);
  if (userDoc && userDoc.accountStatus === 'pending' && userDoc.requestedRole === null) {
    try {
      await updateDoc(doc(db, 'users', uid), {
        requestedRole,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  }

  try {
    await addDoc(collection(db, 'roleRequests'), {
      userId: uid,
      requestedRole,
      status: 'pending',
      rejectionReason: null,
      submittedAt: serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
    });

    await appendAuditLog({
      actorId: uid,
      action: 'ROLE_REQUEST_SUBMITTED',
      targetId: uid,
      targetType: 'roleRequest',
      metadata: { requestedRole },
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'roleRequests');
  }
}

// ---------- Merchant Profile CRUD ----------

export async function getMerchantProfile(
  uid: string
): Promise<MerchantProfileDocument | null> {
  const path = `merchantProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'merchantProfiles', uid));
    return snap.exists() ? (snap.data() as MerchantProfileDocument) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveMerchantProfile(
  uid: string,
  input: CreateMerchantProfileInput,
  submitMode: 'incomplete' | 'pending' = 'pending',
  existingProfile?: MerchantProfileDocument | null
): Promise<MerchantProfileDocument> {
  const phone = normalizeToE164(input.businessPhone);
  const validation = validateMerchantProfileInput(input, phone, submitMode);
  if (!validation.valid) {
    throw new AppError('VALIDATION_ERROR', validation.errors[0]);
  }

  const businessName = cleanStr(input.businessName, 100);
  const ownerFullName = cleanStr(input.ownerFullName, 100);
  const businessEmail = cleanOptionalStr(input.businessEmail, 160);
  const address = cleanStr(input.address, 200);
  const description = cleanOptionalStr(input.description, 500);
  const current = existingProfile !== undefined ? existingProfile : await getMerchantProfile(uid);

  const path = `merchantProfiles/${uid}`;
  try {
    if (!current) {
      await setDoc(doc(db, 'merchantProfiles', uid), {
        userId: uid,
        businessName,
        ownerFullName,
        businessPhone: phone,
        businessEmail,
        businessCategory: input.businessCategory,
        zone: input.zone,
        address,
        description,
        logoUrl: null,
        verificationStatus: submitMode,
        rejectionReason: null,
        reviewedAt: null,
        reviewedBy: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (submitMode === 'pending') {
        await submitInitialRoleRequest(uid, 'merchant');
      }

      await appendAuditLog({
        actorId: uid,
        action: 'MERCHANT_PROFILE_CREATED',
        targetId: uid,
        targetType: 'merchantProfile',
        metadata: { zone: input.zone, verificationStatus: submitMode },
      });
    } else {
      const canTransition =
        current.verificationStatus === 'incomplete' ||
        current.verificationStatus === 'rejected';
      const nextStatus = canTransition ? submitMode : current.verificationStatus;
      const nextRejectionReason = canTransition && submitMode === 'pending'
        ? null
        : current.rejectionReason;
      const isResubmission =
        current.verificationStatus === 'rejected' && nextStatus === 'pending';

      await updateDoc(doc(db, 'merchantProfiles', uid), {
        businessName,
        ownerFullName,
        businessPhone: phone,
        businessEmail,
        businessCategory: input.businessCategory,
        zone: input.zone,
        address,
        description,
        logoUrl: current.logoUrl ?? null,
        verificationStatus: nextStatus,
        rejectionReason: nextRejectionReason,
        updatedAt: serverTimestamp(),
      });

      if (
        (current.verificationStatus === 'incomplete' && nextStatus === 'pending') ||
        isResubmission
      ) {
        await submitInitialRoleRequest(uid, 'merchant');
      }

      await appendAuditLog({
        actorId: uid,
        action: isResubmission
          ? 'MERCHANT_PROFILE_RESUBMITTED'
          : 'MERCHANT_PROFILE_UPDATED',
        targetId: uid,
        targetType: 'merchantProfile',
        metadata: { zone: input.zone, verificationStatus: nextStatus },
      });
    }

    const saved = await getMerchantProfile(uid);
    if (!saved) {
      throw new AppError('UNEXPECTED', 'Impossible de charger le profil commerçant.');
    }
    return saved;
  } catch (error) {
    handleFirestoreError(error, current ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function createMerchantProfile(
  uid: string,
  input: CreateMerchantProfileInput
): Promise<MerchantProfileDocument> {
  return saveMerchantProfile(uid, input, 'pending');
}

// ---------- Courier Profile CRUD ----------

export async function getCourierProfile(
  uid: string
): Promise<CourierProfileDocument | null> {
  const path = `courierProfiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'courierProfiles', uid));
    return snap.exists() ? (snap.data() as CourierProfileDocument) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCourierProfile(
  uid: string,
  input: CreateCourierProfileInput,
  submitMode: 'incomplete' | 'pending' = 'pending',
  existingProfile?: CourierProfileDocument | null
): Promise<CourierProfileDocument> {
  const phone = normalizeToE164(input.phoneNumber);
  const validation = validateCourierProfileInput(input, phone, submitMode);
  if (!validation.valid) {
    throw new AppError('VALIDATION_ERROR', validation.errors[0]);
  }

  const fullName = cleanStr(input.fullName, 100);
  const email = cleanOptionalStr(input.email, 160);
  const residenceAddress = cleanOptionalStr(input.residenceAddress, 200);
  const vehicleBrandModel = cleanStr(input.vehicleBrandModel, 80);
  const vehicleRegistration = input.vehicleRegistration?.trim()
    ? cleanStr(input.vehicleRegistration.toUpperCase(), 24)
    : null;
  const vehicleYear =
    typeof input.vehicleYear === 'number' && Number.isInteger(input.vehicleYear)
      ? input.vehicleYear
      : null;
  const verificationNotes = cleanOptionalStr(input.verificationNotes, 500);
  const serviceZones = input.serviceZones.slice(0, 3);
  const current = existingProfile !== undefined ? existingProfile : await getCourierProfile(uid);

  const path = `courierProfiles/${uid}`;
  try {
    if (!current) {
      await setDoc(doc(db, 'courierProfiles', uid), {
        userId: uid,
        fullName,
        phoneNumber: phone,
        email,
        residenceZone: input.residenceZone,
        residenceAddress,
        vehicleType: 'moto',
        vehicleBrandModel,
        vehicleRegistration,
        vehicleYear,
        verificationNotes,
        verificationStatus: submitMode,
        rejectionReason: null,
        availabilityStatus: 'offline',
        serviceZones,
        reviewedAt: null,
        reviewedBy: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (submitMode === 'pending') {
        await submitInitialRoleRequest(uid, 'courier');
      }

      await appendAuditLog({
        actorId: uid,
        action: 'COURIER_PROFILE_CREATED',
        targetId: uid,
        targetType: 'courierProfile',
        metadata: { vehicleType: 'moto', verificationStatus: submitMode },
      });
    } else {
      const canTransition =
        current.verificationStatus === 'incomplete' ||
        current.verificationStatus === 'rejected';
      const nextStatus = canTransition ? submitMode : current.verificationStatus;
      const nextRejectionReason = canTransition && submitMode === 'pending'
        ? null
        : current.rejectionReason;
      const isResubmission =
        current.verificationStatus === 'rejected' && nextStatus === 'pending';

      await updateDoc(doc(db, 'courierProfiles', uid), {
        fullName,
        phoneNumber: phone,
        email,
        residenceZone: input.residenceZone,
        residenceAddress,
        vehicleType: 'moto',
        vehicleBrandModel,
        vehicleRegistration,
        vehicleYear,
        verificationNotes,
        serviceZones,
        verificationStatus: nextStatus,
        rejectionReason: nextRejectionReason,
        updatedAt: serverTimestamp(),
      });

      if (
        (current.verificationStatus === 'incomplete' && nextStatus === 'pending') ||
        isResubmission
      ) {
        await submitInitialRoleRequest(uid, 'courier');
      }

      await appendAuditLog({
        actorId: uid,
        action: isResubmission
          ? 'COURIER_PROFILE_RESUBMITTED'
          : 'COURIER_PROFILE_UPDATED',
        targetId: uid,
        targetType: 'courierProfile',
        metadata: { vehicleType: 'moto', verificationStatus: nextStatus },
      });
    }

    const saved = await getCourierProfile(uid);
    if (!saved) {
      throw new AppError('UNEXPECTED', 'Impossible de charger le profil conducteur.');
    }
    return saved;
  } catch (error) {
    handleFirestoreError(error, current ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function createCourierProfile(
  uid: string,
  input: CreateCourierProfileInput
): Promise<CourierProfileDocument> {
  return saveCourierProfile(uid, input, 'pending');
}

export async function listMyRoleRequests(uid: string): Promise<RoleRequestDocument[]> {
  try {
    const q = query(
      collection(db, 'roleRequests'),
      where('userId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((item) => ({
      id: item.id,
      ...(item.data() as RoleRequestDocument),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roleRequests');
  }
}

export async function setCourierAvailability(
  uid: string,
  status: CourierAvailabilityStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'courierProfiles', uid), {
      availabilityStatus: status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `courierProfiles/${uid}`);
  }
}

// ---------- Admin Validation Operations (client helpers enforced by Firestore Security Rules) ----------
// NOTE: Sur ce projet Starter Tier, ces opérations sont protégées par les règles Firestore (isAdmin()).
// L'attribution du rôle 'admin' est strictement interdite depuis ce code client.

export interface AdminDirectorySnapshot {
  users: UserDocument[];
  merchants: MerchantProfileDocument[];
  couriers: CourierProfileDocument[];
  roleRequests: RoleRequestDocument[];
}

export async function loadAdminValidationDirectory(): Promise<AdminDirectorySnapshot> {
  try {
    const [usersSnap, merchantsSnap, couriersSnap, requestsSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(100))),
      getDocs(query(collection(db, 'merchantProfiles'), limit(100))),
      getDocs(query(collection(db, 'courierProfiles'), limit(100))),
      getDocs(query(collection(db, 'roleRequests'), limit(100))),
    ]);

    return {
      users: usersSnap.docs.map((d) => d.data() as UserDocument),
      merchants: merchantsSnap.docs.map((d) => d.data() as MerchantProfileDocument),
      couriers: couriersSnap.docs.map((d) => d.data() as CourierProfileDocument),
      roleRequests: requestsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as RoleRequestDocument),
      })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminDirectory');
  }
}

export async function listPendingRoleRequestsForAdmin(): Promise<RoleRequestDocument[]> {
  try {
    const q = query(
      collection(db, 'roleRequests'),
      where('status', '==', 'pending'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((item) => ({
      id: item.id,
      ...(item.data() as RoleRequestDocument),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roleRequests');
  }
}

export async function adminReviewApplication(params: {
  adminUid: string;
  targetUid: string;
  targetRole: SelfAssignableRole;
  decision: 'approved' | 'rejected' | 'suspended';
  rejectionReason?: string;
  roleRequestId?: string;
}): Promise<void> {
  let cleanReason: string | null = null;
  if (params.decision === 'rejected') {
    const check = validateRejectionReason(params.rejectionReason ?? '');
    if (!check.valid) {
      throw new AppError('VALIDATION_ERROR', check.errors[0]);
    }
    cleanReason = cleanStr(params.rejectionReason ?? '', 300);
  } else if (params.rejectionReason && params.rejectionReason.trim()) {
    cleanReason = cleanStr(params.rejectionReason, 300);
  }

  const profileCollection =
    params.targetRole === 'merchant' ? 'merchantProfiles' : 'courierProfiles';
  const nextAccountStatus =
    params.decision === 'approved'
      ? 'active'
      : params.decision === 'suspended'
        ? 'suspended'
        : 'pending';
  const nextRole = params.decision === 'approved' ? params.targetRole : null;
  const actionLabel =
    params.decision === 'approved'
      ? params.targetRole === 'merchant'
        ? 'ADMIN_APPROVED_MERCHANT'
        : 'ADMIN_APPROVED_COURIER'
      : params.decision === 'rejected'
        ? params.targetRole === 'merchant'
          ? 'ADMIN_REJECTED_MERCHANT'
          : 'ADMIN_REJECTED_COURIER'
        : params.targetRole === 'merchant'
          ? 'ADMIN_SUSPENDED_MERCHANT'
          : 'ADMIN_SUSPENDED_COURIER';

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, 'users', params.targetUid), {
      role: nextRole,
      accountStatus: nextAccountStatus,
      updatedAt: serverTimestamp(),
    });

    if (params.targetRole === 'merchant') {
      batch.update(doc(db, 'merchantProfiles', params.targetUid), {
        verificationStatus: params.decision,
        rejectionReason: params.decision === 'approved' ? null : cleanReason,
        reviewedAt: serverTimestamp(),
        reviewedBy: params.adminUid,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(doc(db, 'courierProfiles', params.targetUid), {
        verificationStatus: params.decision,
        rejectionReason: params.decision === 'approved' ? null : cleanReason,
        availabilityStatus: 'offline',
        reviewedAt: serverTimestamp(),
        reviewedBy: params.adminUid,
        updatedAt: serverTimestamp(),
      });
    }

    if (params.roleRequestId && params.decision !== 'suspended') {
      batch.update(doc(db, 'roleRequests', params.roleRequestId), {
        status: params.decision === 'approved' ? 'approved' : 'rejected',
        rejectionReason: params.decision === 'approved' ? null : cleanReason,
        reviewedAt: serverTimestamp(),
        reviewedBy: params.adminUid,
      });
    }

    batch.set(doc(collection(db, 'auditLogs')), {
      actorId: params.adminUid,
      action: actionLabel,
      targetId: params.targetUid,
      targetType: profileCollection === 'merchantProfiles' ? 'merchantProfile' : 'courierProfile',
      timestamp: serverTimestamp(),
      metadata: {
        decision: params.decision,
        targetRole: params.targetRole,
        hasReason: Boolean(cleanReason),
      },
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${profileCollection}/${params.targetUid}`);
  }
}

export async function appendAuditLog(entry: {
  actorId: string;
  action: string;
  targetId: string;
  targetType: AuditTargetType;
  metadata: Record<string, string | number | boolean | null>;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'auditLogs'), {
      actorId: entry.actorId,
      action: cleanStr(entry.action, 64),
      targetId: entry.targetId,
      targetType: entry.targetType,
      timestamp: serverTimestamp(),
      metadata: entry.metadata,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'auditLogs');
  }
}
