import { PILOT_ZONE_MAP } from '../../config/app';
import { isValidE164, normalizeToE164 } from '../../utils/phone';
import type { PilotZoneId } from '../../types';
import type {
  CreateDeliveryRequestInput,
  DeliveryParcelNature,
  DeliveryRequestStatus,
  DeliveryTimeSlot,
  PublishedPricingRuleDocument,
} from '../../types/delivery';

export const DELIVERY_PARCEL_NATURES: DeliveryParcelNature[] = [
  'Vêtements et accessoires',
  'Chaussures',
  'Cosmétiques et beauté',
  'Alimentation',
  'Électronique',
  'Cadeaux et décoration',
  'Documents',
  'Autres',
];

export const DELIVERY_TIME_SLOT_OPTIONS: Array<{
  value: DeliveryTimeSlot;
  label: string;
  helper: string;
}> = [
  {
    value: 'des-que-possible',
    label: 'Dès que possible',
    helper: 'Prise en charge selon disponibilité après traitement',
  },
  {
    value: 'matin-09-12',
    label: 'Matin (09h – 12h)',
    helper: 'Créneau matinal souhaité',
  },
  {
    value: 'apres-midi-12-16',
    label: 'Après-midi (12h – 16h)',
    helper: 'Créneau mi-journée souhaité',
  },
  {
    value: 'soir-16-20',
    label: 'Fin de journée (16h – 20h)',
    helper: 'Créneau soir souhaité',
  },
];

export const DELIVERY_TIME_SLOT_LABELS: Record<DeliveryTimeSlot, string> = {
  'des-que-possible': 'Dès que possible',
  'matin-09-12': 'Matin (09h – 12h)',
  'apres-midi-12-16': 'Après-midi (12h – 16h)',
  'soir-16-20': 'Fin de journée (16h – 20h)',
};

export const DELIVERY_REQUEST_STATUS_META: Record<
  DeliveryRequestStatus,
  {
    label: string;
    tone: 'warning' | 'danger' | 'info' | 'success' | 'neutral';
    description: string;
  }
> = {
  pending: {
    label: 'En attente de traitement',
    tone: 'warning',
    description: 'Demande enregistrée, en attente de prise en charge opérationnelle.',
  },
  cancelled: {
    label: 'Annulée',
    tone: 'danger',
    description: 'Cette demande a été annulée avant prise en charge.',
  },
  assigned: {
    label: 'Assignée',
    tone: 'info',
    description: 'Un conducteur a été affecté à cette livraison.',
  },
  picked_up: {
    label: 'Récupérée',
    tone: 'info',
    description: 'Le colis a été récupéré au point de retrait.',
  },
  in_transit: {
    label: 'En cours',
    tone: 'info',
    description: 'La livraison est en cours vers le destinataire.',
  },
  delivered: {
    label: 'Livrée',
    tone: 'success',
    description: 'La livraison a été clôturée.',
  },
};

export const PILOT_ZONE_IDS: PilotZoneId[] = [
  'camberene-2',
  'yoff',
  'parcelles-assainies',
];

export const MIN_PARCEL_QUANTITY = 1;
export const MAX_PARCEL_QUANTITY = 20;
export const DEFAULT_EXTRA_PARCEL_FEE_FCFA = 300;

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Identifiant déterministe de règle tarifaire (O(1) dans les règles Firestore).
 */
export function buildPricingRuleId(fromZone: PilotZoneId, toZone: PilotZoneId): string {
  return `${fromZone}__${toZone}`;
}

export interface DefaultPilotPricingRuleSeed {
  ruleId: string;
  fromZone: PilotZoneId;
  toZone: PilotZoneId;
  active: boolean;
  baseFeeFcfa: number;
  extraParcelFeeFcfa: number;
  currency: 'FCFA';
  version: number;
  label: string;
  estimatedMinutes: number;
}

