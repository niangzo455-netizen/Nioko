import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { handleFirestoreError, OperationType } from './firestoreService';
import {
  calculateDeliveryPricingFromRule,
  generateDeliveryReference,
  getDefaultPilotPricingRules,
  validateCancellationReason,
  validateDeliveryRequestInput,
} from '@/src/modules/deliveries/deliveryValidation';
import type {
  CreateDeliveryRequestInput,
  DeliveryDocument,
  PublishedPricingRuleDocument,
} from '@/src/types/delivery';

const PRICING_RULES_COLLECTION = 'pricingRules';
const DELIVERIES_COLLECTION = 'deliveries';
const AUDIT_LOGS_COLLECTION = 'auditLogs';

function sortDeliveriesDesc(items: DeliveryDocument[]): DeliveryDocument[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

export async function listActivePricingRules(): Promise<PublishedPricingRuleDocument[]> {
  try {
    const q = query(
      collection(db, PRICING_RULES_COLLECTION),
      where('active', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => docSnap.data() as PublishedPricingRuleDocument);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRICING_RULES_COLLECTION);
  }
}

export async function listAllPricingRulesForAdmin(): Promise<PublishedPricingRuleDocument[]> {
  try {
    const q = query(collection(db, PRICING_RULES_COLLECTION), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => docSnap.data() as PublishedPricingRuleDocument);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRICING_RULES_COLLECTION);
  }
}

/**
 * Action réservée à un administrateur authentifié : publie la grille pilote initiale (9 trajets).
 * N'écrase jamais les règles déjà existantes.
 */
export async function publishDefaultPilotPricingRules(adminUid: string): Promise<number> {
  try {
    const existingSnap = await getDocs(query(collection(db, PRICING_RULES_COLLECTION), limit(50)));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    const defaults = getDefaultPilotPricingRules().filter((r) => !existingIds.has(r.ruleId));

    if (defaults.length === 0) {
      return 0;
    }

    const batch = writeBatch(db);
    for (const seed of defaults) {
      batch.set(doc(db, PRICING_RULES_COLLECTION, seed.ruleId), {
        ruleId: seed.ruleId,
        fromZone: seed.fromZone,
        toZone: seed.toZone,
        active: seed.active,
        baseFeeFcfa: seed.baseFeeFcfa,
        extraParcelFeeFcfa: seed.extraParcelFeeFcfa,
        currency: seed.currency,
        version: seed.version,
        label: seed.label,
        estimatedMinutes: seed.estimatedMinutes,
        updatedAt: serverTimestamp(),
        updatedBy: adminUid,
      });
    }

    const logRef = doc(collection(db, AUDIT_LOGS_COLLECTION));
    batch.set(logRef, {
      actorId: adminUid,
      action: 'PRICING_GRID_INITIALIZED',
      targetId: 'pilot-dakar-nord',
      targetType: 'pricingRule',
      timestamp: serverTimestamp(),
      metadata: {
        createdCount: defaults.length,
        zoneScope: 'camberene-2,yoff,parcelles-assainies',
      },
    });

    await batch.commit();
    return defaults.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PRICING_RULES_COLLECTION);
  }
}

export async function listMerchantDeliveries(merchantUid: string): Promise<DeliveryDocument[]> {
  try {
    const q = query(
      collection(db, DELIVERIES_COLLECTION),
      where('merchantId', '==', merchantUid),
      limit(100)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((docSnap) => docSnap.data() as DeliveryDocument);
    return sortDeliveriesDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, DELIVERIES_COLLECTION);
  }
}

export async function createDeliveryRequest(params: {
  merchantUid: string;
  merchantBusinessName: string;
  input: CreateDeliveryRequestInput;
  rule: PublishedPricingRuleDocument;
}): Promise<{ deliveryId: string; reference: string }> {
  const validation = validateDeliveryRequestInput(params.input);
  if (!validation.valid || !validation.normalized) {
    const firstError = Object.values(validation.errors)[0] ?? 'Informations de livraison invalides.';
    throw new Error(firstError);
  }

  const normalized = validation.normalized;
  const pricingResult = calculateDeliveryPricingFromRule(params.rule, normalized.parcel.quantity);
  if (!pricingResult.ok) {
    throw new Error(pricingResult.error);
  }

  const deliveryRef = doc(collection(db, DELIVERIES_COLLECTION));
  const deliveryId = deliveryRef.id;
  const reference = generateDeliveryReference();
  const pricing = pricingResult.pricing;

  try {
    const batch = writeBatch(db);
    batch.set(deliveryRef, {
      deliveryId,
      reference,
      merchantId: params.merchantUid,
      merchantBusinessName: params.merchantBusinessName.trim().slice(0, 100),
      status: 'pending',
      pickup: normalized.pickup,
      dropoff: normalized.dropoff,
      parcel: normalized.parcel,
      schedule: normalized.schedule,
      pricing: {
        ruleId: pricing.ruleId,
        ruleVersion: pricing.ruleVersion,
        baseFeeFcfa: pricing.baseFeeFcfa,
        extraParcelFeeFcfa: pricing.extraParcelFeeFcfa,
        parcelCount: pricing.parcelCount,
        estimatedTotalFcfa: pricing.estimatedTotalFcfa,
        currency: 'FCFA',
        priceStatus: 'estimated',
        source: 'published_pricing_rule',
        validatedAt: null as Timestamp | null,
        validatedBy: null as string | null,
      },
      assignedCourierId: null,
      assignedAt: null,
      adminNotes: null,
      cancellationReason: null,
      cancelledAt: null,
      cancelledBy: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const logRef = doc(collection(db, AUDIT_LOGS_COLLECTION));
    batch.set(logRef, {
      actorId: params.merchantUid,
      action: 'DELIVERY_REQUEST_CREATED',
      targetId: deliveryId,
      targetType: 'delivery',
      timestamp: serverTimestamp(),
      metadata: {
        reference,
        ruleId: pricing.ruleId,
        estimatedTotalFcfa: pricing.estimatedTotalFcfa,
        parcelCount: pricing.parcelCount,
      },
    });

    await batch.commit();
    return { deliveryId, reference };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${DELIVERIES_COLLECTION}/${deliveryId}`);
  }
}

export async function cancelMerchantDelivery(params: {
  deliveryId: string;
  merchantUid: string;
  reason?: string | null;
}): Promise<void> {
  const reasonError = validateCancellationReason(params.reason);
  if (reasonError) {
    throw new Error(reasonError);
  }
  const cleanReason = params.reason?.trim() || null;

  try {
    const batch = writeBatch(db);
    const deliveryRef = doc(db, DELIVERIES_COLLECTION, params.deliveryId);
    batch.update(deliveryRef, {
      status: 'cancelled',
      cancellationReason: cleanReason,
      cancelledAt: serverTimestamp(),
      cancelledBy: params.merchantUid,
      updatedAt: serverTimestamp(),
    });

    const logRef = doc(collection(db, AUDIT_LOGS_COLLECTION));
    batch.set(logRef, {
      actorId: params.merchantUid,
      action: 'DELIVERY_REQUEST_CANCELLED',
      targetId: params.deliveryId,
      targetType: 'delivery',
      timestamp: serverTimestamp(),
      metadata: {
        hasReason: Boolean(cleanReason),
      },
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${DELIVERIES_COLLECTION}/${params.deliveryId}`
    );
  }
}
