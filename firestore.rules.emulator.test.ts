import test, { after, before, beforeEach } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

const PROJECT_ID = 'nioko-security-audit';
const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');

let testEnv: RulesTestEnvironment;

function verifiedEmailCtx(uid: string, email: string) {
  return testEnv.authenticatedContext(uid, {
    email,
    email_verified: true,
  });
}

function unverifiedEmailCtx(uid: string, email: string) {
  return testEnv.authenticatedContext(uid, {
    email,
    email_verified: false,
  });
}

function adminClaimCtx(uid: string) {
  return testEnv.authenticatedContext(uid, {
    email: 'ops-admin@nioko.sn',
    email_verified: true,
    admin: true,
  });
}

async function seedBaseData() {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const ts = new Date('2026-01-10T10:00:00.000Z');

    await setDoc(doc(db, 'admins', 'admin-marker-uid'), { enabled: true });
    await setDoc(doc(db, 'admins', 'disabled-admin-uid'), { enabled: false });

    await setDoc(doc(db, 'users', 'merchant-a'), {
      uid: 'merchant-a',
      displayName: 'Boutique Alpha',
      email: 'alpha@nioko.sn',
      phoneNumber: null,
      emailVerified: true,
      phoneVerified: false,
      role: 'merchant',
      requestedRole: 'merchant',
      accountStatus: 'active',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'users', 'merchant-b'), {
      uid: 'merchant-b',
      displayName: 'Boutique Beta',
      email: 'beta@nioko.sn',
      phoneNumber: null,
      emailVerified: true,
      phoneVerified: false,
      role: 'merchant',
      requestedRole: 'merchant',
      accountStatus: 'active',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'users', 'merchant-rejected'), {
      uid: 'merchant-rejected',
      displayName: 'Boutique Rejetée',
      email: 'rejected@nioko.sn',
      phoneNumber: null,
      emailVerified: true,
      phoneVerified: false,
      role: null,
      requestedRole: 'merchant',
      accountStatus: 'pending',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'users', 'courier-pending'), {
      uid: 'courier-pending',
      displayName: 'Moussa Conducteur',
      email: 'moussa@nioko.sn',
      phoneNumber: '+221771234567',
      emailVerified: true,
      phoneVerified: true,
      role: null,
      requestedRole: 'courier',
      accountStatus: 'pending',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'users', 'courier-rejected'), {
      uid: 'courier-rejected',
      displayName: 'Modou Conducteur',
      email: 'modou@nioko.sn',
      phoneNumber: '+221775551100',
      emailVerified: true,
      phoneVerified: true,
      role: null,
      requestedRole: 'courier',
      accountStatus: 'pending',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'users', 'courier-approved'), {
      uid: 'courier-approved',
      displayName: 'Ibrahima Conducteur',
      email: 'ibrahima@nioko.sn',
      phoneNumber: '+221779876543',
      emailVerified: true,
      phoneVerified: true,
      role: 'courier',
      requestedRole: 'courier',
      accountStatus: 'active',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'users', 'courier-approved-pending-acct'), {
      uid: 'courier-approved-pending-acct',
      displayName: 'Saliou Conducteur',
      email: 'saliou@nioko.sn',
      phoneNumber: '+221778889900',
      emailVerified: true,
      phoneVerified: true,
      role: null,
      requestedRole: 'courier',
      accountStatus: 'pending',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'users', 'suspended-user'), {
      uid: 'suspended-user',
      displayName: 'Compte Suspendu',
      email: 'suspended@nioko.sn',
      phoneNumber: null,
      emailVerified: true,
      phoneVerified: false,
      role: 'merchant',
      requestedRole: 'merchant',
      accountStatus: 'suspended',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'merchantProfiles', 'merchant-a'), {
      userId: 'merchant-a',
      businessName: 'Atelier Alpha',
      ownerFullName: 'Awa Diop',
      businessPhone: '+221771112233',
      businessEmail: 'alpha@nioko.sn',
      businessCategory: 'Vêtements et accessoires',
      zone: 'camberene-2',
      address: 'Cambérène 2 Villa 12',
      description: 'Boutique mode urbaine',
      logoUrl: null,
      verificationStatus: 'approved',
      rejectionReason: null,
      reviewedAt: ts,
      reviewedBy: 'admin-marker-uid',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'merchantProfiles', 'merchant-b'), {
      userId: 'merchant-b',
      businessName: 'Atelier Beta',
      ownerFullName: 'Mariama Ba',
      businessPhone: '+221773334455',
      businessEmail: 'beta@nioko.sn',
      businessCategory: 'Chaussures',
      zone: 'yoff',
      address: 'Yoff Layène Villa 8',
      description: null,
      logoUrl: null,
      verificationStatus: 'approved',
      rejectionReason: null,
      reviewedAt: ts,
      reviewedBy: 'admin-marker-uid',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'merchantProfiles', 'merchant-rejected'), {
      userId: 'merchant-rejected',
      businessName: 'Boutique Test',
      ownerFullName: 'Binta Fall',
      businessPhone: '+221772223344',
      businessEmail: 'rejected@nioko.sn',
      businessCategory: 'Chaussures',
      zone: 'yoff',
      address: 'Yoff Route 1',
      description: null,
      logoUrl: null,
      verificationStatus: 'rejected',
      rejectionReason: 'Adresse trop imprécise pour la collecte.',
      reviewedAt: ts,
      reviewedBy: 'admin-marker-uid',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'pricingRules', 'camberene-2__yoff'), {
      ruleId: 'camberene-2__yoff',
      fromZone: 'camberene-2',
      toZone: 'yoff',
      active: true,
      baseFeeFcfa: 1500,
      extraParcelFeeFcfa: 300,
      currency: 'FCFA',
      version: 1,
      label: 'Cambérène 2 → Yoff',
      estimatedMinutes: 26,
      updatedAt: ts,
      updatedBy: 'admin-marker-uid',
    });

    await setDoc(doc(db, 'pricingRules', 'yoff__parcelles-assainies'), {
      ruleId: 'yoff__parcelles-assainies',
      fromZone: 'yoff',
      toZone: 'parcelles-assainies',
      active: false,
      baseFeeFcfa: 1500,
      extraParcelFeeFcfa: 300,
      currency: 'FCFA',
      version: 1,
      label: 'Yoff → Parcelles Assainies (inactive)',
      estimatedMinutes: 28,
      updatedAt: ts,
      updatedBy: 'admin-marker-uid',
    });

    await setDoc(doc(db, 'courierProfiles', 'courier-pending'), {
      userId: 'courier-pending',
      fullName: 'Moussa Conducteur',
      phoneNumber: '+221771234567',
      email: 'moussa@nioko.sn',
      residenceZone: 'camberene-2',
      residenceAddress: 'Villa 4',
      vehicleType: 'moto',
      vehicleBrandModel: 'Honda Wave 110',
      vehicleRegistration: 'DK-100-AA',
      vehicleYear: 2022,
      verificationNotes: null,
      verificationStatus: 'pending',
      rejectionReason: null,
      availabilityStatus: 'offline',
      serviceZones: ['camberene-2'],
      reviewedAt: null,
      reviewedBy: null,
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'courierProfiles', 'courier-rejected'), {
      userId: 'courier-rejected',
      fullName: 'Modou Conducteur',
      phoneNumber: '+221775551100',
      email: 'modou@nioko.sn',
      residenceZone: 'yoff',
      residenceAddress: null,
      vehicleType: 'moto',
      vehicleBrandModel: 'TVS Apache',
      vehicleRegistration: null,
      vehicleYear: null,
      verificationNotes: null,
      verificationStatus: 'rejected',
      rejectionReason: 'Modèle moto à préciser.',
      availabilityStatus: 'offline',
      serviceZones: ['yoff'],
      reviewedAt: ts,
      reviewedBy: 'admin-marker-uid',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'courierProfiles', 'courier-approved'), {
      userId: 'courier-approved',
      fullName: 'Ibrahima Conducteur',
      phoneNumber: '+221779876543',
      email: 'ibrahima@nioko.sn',
      residenceZone: 'yoff',
      residenceAddress: 'Yoff Layène',
      vehicleType: 'moto',
      vehicleBrandModel: 'Yamaha Crux 110',
      vehicleRegistration: 'DK-200-BB',
      vehicleYear: 2023,
      verificationNotes: null,
      verificationStatus: 'approved',
      rejectionReason: null,
      availabilityStatus: 'offline',
      serviceZones: ['yoff', 'parcelles-assainies'],
      reviewedAt: ts,
      reviewedBy: 'admin-marker-uid',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'courierProfiles', 'courier-approved-pending-acct'), {
      userId: 'courier-approved-pending-acct',
      fullName: 'Saliou Conducteur',
      phoneNumber: '+221778889900',
      email: 'saliou@nioko.sn',
      residenceZone: 'parcelles-assainies',
      residenceAddress: null,
      vehicleType: 'moto',
      vehicleBrandModel: 'Bajaj Boxer',
      vehicleRegistration: null,
      vehicleYear: 2021,
      verificationNotes: null,
      verificationStatus: 'approved',
      rejectionReason: null,
      availabilityStatus: 'offline',
      serviceZones: ['parcelles-assainies'],
      reviewedAt: ts,
      reviewedBy: 'admin-marker-uid',
      createdAt: ts,
      updatedAt: ts,
    });

    await setDoc(doc(db, 'roleRequests', 'req-1'), {
      userId: 'courier-pending',
      requestedRole: 'courier',
      status: 'pending',
      rejectionReason: null,
      submittedAt: ts,
      reviewedAt: null,
      reviewedBy: null,
    });

    await setDoc(doc(db, 'roleRequests', 'req-2'), {
      userId: 'merchant-a',
      requestedRole: 'merchant',
      status: 'approved',
      rejectionReason: null,
      submittedAt: ts,
      reviewedAt: ts,
      reviewedBy: 'admin-marker-uid',
    });

    await setDoc(doc(db, 'auditLogs', 'log-1'), {
      actorId: 'courier-pending',
      action: 'USER_REGISTERED',
      targetId: 'courier-pending',
      targetType: 'user',
      timestamp: ts,
      metadata: { requestedRole: 'courier' },
    });

    // Collections reserved for later steps (default-deny)
    await setDoc(doc(db, 'deliveries', 'del-1'), { merchantId: 'merchant-a', feeFcfa: 1500 });
    await setDoc(doc(db, 'orders', 'ord-1'), { merchantId: 'merchant-a', amountFcfa: 5000 });
    await setDoc(doc(db, 'courierEarnings', 'courier-approved'), { balanceFcfa: 12000 });
  });
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync(RULES_PATH, 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await seedBaseData();
});