/**
 * Grille pilote initiale (9 trajets orientés entre Cambérène 2, Yoff et Parcelles Assainies).
 * Tous les montants sont strictement des entiers en FCFA (zéro nombre flottant).
 */
export function getDefaultPilotPricingRules(): DefaultPilotPricingRuleSeed[] {
  const basePairs: Array<{
    from: PilotZoneId;
    to: PilotZoneId;
    baseFeeFcfa: number;
    estimatedMinutes: number;
  }> = [
    { from: 'camberene-2', to: 'camberene-2', baseFeeFcfa: 1000, estimatedMinutes: 18 },
    { from: 'camberene-2', to: 'yoff', baseFeeFcfa: 1500, estimatedMinutes: 26 },
    { from: 'yoff', to: 'camberene-2', baseFeeFcfa: 1500, estimatedMinutes: 26 },
    { from: 'camberene-2', to: 'parcelles-assainies', baseFeeFcfa: 1200, estimatedMinutes: 20 },
    { from: 'parcelles-assainies', to: 'camberene-2', baseFeeFcfa: 1200, estimatedMinutes: 20 },
    { from: 'yoff', to: 'yoff', baseFeeFcfa: 1200, estimatedMinutes: 20 },
    { from: 'yoff', to: 'parcelles-assainies', baseFeeFcfa: 1500, estimatedMinutes: 28 },
    { from: 'parcelles-assainies', to: 'yoff', baseFeeFcfa: 1500, estimatedMinutes: 28 },
    { from: 'parcelles-assainies', to: 'parcelles-assainies', baseFeeFcfa: 1000, estimatedMinutes: 18 },
  ];

  return basePairs.map((pair) => ({
    ruleId: buildPricingRuleId(pair.from, pair.to),
    fromZone: pair.from,
    toZone: pair.to,
    active: true,
    baseFeeFcfa: pair.baseFeeFcfa,
    extraParcelFeeFcfa: DEFAULT_EXTRA_PARCEL_FEE_FCFA,
    currency: 'FCFA',
    version: 1,
    label: `${PILOT_ZONE_MAP[pair.from].name} → ${PILOT_ZONE_MAP[pair.to].name}`,
    estimatedMinutes: pair.estimatedMinutes,
  }));
}

export type MinimalPricingRule = Pick<
  PublishedPricingRuleDocument,
  'ruleId' | 'fromZone' | 'toZone' | 'active' | 'baseFeeFcfa' | 'extraParcelFeeFcfa' | 'currency' | 'version' | 'estimatedMinutes'
>;

export interface PricingCalculationResult {
  ruleId: string;
  ruleVersion: number;
  baseFeeFcfa: number;
  extraParcelFeeFcfa: number;
  parcelCount: number;
  extraParcelTotalFcfa: number;
  estimatedTotalFcfa: number;
  estimatedMinutes: number;
  currency: 'FCFA';
  priceStatus: 'estimated';
  source: 'published_pricing_rule';
}

export function findPublishedPricingRule(
  rules: MinimalPricingRule[],
  fromZone: PilotZoneId,
  toZone: PilotZoneId
): MinimalPricingRule | null {
  const expectedId = buildPricingRuleId(fromZone, toZone);
  const match = rules.find(
    (rule) =>
      rule.ruleId === expectedId &&
      rule.fromZone === fromZone &&
      rule.toZone === toZone &&
      rule.active === true
  );
  return match ?? null;
}

/**
 * Calcul strictement entier en FCFA à partir d'une règle tarifaire publiée.
 * Retourne une erreur explicite si le trajet n'est pas couvert ou si un montant n'est pas entier.
 */
