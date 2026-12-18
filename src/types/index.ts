export type UserRole = 'merchant' | 'courier' | 'admin';

export type SelfAssignableRole = 'merchant' | 'courier';

export type WorkspaceId = 'home' | 'auth' | 'merchant' | 'courier' | 'admin' | 'design-system';

export type PilotZoneId = 'camberene-2' | 'yoff' | 'parcelles-assainies';

export type DeliveryStatus =
  | 'en-attente'
  | 'assignee'
  | 'collectee'
  | 'en-cours'
  | 'livree'
  | 'annulee';

export type ParcelCategory =
  | 'pret-a-porter'
  | 'cosmetiques'
  | 'alimentation'
  | 'electronique'
  | 'pharmacie'
  | 'documents'
  | 'autre';

export type ParcelSize = 'petit' | 'moyen' | 'volumineux';

export type DeliveryUrgency = 'standard' | 'express';

export type PaymentMethod = 'wave' | 'orange-money' | 'especes';

export type PaymentStatus = 'en-attente' | 'encaisse' | 'reverse';

export interface PilotZone {
  id: PilotZoneId;
  name: string;
  shortName: string;
  landmarks: string;
  activeCouriersDemo: number;
  activeMerchantsDemo: number;
  baseFeeFcfa: number;
  coordinates: {
    x: number;
    y: number;
  };
}

export interface AddressPoint {
  zoneId: PilotZoneId;
  neighborhood: string;
  landmark: string;
  contactName: string;
  contactPhone: string;
}

export interface ParcelDetails {
  category: ParcelCategory;
  size: ParcelSize;
  weightKg: number;
  description: string;
  fragile: boolean;
  cashOnDeliveryFcfa: number;
}

export interface DeliveryTimelineEvent {
  id: string;
  label: string;
  timestamp: string;
  completed: boolean;
}

export interface DeliveryRecord {
  id: string;
  reference: string;
  merchantId: string;
  merchantName: string;
  courierId: string | null;
  courierName: string | null;
  status: DeliveryStatus;
  urgency: DeliveryUrgency;
  pickup: AddressPoint;
  dropoff: AddressPoint;
  parcel: ParcelDetails;
  distanceKm: number;
  deliveryFeeFcfa: number;
  courierEarningFcfa: number;
  platformCommissionFcfa: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
  estimatedMinutes: number;
  timeline: DeliveryTimelineEvent[];
  isDemoData: true;
}

export interface MerchantProfile {
  id: string;
  businessName: string;
  ownerName: string;
  category: string;
  zoneId: PilotZoneId;
  landmark: string;
  phone: string;
  status: 'actif' | 'verification' | 'suspendu';
  deliveriesCountDemo: number;
  monthlyVolumeFcfaDemo: number;
  avatarUrl?: string;
  initials: string;
  joinedAt: string;
  isDemoData: true;
}

export interface CourierProfile {
  id: string;
  fullName: string;
  phone: string;
  zoneId: PilotZoneId;
  vehicleLabel: string;
  plateMasked: string;
  availability: 'en-ligne' | 'en-mission' | 'hors-ligne';
  verificationStatus: 'verifie' | 'en-revue' | 'suspendu';
  completedDeliveriesDemo: number;
  ratingDemo: number;
  todayEarningsFcfaDemo: number;
  initials: string;
  joinedAt: string;
  isDemoData: true;
}

export interface PricingRule {
  id: string;
  fromZone: PilotZoneId;
  toZone: PilotZoneId;
  standardFeeFcfa: number;
  expressSurchargeFcfa: number;
  estimatedMinutes: number;
  commissionRatePercent: number;
}

export interface SettlementRecord {
  id: string;
  reference: string;
  partyName: string;
  partyRole: 'merchant' | 'courier';
  method: PaymentMethod;
  amountFcfa: number;
  status: PaymentStatus;
  dateLabel: string;
  isDemoData: true;
}

export interface AppNotificationItem {
  id: string;
  title: string;
  description: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
  createdAt: string;
}

export interface DeliveryFilterState {
  status: DeliveryStatus | 'toutes';
  zone: PilotZoneId | 'toutes';
  query: string;
}

export interface PricingEstimateInput {
  fromZone: PilotZoneId;
  toZone: PilotZoneId;
  size: ParcelSize;
  urgency: DeliveryUrgency;
  weightKg: number;
}

export interface PricingEstimateResult {
  baseFeeFcfa: number;
  zoneSurchargeFcfa: number;
  sizeSurchargeFcfa: number;
  urgencySurchargeFcfa: number;
  totalFeeFcfa: number;
  courierEarningFcfa: number;
  platformCommissionFcfa: number;
  estimatedMinutes: number;
  currency: 'FCFA';
}
