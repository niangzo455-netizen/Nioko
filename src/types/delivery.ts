import type { Timestamp } from 'firebase/firestore';
import type { PilotZoneId } from './index';

/**
 * Types réels Firestore pour l'étape 03B :
 * - /pricingRules/{ruleId} (grille tarifaire publiée)
 * - /deliveries/{deliveryId} (demandes de livraison créées par les commerçants approuvés)
 *
 * Distincts de DeliveryRecord (maquette de démonstration de l'étape 01).
 */

export type DeliveryRequestStatus =
  | 'pending'
  | 'cancelled'
  | 'assigned'
  | 'picked_up'
  | 'in_transit'
  | 'delivered';

export type DeliveryPriceStatus = 'estimated' | 'validated';

export type DeliveryTimeSlot =
  | 'des-que-possible'
  | 'matin-09-12'
  | 'apres-midi-12-16'
  | 'soir-16-20';

export type DeliveryParcelNature =
  | 'Vêtements et accessoires'
  | 'Chaussures'
  | 'Cosmétiques et beauté'
  | 'Alimentation'
  | 'Électronique'
  | 'Cadeaux et décoration'
  | 'Documents'
  | 'Autres';

export interface PublishedPricingRuleDocument {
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
  updatedAt: Timestamp;
  updatedBy: string;
}

export interface DeliveryPickupInfo {
  zoneId: PilotZoneId;
  address: string;
  contactName: string;
  contactPhone: string;
  instructions: string | null;
}

export interface DeliveryDropoffInfo {
  zoneId: PilotZoneId;
  recipientName: string;
  recipientPhone: string;
  address: string;
  instructions: string | null;
}

export interface DeliveryParcelInfo {
  nature: DeliveryParcelNature;
  description: string | null;
  quantity: number;
  specialInstructions: string | null;
}

export interface DeliveryScheduleInfo {
  requestedDate: string | null;
  timeSlot: DeliveryTimeSlot;
}

export interface DeliveryPricingSnapshot {
  ruleId: string;
  ruleVersion: number;
  baseFeeFcfa: number;
  extraParcelFeeFcfa: number;
  parcelCount: number;
  estimatedTotalFcfa: number;
  currency: 'FCFA';
  priceStatus: DeliveryPriceStatus;
  source: 'published_pricing_rule';
  validatedAt: Timestamp | null;
  validatedBy: string | null;
}

export interface DeliveryDocument {
  deliveryId: string;
  reference: string;
  merchantId: string;
  merchantBusinessName: string;
  status: DeliveryRequestStatus;
  pickup: DeliveryPickupInfo;
  dropoff: DeliveryDropoffInfo;
  parcel: DeliveryParcelInfo;
  schedule: DeliveryScheduleInfo;
  pricing: DeliveryPricingSnapshot;
  assignedCourierId: string | null;
  assignedAt: Timestamp | null;
  adminNotes: string | null;
  cancellationReason: string | null;
  cancelledAt: Timestamp | null;
  cancelledBy: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CreateDeliveryRequestInput {
  pickup: {
    zoneId: PilotZoneId;
    address: string;
    contactName: string;
    contactPhone: string;
    instructions: string | null;
  };
  dropoff: {
    zoneId: PilotZoneId;
    recipientName: string;
    recipientPhone: string;
    address: string;
    instructions: string | null;
  };
  parcel: {
    nature: DeliveryParcelNature;
    description: string | null;
    quantity: number;
    specialInstructions: string | null;
  };
  schedule: {
    requestedDate: string | null;
    timeSlot: DeliveryTimeSlot;
  };
}