export function calculateDeliveryPricingFromRule(
  rule: MinimalPricingRule | null,
  quantity: number
): { ok: true; pricing: PricingCalculationResult } | { ok: false; error: string } {
  if (!rule || !rule.active) {
    return {
      ok: false,
      error: 'Ce trajet n’est pas couvert par la grille tarifaire active.',
    };
  }

  if (!Number.isInteger(quantity) || quantity < MIN_PARCEL_QUANTITY || quantity > MAX_PARCEL_QUANTITY) {
    return {
      ok: false,
      error: `Le nombre de colis doit être un entier entre ${MIN_PARCEL_QUANTITY} et ${MAX_PARCEL_QUANTITY}.`,
    };
  }

  if (
    !Number.isInteger(rule.baseFeeFcfa) ||
    rule.baseFeeFcfa <= 0 ||
    !Number.isInteger(rule.extraParcelFeeFcfa) ||
    rule.extraParcelFeeFcfa < 0 ||
    !Number.isInteger(rule.version) ||
    rule.version < 1
  ) {
    return {
      ok: false,
      error: 'Paramètres tarifaires invalides : montants entiers en FCFA requis.',
    };
  }

  const extraParcelTotalFcfa = (quantity - 1) * rule.extraParcelFeeFcfa;
  const estimatedTotalFcfa = rule.baseFeeFcfa + extraParcelTotalFcfa;

  return {
    ok: true,
    pricing: {
      ruleId: rule.ruleId,
      ruleVersion: rule.version,
      baseFeeFcfa: rule.baseFeeFcfa,
      extraParcelFeeFcfa: rule.extraParcelFeeFcfa,
      parcelCount: quantity,
      extraParcelTotalFcfa,
      estimatedTotalFcfa,
      estimatedMinutes: rule.estimatedMinutes,
      currency: 'FCFA',
      priceStatus: 'estimated',
      source: 'published_pricing_rule',
    },
  };
}