after(async () => {
  await testEnv.cleanup();
});

test('1. Unauthenticated users are denied across private and future collections', async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, 'users', 'merchant-a')));
  await assertFails(getDoc(doc(db, 'merchantProfiles', 'merchant-a')));
  await assertFails(getDoc(doc(db, 'courierProfiles', 'courier-approved')));
  await assertFails(getDoc(doc(db, 'roleRequests', 'req-1')));
  await assertFails(getDoc(doc(db, 'auditLogs', 'log-1')));
  await assertFails(getDoc(doc(db, 'admins', 'admin-marker-uid')));
  await assertFails(getDoc(doc(db, 'deliveries', 'del-1')));
});

test('2. Merchant creates (incomplete then pending), updates own profile, and resubmits after rejection', async () => {
  // New merchant saves draft (incomplete) with partial address
  const newDb = verifiedEmailCtx('new-merchant', 'owner@boutique.sn').firestore();
  await assertSucceeds(
    setDoc(doc(newDb, 'users', 'new-merchant'), {
      uid: 'new-merchant',
      displayName: 'Atelier Dakar',
      email: 'owner@boutique.sn',
      phoneNumber: null,
      emailVerified: true,
      phoneVerified: false,
      role: null,
      requestedRole: 'merchant',
      accountStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    setDoc(doc(newDb, 'merchantProfiles', 'new-merchant'), {
      userId: 'new-merchant',
      businessName: 'Atelier Dakar',
      ownerFullName: '',
      businessPhone: '+221774445566',
      businessEmail: 'owner@boutique.sn',
      businessCategory: 'Cosmétiques et beauté',
      zone: 'parcelles-assainies',
      address: '',
      description: null,
      logoUrl: null,
      verificationStatus: 'incomplete',
      rejectionReason: null,
      reviewedAt: null,
      reviewedBy: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  // Cannot submit pending without ownerFullName (>=2) and address (>=4)
  await assertFails(
    updateDoc(doc(newDb, 'merchantProfiles', 'new-merchant'), {
      verificationStatus: 'pending',
      updatedAt: serverTimestamp(),
    })
  );
  // Completes fields and submits as pending
  await assertSucceeds(
    updateDoc(doc(newDb, 'merchantProfiles', 'new-merchant'), {
      ownerFullName: 'Fatou Ndiaye',
      address: 'Parcelles Assainies Unité 14',
      description: 'Soins naturels',
      verificationStatus: 'pending',
      rejectionReason: null,
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    setDoc(doc(newDb, 'auditLogs', 'log-m-create'), {
      actorId: 'new-merchant',
      action: 'MERCHANT_PROFILE_CREATED',
      targetId: 'new-merchant',
      targetType: 'merchantProfile',
      timestamp: serverTimestamp(),
      metadata: { status: 'pending' },
    })
  );

  // Invalid category rejected by schema rules
  await assertFails(
    updateDoc(doc(newDb, 'merchantProfiles', 'new-merchant'), {
      businessCategory: 'Catégorie Invalide',
      updatedAt: serverTimestamp(),
    })
  );

  // Existing rejected merchant can resubmit to pending and clear rejectionReason
  const rejDb = verifiedEmailCtx('merchant-rejected', 'rejected@nioko.sn').firestore();
  await assertSucceeds(
    updateDoc(doc(rejDb, 'merchantProfiles', 'merchant-rejected'), {
      address: 'Yoff Tonghor, rue 12 face pharmacie',
      verificationStatus: 'pending',
      rejectionReason: null,
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    setDoc(doc(rejDb, 'auditLogs', 'log-m-resubmit'), {
      actorId: 'merchant-rejected',
      action: 'MERCHANT_PROFILE_RESUBMITTED',
      targetId: 'merchant-rejected',
      targetType: 'merchantProfile',
      timestamp: serverTimestamp(),
      metadata: { status: 'pending' },
    })
  );
});

test('3. Merchant cannot modify or read another merchant profile or deliveries', async () => {
  const db = verifiedEmailCtx('merchant-b', 'beta@nioko.sn').firestore();
  await assertFails(getDoc(doc(db, 'merchantProfiles', 'merchant-a')));
  await assertFails(getDoc(doc(db, 'users', 'merchant-a')));
  await assertFails(
    updateDoc(doc(db, 'merchantProfiles', 'merchant-a'), {
      businessName: 'Hijacked',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(getDoc(doc(db, 'deliveries', 'del-1')));
  await assertFails(getDoc(doc(db, 'orders', 'ord-1')));
});

test('4. Courier creates (incomplete then pending), updates own moto profile, and resubmits after rejection', async () => {
  const newDb = testEnv
    .authenticatedContext('new-courier', { phone_number: '+221776665544' })
    .firestore();
  await assertSucceeds(
    setDoc(doc(newDb, 'users', 'new-courier'), {
      uid: 'new-courier',
      displayName: 'Cheikh Dieng',
      email: null,
      phoneNumber: '+221776665544',
      emailVerified: false,
      phoneVerified: true,
      role: null,
      requestedRole: 'courier',
      accountStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  // Draft moto profile with optional fields null
  await assertSucceeds(
    setDoc(doc(newDb, 'courierProfiles', 'new-courier'), {
      userId: 'new-courier',
      fullName: 'Cheikh Dieng',
      phoneNumber: '+221776665544',
      email: null,
      residenceZone: 'yoff',
      residenceAddress: null,
      vehicleType: 'moto',
      vehicleBrandModel: '',
      vehicleRegistration: null,
      vehicleYear: null,
      verificationNotes: null,
      verificationStatus: 'incomplete',
      rejectionReason: null,
      availabilityStatus: 'offline',
      serviceZones: [],
      reviewedAt: null,
      reviewedBy: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  // Cannot submit non-moto vehicleType
  await assertFails(
    updateDoc(doc(newDb, 'courierProfiles', 'new-courier'), {
      vehicleType: 'voiture',
      updatedAt: serverTimestamp(),
    })
  );
  // Submit as pending with brand/model and at least 1 serviceZone
  await assertSucceeds(
    updateDoc(doc(newDb, 'courierProfiles', 'new-courier'), {
      vehicleBrandModel: 'Honda Wave 110',
      serviceZones: ['yoff', 'camberene-2'],
      verificationStatus: 'pending',
      rejectionReason: null,
      updatedAt: serverTimestamp(),
    })
  );

  // Rejected courier resubmits cleanly
  const rejDb = verifiedEmailCtx('courier-rejected', 'modou@nioko.sn').firestore();
  await assertSucceeds(
    updateDoc(doc(rejDb, 'courierProfiles', 'courier-rejected'), {
      vehicleBrandModel: 'TVS Apache RTR 160',
      verificationStatus: 'pending',
      rejectionReason: null,
      updatedAt: serverTimestamp(),
    })
  );
});

test('5. Courier cannot self-approve, reject, suspend, or touch earnings/future fields', async () => {
  const pendingDb = verifiedEmailCtx('courier-pending', 'moussa@nioko.sn').firestore();
  await assertFails(
    updateDoc(doc(pendingDb, 'courierProfiles', 'courier-pending'), {
      verificationStatus: 'approved',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(pendingDb, 'courierProfiles', 'courier-pending'), {
      verificationStatus: 'rejected',
      rejectionReason: 'Auto rejet',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(pendingDb, 'courierProfiles', 'courier-pending'), {
      verificationStatus: 'suspended',
      updatedAt: serverTimestamp(),
    })
  );

  const approvedDb = verifiedEmailCtx('courier-approved', 'ibrahima@nioko.sn').firestore();
  await assertFails(
    updateDoc(doc(approvedDb, 'courierEarnings', 'courier-approved'), { balanceFcfa: 999999 })
  );
  await assertFails(
    updateDoc(doc(approvedDb, 'courierProfiles', 'courier-approved'), {
      balanceFcfa: 999999,
      updatedAt: serverTimestamp(),
    })
  );
});

test('6. Unapproved courier or pending-account courier cannot go online', async () => {
  const pendingDb = verifiedEmailCtx('courier-pending', 'moussa@nioko.sn').firestore();
  await assertFails(
    updateDoc(doc(pendingDb, 'courierProfiles', 'courier-pending'), {
      availabilityStatus: 'online',
      updatedAt: serverTimestamp(),
    })
  );

  const rejectedDb = verifiedEmailCtx('courier-rejected', 'modou@nioko.sn').firestore();
  await assertFails(
    updateDoc(doc(rejectedDb, 'courierProfiles', 'courier-rejected'), {
      availabilityStatus: 'online',
      updatedAt: serverTimestamp(),
    })
  );

  // Even approved courierProfile whose users.accountStatus is still pending cannot go online
  const pendingAcctDb = verifiedEmailCtx(
    'courier-approved-pending-acct',
    'saliou@nioko.sn'
  ).firestore();
  await assertFails(
    updateDoc(doc(pendingAcctDb, 'courierProfiles', 'courier-approved-pending-acct'), {
      availabilityStatus: 'online',
      updatedAt: serverTimestamp(),
    })
  );

  // Admin cannot set availabilityStatus='online' while verificationStatus != 'approved'
  const adminDb = adminClaimCtx('admin-claim-uid').firestore();
  await assertFails(
    updateDoc(doc(adminDb, 'courierProfiles', 'courier-pending'), {
      availabilityStatus: 'online',
      reviewedAt: serverTimestamp(),
      reviewedBy: 'admin-claim-uid',
      updatedAt: serverTimestamp(),
    })
  );
});

test('7. Merchant cannot self-approve or spoof reviewedBy/reviewedAt', async () => {
  const rejDb = verifiedEmailCtx('merchant-rejected', 'rejected@nioko.sn').firestore();
  await assertFails(
    updateDoc(doc(rejDb, 'merchantProfiles', 'merchant-rejected'), {
      verificationStatus: 'approved',
      rejectionReason: null,
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(rejDb, 'merchantProfiles', 'merchant-rejected'), {
      reviewedBy: 'merchant-rejected',
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
});

test('8. Standard user cannot read or list other users roleRequests or profiles', async () => {
  const merchantDb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();
  // Cannot get another user's roleRequest
  await assertFails(getDoc(doc(merchantDb, 'roleRequests', 'req-1')));
  // Cannot list all roleRequests without scoping to own userId
  await assertFails(getDocs(collection(merchantDb, 'roleRequests')));
  // Can list strictly own roleRequests
  await assertSucceeds(
    getDocs(query(collection(merchantDb, 'roleRequests'), where('userId', '==', 'merchant-a')))
  );
  // Cannot list all merchants or couriers
  await assertFails(getDocs(collection(merchantDb, 'merchantProfiles')));
  await assertFails(getDocs(collection(merchantDb, 'courierProfiles')));
});

test('9. Non-admin, disabled admin marker, and hardcoded email alone cannot take admin decisions or list users', async () => {
  const nonAdminDb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();
  await assertFails(getDocs(collection(nonAdminDb, 'users')));
  await assertFails(getDocs(collection(nonAdminDb, 'auditLogs')));
  await assertFails(
    updateDoc(doc(nonAdminDb, 'roleRequests', 'req-1'), {
      status: 'approved',
      rejectionReason: null,
      reviewedAt: serverTimestamp(),
      reviewedBy: 'merchant-a',
    })
  );

  // Hardcoded former email confers NO admin privilege
  const emailOnlyDb = verifiedEmailCtx('email-only-uid', 'niangzo455@gmail.com').firestore();
  await assertFails(getDocs(collection(emailOnlyDb, 'users')));
  await assertFails(getDocs(collection(emailOnlyDb, 'auditLogs')));
  await assertFails(
    updateDoc(doc(emailOnlyDb, 'courierProfiles', 'courier-pending'), {
      verificationStatus: 'approved',
      rejectionReason: null,
      reviewedAt: serverTimestamp(),
      reviewedBy: 'email-only-uid',
      updatedAt: serverTimestamp(),
    })
  );

  // Disabled admin marker confers NO admin privilege
  const disabledAdminDb = verifiedEmailCtx('disabled-admin-uid', 'old@nioko.sn').firestore();
  await assertFails(getDocs(collection(disabledAdminDb, 'users')));
  await assertFails(getDocs(collection(disabledAdminDb, 'auditLogs')));

  // Cannot write /admins/{uid} or role: 'admin' from client SDK
  await assertFails(setDoc(doc(nonAdminDb, 'admins', 'merchant-a'), { enabled: true }));
  const adminDb = adminClaimCtx('admin-claim-uid').firestore();
  await assertFails(
    updateDoc(doc(adminDb, 'users', 'merchant-b'), {
      role: 'admin',
      updatedAt: serverTimestamp(),
    })
  );
});

test('10. Suspended account cannot modify users, profiles, or create roleRequests', async () => {
  const db = verifiedEmailCtx('suspended-user', 'suspended@nioko.sn').firestore();
  await assertFails(
    updateDoc(doc(db, 'users', 'suspended-user'), {
      displayName: 'Still Active?',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    setDoc(doc(db, 'merchantProfiles', 'suspended-user'), {
      userId: 'suspended-user',
      businessName: 'Blocked Shop',
      ownerFullName: 'Blocked Owner',
      businessPhone: '+221770001122',
      businessEmail: 'suspended@nioko.sn',
      businessCategory: 'Alimentation',
      zone: 'yoff',
      address: 'Yoff Route 1',
      description: null,
      logoUrl: null,
      verificationStatus: 'pending',
      rejectionReason: null,
      reviewedAt: null,
      reviewedBy: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    setDoc(doc(db, 'roleRequests', 'req-suspended'), {
      userId: 'suspended-user',
      requestedRole: 'merchant',
      status: 'pending',
      rejectionReason: null,
      submittedAt: serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
    })
  );
});

test('11. Authorized admin can approve, reject (mandatory reason), suspend, and approved active courier can toggle online', async () => {
  // Approved active verified courier toggles online/offline
  const courierDb = verifiedEmailCtx('courier-approved', 'ibrahima@nioko.sn').firestore();
  await assertSucceeds(
    updateDoc(doc(courierDb, 'courierProfiles', 'courier-approved'), {
      availabilityStatus: 'online',
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    updateDoc(doc(courierDb, 'courierProfiles', 'courier-approved'), {
      availabilityStatus: 'offline',
      updatedAt: serverTimestamp(),
    })
  );

  // Admin via Custom Claim approves courier-pending
  const adminDb = adminClaimCtx('admin-claim-uid').firestore();
  await assertSucceeds(
    updateDoc(doc(adminDb, 'users', 'courier-pending'), {
      role: 'courier',
      accountStatus: 'active',
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    updateDoc(doc(adminDb, 'courierProfiles', 'courier-pending'), {
      verificationStatus: 'approved',
      rejectionReason: null,
      availabilityStatus: 'offline',
      reviewedAt: serverTimestamp(),
      reviewedBy: 'admin-claim-uid',
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    updateDoc(doc(adminDb, 'roleRequests', 'req-1'), {
      status: 'approved',
      rejectionReason: null,
      reviewedAt: serverTimestamp(),
      reviewedBy: 'admin-claim-uid',
    })
  );
  await assertSucceeds(
    setDoc(doc(adminDb, 'auditLogs', 'log-admin-approve'), {
      actorId: 'admin-claim-uid',
      action: 'COURIER_APPROVED',
      targetId: 'courier-pending',
      targetType: 'courierProfile',
      timestamp: serverTimestamp(),
      metadata: { decision: 'approve' },
    })
  );

  // Rejection WITHOUT mandatory reason (>= 4 chars) fails
  await assertFails(
    updateDoc(doc(adminDb, 'courierProfiles', 'courier-approved'), {
      verificationStatus: 'rejected',
      rejectionReason: null,
      availabilityStatus: 'offline',
      reviewedAt: serverTimestamp(),
      reviewedBy: 'admin-claim-uid',
      updatedAt: serverTimestamp(),
    })
  );
  // Rejection WITH valid reason succeeds
  await assertSucceeds(
    updateDoc(doc(adminDb, 'courierProfiles', 'courier-approved'), {
      verificationStatus: 'rejected',
      rejectionReason: 'Justificatif véhicule expiré.',
      availabilityStatus: 'offline',
      reviewedAt: serverTimestamp(),
      reviewedBy: 'admin-claim-uid',
      updatedAt: serverTimestamp(),
    })
  );

  // Admin via server-managed /admins/{uid} marker (enabled: true) can list & suspend merchant
  const markerDb = verifiedEmailCtx('admin-marker-uid', 'marker@nioko.sn').firestore();
  await assertSucceeds(getDocs(collection(markerDb, 'users')));
  await assertSucceeds(getDocs(collection(markerDb, 'merchantProfiles')));
  await assertSucceeds(
    updateDoc(doc(markerDb, 'merchantProfiles', 'merchant-a'), {
      verificationStatus: 'suspended',
      rejectionReason: 'Contrôle administratif temporaire.',
      reviewedAt: serverTimestamp(),
      reviewedBy: 'admin-marker-uid',
      updatedAt: serverTimestamp(),
    })
  );

  // Contact emailVerified spoofing remains blocked
  const unverifiedDb = unverifiedEmailCtx('merchant-a', 'new-unverified@nioko.sn').firestore();
  await assertFails(
    updateDoc(doc(unverifiedDb, 'users', 'merchant-a'), {
      email: 'new-unverified@nioko.sn',
      emailVerified: true,
      updatedAt: serverTimestamp(),
    })
  );
});

test('12. Audit logs are strictly immutable (cannot be updated, deleted, or spoofed)', async () => {
  const adminDb = adminClaimCtx('admin-claim-uid').firestore();
  await assertFails(updateDoc(doc(adminDb, 'auditLogs', 'log-1'), { action: 'TAMPERED' }));
  await assertFails(deleteDoc(doc(adminDb, 'auditLogs', 'log-1')));

  const merchantDb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();
  await assertFails(
    setDoc(doc(merchantDb, 'auditLogs', 'fake-log'), {
      actorId: 'merchant-b',
      action: 'USER_REGISTERED',
      targetId: 'merchant-a',
      targetType: 'user',
      timestamp: serverTimestamp(),
      metadata: {},
    })
  );
  await assertFails(
    setDoc(doc(merchantDb, 'auditLogs', 'fake-admin-action'), {
      actorId: 'merchant-a',
      action: 'MERCHANT_APPROVED',
      targetId: 'merchant-a',
      targetType: 'merchantProfile',
      timestamp: serverTimestamp(),
      metadata: {},
    })
  );
});

function buildValidDeliveryPayload(overrides: Record<string, unknown> = {}) {
  return {
    deliveryId: 'del-valid-1',
    reference: 'NK-261218-AB12',
    merchantId: 'merchant-a',
    merchantBusinessName: 'Atelier Alpha',
    status: 'pending',
    pickup: {
      zoneId: 'camberene-2',
      address: 'Cambérène 2 Villa 12',
      contactName: 'Awa Diop',
      contactPhone: '+221771112233',
      instructions: null,
    },
    dropoff: {
      zoneId: 'yoff',
      recipientName: 'Moussa Sow',
      recipientPhone: '+221774445566',
      address: 'Yoff Tonghor rue 12',
      instructions: 'Appeler en arrivant',
    },
    parcel: {
      nature: 'Vêtements et accessoires',
      description: 'Commande #42',
      quantity: 2,
      specialInstructions: null,
    },
    schedule: {
      requestedDate: '2026-12-20',
      timeSlot: 'matin-09-12',
    },
    pricing: {
      ruleId: 'camberene-2__yoff',
      ruleVersion: 1,
      baseFeeFcfa: 1500,
      extraParcelFeeFcfa: 300,
      parcelCount: 2,
      estimatedTotalFcfa: 1800,
      currency: 'FCFA',
      priceStatus: 'estimated',
      source: 'published_pricing_rule',
      validatedAt: null,
      validatedBy: null,
    },
    assignedCourierId: null,
    assignedAt: null,
    adminNotes: null,
    cancellationReason: null,
    cancelledAt: null,
    cancelledBy: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

test('13. Step 03B: Approved active merchant creates delivery with atomic audit log and exact integer FCFA snapshot', async () => {
  const merchantDb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();
  const batch = writeBatch(merchantDb);
  batch.set(doc(merchantDb, 'deliveries', 'del-valid-1'), buildValidDeliveryPayload());
  batch.set(doc(merchantDb, 'auditLogs', 'log-del-create'), {
    actorId: 'merchant-a',
    action: 'DELIVERY_REQUEST_CREATED',
    targetId: 'del-valid-1',
    targetType: 'delivery',
    timestamp: serverTimestamp(),
    metadata: { ruleId: 'camberene-2__yoff', estimatedTotalFcfa: 1800 },
  });
  await assertSucceeds(batch.commit());

  await assertSucceeds(getDoc(doc(merchantDb, 'deliveries', 'del-valid-1')));
  await assertSucceeds(
    getDocs(query(collection(merchantDb, 'deliveries'), where('merchantId', '==', 'merchant-a')))
  );
  // Active pricing rule readable
  await assertSucceeds(
    getDocs(query(collection(merchantDb, 'pricingRules'), where('active', '==', true)))
  );
});

test('14. Step 03B: Unauthenticated, rejected, courier, and suspended accounts cannot create deliveries', async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(unauthDb, 'pricingRules', 'camberene-2__yoff')));
  await assertFails(setDoc(doc(unauthDb, 'deliveries', 'del-unauth'), buildValidDeliveryPayload({ deliveryId: 'del-unauth' })));

  const rejectedDb = verifiedEmailCtx('merchant-rejected', 'rejected@nioko.sn').firestore();
  await assertFails(
    setDoc(
      doc(rejectedDb, 'deliveries', 'del-rej'),
      buildValidDeliveryPayload({ deliveryId: 'del-rej', merchantId: 'merchant-rejected' })
    )
  );

  const courierDb = verifiedEmailCtx('courier-approved', 'ibrahima@nioko.sn').firestore();
  await assertFails(
    setDoc(
      doc(courierDb, 'deliveries', 'del-courier'),
      buildValidDeliveryPayload({ deliveryId: 'del-courier', merchantId: 'courier-approved' })
    )
  );

  const suspendedDb = verifiedEmailCtx('suspended-user', 'suspended@nioko.sn').firestore();
  await assertFails(
    setDoc(
      doc(suspendedDb, 'deliveries', 'del-susp'),
      buildValidDeliveryPayload({ deliveryId: 'del-susp', merchantId: 'suspended-user' })
    )
  );
});

test('15. Step 03B: Merchant B cannot read, list, or cancel Merchant A deliveries', async () => {
  const merchantADb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();
  await assertSucceeds(setDoc(doc(merchantADb, 'deliveries', 'del-valid-1'), buildValidDeliveryPayload()));

  const merchantBDb = verifiedEmailCtx('merchant-b', 'beta@nioko.sn').firestore();
  await assertFails(getDoc(doc(merchantBDb, 'deliveries', 'del-valid-1')));
  await assertFails(getDocs(collection(merchantBDb, 'deliveries')));
  await assertFails(
    updateDoc(doc(merchantBDb, 'deliveries', 'del-valid-1'), {
      status: 'cancelled',
      cancellationReason: 'Pirate',
      cancelledAt: serverTimestamp(),
      cancelledBy: 'merchant-b',
      updatedAt: serverTimestamp(),
    })
  );
});

test('16. Step 03B: Forged prices, floats, validated priceStatus, and uncovered/inactive routes are rejected', async () => {
  const merchantDb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();

  // Forged lower total
  await assertFails(
    setDoc(
      doc(merchantDb, 'deliveries', 'del-forged'),
      buildValidDeliveryPayload({
        deliveryId: 'del-forged',
        pricing: {
          ruleId: 'camberene-2__yoff',
          ruleVersion: 1,
          baseFeeFcfa: 1500,
          extraParcelFeeFcfa: 300,
          parcelCount: 2,
          estimatedTotalFcfa: 100,
          currency: 'FCFA',
          priceStatus: 'estimated',
          source: 'published_pricing_rule',
          validatedAt: null,
          validatedBy: null,
        },
      })
    )
  );

  // Float amount rejected
  await assertFails(
    setDoc(
      doc(merchantDb, 'deliveries', 'del-float'),
      buildValidDeliveryPayload({
        deliveryId: 'del-float',
        pricing: {
          ruleId: 'camberene-2__yoff',
          ruleVersion: 1,
          baseFeeFcfa: 1500.5,
          extraParcelFeeFcfa: 300,
          parcelCount: 2,
          estimatedTotalFcfa: 1800.5,
          currency: 'FCFA',
          priceStatus: 'estimated',
          source: 'published_pricing_rule',
          validatedAt: null,
          validatedBy: null,
        },
      })
    )
  );

  // Client pretending price is already validated
  await assertFails(
    setDoc(
      doc(merchantDb, 'deliveries', 'del-price-val'),
      buildValidDeliveryPayload({
        deliveryId: 'del-price-val',
        pricing: {
          ruleId: 'camberene-2__yoff',
          ruleVersion: 1,
          baseFeeFcfa: 1500,
          extraParcelFeeFcfa: 300,
          parcelCount: 2,
          estimatedTotalFcfa: 1800,
          currency: 'FCFA',
          priceStatus: 'validated',
          source: 'published_pricing_rule',
          validatedAt: serverTimestamp(),
          validatedBy: 'merchant-a',
        },
      })
    )
  );

  // Inactive route rejected
  await assertFails(
    setDoc(
      doc(merchantDb, 'deliveries', 'del-inactive-route'),
      buildValidDeliveryPayload({
        deliveryId: 'del-inactive-route',
        pickup: {
          zoneId: 'yoff',
          address: 'Yoff Villa 2',
          contactName: 'Awa Diop',
          contactPhone: '+221771112233',
          instructions: null,
        },
        dropoff: {
          zoneId: 'parcelles-assainies',
          recipientName: 'Moussa Sow',
          recipientPhone: '+221774445566',
          address: 'Unité 14',
          instructions: null,
        },
        pricing: {
          ruleId: 'yoff__parcelles-assainies',
          ruleVersion: 1,
          baseFeeFcfa: 1500,
          extraParcelFeeFcfa: 300,
          parcelCount: 2,
          estimatedTotalFcfa: 1800,
          currency: 'FCFA',
          priceStatus: 'estimated',
          source: 'published_pricing_rule',
          validatedAt: null,
          validatedBy: null,
        },
      })
    )
  );

  // Uncovered missing route rejected
  await assertFails(
    setDoc(
      doc(merchantDb, 'deliveries', 'del-missing-route'),
      buildValidDeliveryPayload({
        deliveryId: 'del-missing-route',
        pickup: {
          zoneId: 'parcelles-assainies',
          address: 'Unité 12',
          contactName: 'Awa Diop',
          contactPhone: '+221771112233',
          instructions: null,
        },
        dropoff: {
          zoneId: 'parcelles-assainies',
          recipientName: 'Moussa Sow',
          recipientPhone: '+221774445566',
          address: 'Unité 14',
          instructions: null,
        },
        pricing: {
          ruleId: 'parcelles-assainies__parcelles-assainies',
          ruleVersion: 1,
          baseFeeFcfa: 1000,
          extraParcelFeeFcfa: 300,
          parcelCount: 2,
          estimatedTotalFcfa: 1300,
          currency: 'FCFA',
          priceStatus: 'estimated',
          source: 'published_pricing_rule',
          validatedAt: null,
          validatedBy: null,
        },
      })
    )
  );
});

test('17. Step 03B: Merchant cannot touch dispatch/admin/ownership fields or self-complete; pending->cancelled works once', async () => {
  const merchantDb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();
  await assertSucceeds(setDoc(doc(merchantDb, 'deliveries', 'del-valid-1'), buildValidDeliveryPayload()));

  // Cannot assign courier
  await assertFails(
    updateDoc(doc(merchantDb, 'deliveries', 'del-valid-1'), {
      assignedCourierId: 'courier-approved',
      updatedAt: serverTimestamp(),
    })
  );
  // Cannot self-complete
  await assertFails(
    updateDoc(doc(merchantDb, 'deliveries', 'del-valid-1'), {
      status: 'delivered',
      updatedAt: serverTimestamp(),
    })
  );
  // Cannot edit adminNotes or merchantId or pricing
  await assertFails(
    updateDoc(doc(merchantDb, 'deliveries', 'del-valid-1'), {
      adminNotes: 'Bypass',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(merchantDb, 'deliveries', 'del-valid-1'), {
      merchantId: 'merchant-b',
      updatedAt: serverTimestamp(),
    })
  );
  // Cannot delete delivery
  await assertFails(deleteDoc(doc(merchantDb, 'deliveries', 'del-valid-1')));

  // Valid cancel pending -> cancelled with atomic audit log
  const cancelBatch = writeBatch(merchantDb);
  cancelBatch.update(doc(merchantDb, 'deliveries', 'del-valid-1'), {
    status: 'cancelled',
    cancellationReason: 'Client a reporté sa commande.',
    cancelledAt: serverTimestamp(),
    cancelledBy: 'merchant-a',
    updatedAt: serverTimestamp(),
  });
  cancelBatch.set(doc(merchantDb, 'auditLogs', 'log-del-cancel'), {
    actorId: 'merchant-a',
    action: 'DELIVERY_REQUEST_CANCELLED',
    targetId: 'del-valid-1',
    targetType: 'delivery',
    timestamp: serverTimestamp(),
    metadata: { hasReason: true },
  });
  await assertSucceeds(cancelBatch.commit());

  // Cannot reopen cancelled -> pending
  await assertFails(
    updateDoc(doc(merchantDb, 'deliveries', 'del-valid-1'), {
      status: 'pending',
      updatedAt: serverTimestamp(),
    })
  );
});

test('18. Step 03B: Only admins can write pricingRules (integers only, no delete); merchants cannot read inactive rules', async () => {
  const merchantDb = verifiedEmailCtx('merchant-a', 'alpha@nioko.sn').firestore();
  await assertFails(getDoc(doc(merchantDb, 'pricingRules', 'yoff__parcelles-assainies')));
  await assertFails(
    setDoc(doc(merchantDb, 'pricingRules', 'camberene-2__camberene-2'), {
      ruleId: 'camberene-2__camberene-2',
      fromZone: 'camberene-2',
      toZone: 'camberene-2',
      active: true,
      baseFeeFcfa: 1000,
      extraParcelFeeFcfa: 300,
      currency: 'FCFA',
      version: 1,
      label: 'Cambérène 2 → Cambérène 2',
      estimatedMinutes: 18,
      updatedAt: serverTimestamp(),
      updatedBy: 'merchant-a',
    })
  );

  const adminDb = adminClaimCtx('admin-claim-uid').firestore();
  await assertSucceeds(getDoc(doc(adminDb, 'pricingRules', 'yoff__parcelles-assainies')));
  await assertFails(
    setDoc(doc(adminDb, 'pricingRules', 'camberene-2__camberene-2'), {
      ruleId: 'camberene-2__camberene-2',
      fromZone: 'camberene-2',
      toZone: 'camberene-2',
      active: true,
      baseFeeFcfa: 1000.25,
      extraParcelFeeFcfa: 300,
      currency: 'FCFA',
      version: 1,
      label: 'Float rejected',
      estimatedMinutes: 18,
      updatedAt: serverTimestamp(),
      updatedBy: 'admin-claim-uid',
    })
  );
  await assertSucceeds(
    setDoc(doc(adminDb, 'pricingRules', 'camberene-2__camberene-2'), {
      ruleId: 'camberene-2__camberene-2',
      fromZone: 'camberene-2',
      toZone: 'camberene-2',
      active: true,
      baseFeeFcfa: 1000,
      extraParcelFeeFcfa: 300,
      currency: 'FCFA',
      version: 1,
      label: 'Cambérène 2 → Cambérène 2',
      estimatedMinutes: 18,
      updatedAt: serverTimestamp(),
      updatedBy: 'admin-claim-uid',
    })
  );
  await assertFails(deleteDoc(doc(adminDb, 'pricingRules', 'camberene-2__camberene-2')));
});
