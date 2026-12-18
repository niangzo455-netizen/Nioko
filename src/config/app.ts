import type { PilotZone, PilotZoneId, PricingRule } from '@/src/types';

export const APP_CONFIG = {
  name: 'NIOKO',
  tagline: 'Livraison urbaine de colis à moto',
  city: 'Dakar',
  country: 'Sénégal',
  currency: 'FCFA',
  parcelOnlyNotice:
    'Service exclusivement dédié à la livraison de colis et commandes commerciales. Aucun transport de personnes.',
  maxParcelWeightKg: 25,
  defaultCommissionRatePercent: 18,
  stageLabel: 'Étape 01 · Architecture & maquettes',
} as const;

export const PILOT_ZONES: PilotZone[] = [
  {
    id: 'camberene-2',
    name: 'Cambérène 2',
    shortName: 'Cambérène 2',
    landmarks: 'Station Shell · Corniche Nord · Cité des HLM',
    activeCouriersDemo: 6,
    activeMerchantsDemo: 11,
    baseFeeFcfa: 1000,
    coordinates: { x: 64, y: 34 },
  },
  {
    id: 'yoff',
    name: 'Yoff',
    shortName: 'Yoff',
    landmarks: 'BCEAO · Tonghor · Aéroport LSS',
    activeCouriersDemo: 8,
    activeMerchantsDemo: 15,
    baseFeeFcfa: 1200,
    coordinates: { x: 26, y: 50 },
  },
  {
    id: 'parcelles-assainies',
    name: 'Parcelles Assainies',
    shortName: 'Parcelles',
    landmarks: 'Unité 15 · Rond-Point Case · Unité 26',
    activeCouriersDemo: 9,
    activeMerchantsDemo: 18,
    baseFeeFcfa: 1000,
    coordinates: { x: 52, y: 72 },
  },
];

export const PILOT_ZONE_MAP: Record<PilotZoneId, PilotZone> = {
  'camberene-2': PILOT_ZONES[0],
  yoff: PILOT_ZONES[1],
  'parcelles-assainies': PILOT_ZONES[2],
};

export const INDICATIVE_PRICING_MATRIX: PricingRule[] = [
  {
    id: 'rule-c2-c2',
    fromZone: 'camberene-2',
    toZone: 'camberene-2',
    standardFeeFcfa: 1000,
    expressSurchargeFcfa: 500,
    estimatedMinutes: 18,
    commissionRatePercent: 18,
  },
  {
    id: 'rule-c2-yoff',
    fromZone: 'camberene-2',
    toZone: 'yoff',
    standardFeeFcfa: 1500,
    expressSurchargeFcfa: 500,
    estimatedMinutes: 26,
    commissionRatePercent: 18,
  },
  {
    id: 'rule-c2-pa',
    fromZone: 'camberene-2',
    toZone: 'parcelles-assainies',
    standardFeeFcfa: 1200,
    expressSurchargeFcfa: 500,
    estimatedMinutes: 20,
    commissionRatePercent: 18,
  },
  {
    id: 'rule-yoff-yoff',
    fromZone: 'yoff',
    toZone: 'yoff',
    standardFeeFcfa: 1200,
    expressSurchargeFcfa: 500,
    estimatedMinutes: 20,
    commissionRatePercent: 18,
  },
  {
    id: 'rule-yoff-pa',
    fromZone: 'yoff',
    toZone: 'parcelles-assainies',
    standardFeeFcfa: 1500,
    expressSurchargeFcfa: 500,
    estimatedMinutes: 28,
    commissionRatePercent: 18,
  },
  {
    id: 'rule-pa-pa',
    fromZone: 'parcelles-assainies',
    toZone: 'parcelles-assainies',
    standardFeeFcfa: 1000,
    expressSurchargeFcfa: 500,
    estimatedMinutes: 18,
    commissionRatePercent: 18,
  },
];

export const HERO_IMAGE_PATH = '/src/assets/images/nioko_dakar_hero_1797611633186.jpg';
export const MERCHANT_AVATAR_PATH = '/src/assets/images/nioko_merchant_avatar_1797611634613.jpg';