export function isValidOptionalIsoDate(value: string | null): boolean {
  if (value === null || value === '') return true;
  if (!DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export interface DeliveryValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  normalized?: CreateDeliveryRequestInput;
}

export function validateDeliveryRequestInput(
  raw: CreateDeliveryRequestInput
): DeliveryValidationResult {
  const errors: Record<string, string> = {};

  // Dropoff (destinataire)
  const recipientName = raw.dropoff.recipientName.trim();
  if (recipientName.length < 2 || recipientName.length > 100) {
    errors.recipientName = 'Indiquez le nom du destinataire (2 à 100 caractères).';
  }

  const recipientPhone = normalizeToE164(raw.dropoff.recipientPhone);
  if (!isValidE164(recipientPhone)) {
    errors.recipientPhone = 'Numéro de téléphone du destinataire invalide (ex. 77 123 45 67).';
  }

  if (!PILOT_ZONE_IDS.includes(raw.dropoff.zoneId)) {
    errors.dropoffZone = 'Zone de livraison non couverte par le pilote Dakar Nord.';
  }

  const dropoffAddress = raw.dropoff.address.trim();
  if (dropoffAddress.length < 4 || dropoffAddress.length > 200) {
    errors.dropoffAddress = 'Indiquez une adresse de livraison précise (4 à 200 caractères).';
  }

  const dropoffInstructions = raw.dropoff.instructions?.trim() || null;
  if (dropoffInstructions && dropoffInstructions.length > 300) {
    errors.dropoffInstructions = 'Indications destinataire limitées à 300 caractères.';
  }

  // Parcel (colis)
  if (!DELIVERY_PARCEL_NATURES.includes(raw.parcel.nature)) {
    errors.parcelNature = 'Sélectionnez la nature du colis.';
  }

  const parcelDescription = raw.parcel.description?.trim() || null;
  if (parcelDescription && parcelDescription.length > 500) {
    errors.parcelDescription = 'Description du colis limitée à 500 caractères.';
  }

  if (
    !Number.isInteger(raw.parcel.quantity) ||
    raw.parcel.quantity < MIN_PARCEL_QUANTITY ||
    raw.parcel.quantity > MAX_PARCEL_QUANTITY
  ) {
    errors.parcelQuantity = `Nombre de colis entre ${MIN_PARCEL_QUANTITY} et ${MAX_PARCEL_QUANTITY}.`;
  }

  const specialInstructions = raw.parcel.specialInstructions?.trim() || null;
  if (specialInstructions && specialInstructions.length > 300) {
    errors.specialInstructions = 'Instructions particulières limitées à 300 caractères.';
  }

  // Pickup (récupération)
  if (!PILOT_ZONE_IDS.includes(raw.pickup.zoneId)) {
    errors.pickupZone = 'Zone de récupération non couverte par le pilote Dakar Nord.';
  }

  const pickupAddress = raw.pickup.address.trim();
  if (pickupAddress.length < 4 || pickupAddress.length > 200) {
    errors.pickupAddress = 'Indiquez une adresse de récupération précise (4 à 200 caractères).';
  }

  const pickupContactName = raw.pickup.contactName.trim();
  if (pickupContactName.length < 2 || pickupContactName.length > 100) {
    errors.pickupContactName = 'Indiquez le nom du contact de récupération.';
  }

  const pickupContactPhone = normalizeToE164(raw.pickup.contactPhone);
  if (!isValidE164(pickupContactPhone)) {
    errors.pickupContactPhone = 'Numéro de contact récupération invalide (ex. 77 123 45 67).';
  }

  const pickupInstructions = raw.pickup.instructions?.trim() || null;
  if (pickupInstructions && pickupInstructions.length > 300) {
    errors.pickupInstructions = 'Indications de récupération limitées à 300 caractères.';
  }

  // Schedule
  const requestedDate = raw.schedule.requestedDate?.trim() || null;
  if (!isValidOptionalIsoDate(requestedDate)) {
    errors.requestedDate = 'Date souhaitée invalide (format AAAA-MM-JJ).';
  }

  const validSlots: DeliveryTimeSlot[] = [
    'des-que-possible',
    'matin-09-12',
    'apres-midi-12-16',
    'soir-16-20',
  ];
  if (!validSlots.includes(raw.schedule.timeSlot)) {
    errors.timeSlot = 'Sélectionnez un créneau valide.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    normalized: {
      pickup: {
        zoneId: raw.pickup.zoneId,
        address: pickupAddress,
        contactName: pickupContactName,
        contactPhone: pickupContactPhone,
        instructions: pickupInstructions,
      },
      dropoff: {
        zoneId: raw.dropoff.zoneId,
        recipientName,
        recipientPhone,
        address: dropoffAddress,
        instructions: dropoffInstructions,
      },
      parcel: {
        nature: raw.parcel.nature,
        description: parcelDescription,
        quantity: raw.parcel.quantity,
        specialInstructions,
      },
      schedule: {
        requestedDate,
        timeSlot: raw.schedule.timeSlot,
      },
    },
  };
}

export function canMerchantCancelDelivery(status: DeliveryRequestStatus): boolean {
  return status === 'pending';
}

export function validateCancellationReason(reason: string | null | undefined): string | null {
  const trimmed = reason?.trim() ?? '';
  if (!trimmed) return null;
  if (trimmed.length < 4) {
    return 'Précisez le motif en au moins 4 caractères ou laissez le champ vide.';
  }
  if (trimmed.length > 300) {
    return 'Le motif d’annulation est limité à 300 caractères.';
  }
  return null;
}

export function generateDeliveryReference(seedDate = new Date()): string {
  const yy = String(seedDate.getUTCFullYear()).slice(-2);
  const mm = String(seedDate.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(seedDate.getUTCDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint8Array(4);
    crypto.getRandomValues(buf);
    for (let i = 0; i < 4; i++) {
      suffix += chars[buf[i] % chars.length];
    }
  } else {
    suffix = String(Math.floor(1000 + Math.random() * 9000));
  }
  return `NK-${yy}${mm}${dd}-${suffix}`;
}
