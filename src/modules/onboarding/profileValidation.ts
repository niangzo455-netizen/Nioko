import type { PilotZoneId } from '@/src/types';
import type {
  AccountStatus,
  CourierProfileDocument,
  CreateCourierProfileInput,
  CreateMerchantProfileInput,
  MerchantProfileDocument,
  ProfileVerificationStatus,
} from '@/src/types/user';

export const MERCHANT_CATEGORIES = [
  'Vêtements et accessoires',
  'Chaussures',
  'Cosmétiques et beauté',
  'Alimentation',
  'Électronique',
  'Cadeaux et décoration',
  'Autres',
] as const;

export type MerchantCategory = (typeof MERCHANT_CATEGORIES)[number];

export const PROFILE_STATUS_META: Record<
  ProfileVerificationStatus,
  { label: string; tone: 'neutral' | 'warning' | 'success' | 'danger' }
> = {
  incomplete: { label: 'Incomplet', tone: 'neutral' },
  pending: { label: 'En attente', tone: 'warning' },
  approved: { label: 'Approuvé', tone: 'success' },
  rejected: { label: 'Rejeté', tone: 'danger' },
  suspended: { label: 'Suspendu', tone: 'danger' },
};

const SIMPLE_EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const E164_REGEX = /^\+[1-9][0-9]{6,14}$/;
const VALID_ZONES: readonly PilotZoneId[] = [
  'camberene-2',
  'yoff',
  'parcelles-assainies',
];

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface CompletionSummary {
  completed: number;
  total: number;
  percent: number;
}

export function computeMerchantCompletion(
  input: Partial<CreateMerchantProfileInput>
): CompletionSummary {
  const checks = [
    Boolean(input.businessName && input.businessName.trim().length >= 2),
    Boolean(input.ownerFullName && input.ownerFullName.trim().length >= 2),
    Boolean(input.businessPhone && input.businessPhone.trim().length >= 8),
    Boolean(input.businessCategory && MERCHANT_CATEGORIES.includes(input.businessCategory as MerchantCategory)),
    Boolean(input.zone && VALID_ZONES.includes(input.zone)),
    Boolean(input.address && input.address.trim().length >= 4),
  ];
  const completed = checks.filter(Boolean).length;
  return {
    completed,
    total: checks.length,
    percent: Math.round((completed / checks.length) * 100),
  };
}

export function validateMerchantProfileInput(
  input: CreateMerchantProfileInput,
  normalizedPhone: string,
  submitMode: 'incomplete' | 'pending'
): ValidationResult {
  const errors: string[] = [];

  if (input.businessName.trim().length < 2) {
    errors.push('Le nom de la boutique doit contenir au moins 2 caractères.');
  }
  if (!E164_REGEX.test(normalizedPhone)) {
    errors.push('Renseignez un numéro de téléphone valide au format +221 ...');
  }
  if (input.businessEmail && input.businessEmail.trim()) {
    if (!SIMPLE_EMAIL_REGEX.test(input.businessEmail.trim())) {
      errors.push('L’adresse e-mail professionnelle est invalide.');
    }
  }
  if (!VALID_ZONES.includes(input.zone)) {
    errors.push('Sélectionnez une zone pilote valide.');
  }

  if (submitMode === 'pending') {
    if (input.ownerFullName.trim().length < 2) {
      errors.push('Le nom complet du responsable est obligatoire pour soumettre.');
    }
    if (!MERCHANT_CATEGORIES.includes(input.businessCategory as MerchantCategory)) {
      errors.push('Sélectionnez une catégorie d’activité dans la liste.');
    }
    if (input.address.trim().length < 4) {
      errors.push('Indiquez l’adresse ou le quartier d’activité (4 caractères min.).');
    }
  }

  if (input.description && input.description.trim().length > 500) {
    errors.push('La description ne doit pas dépasser 500 caractères.');
  }

  return { valid: errors.length === 0, errors };
}

export function computeCourierCompletion(
  input: Partial<CreateCourierProfileInput>
): CompletionSummary {
  const checks = [
    Boolean(input.fullName && input.fullName.trim().length >= 2),
    Boolean(input.phoneNumber && input.phoneNumber.trim().length >= 8),
    Boolean(input.residenceZone && VALID_ZONES.includes(input.residenceZone)),
    Boolean(input.vehicleBrandModel && input.vehicleBrandModel.trim().length >= 2),
    Boolean(input.serviceZones && input.serviceZones.length >= 1),
  ];
  const completed = checks.filter(Boolean).length;
  return {
    completed,
    total: checks.length,
    percent: Math.round((completed / checks.length) * 100),
  };
}

export function validateCourierProfileInput(
  input: CreateCourierProfileInput,
  normalizedPhone: string,
  submitMode: 'incomplete' | 'pending'
): ValidationResult {
  const errors: string[] = [];

  if (input.fullName.trim().length < 2) {
    errors.push('Le nom complet doit contenir au moins 2 caractères.');
  }
  if (!E164_REGEX.test(normalizedPhone)) {
    errors.push('Renseignez un numéro de téléphone valide au format +221 ...');
  }
  if (input.email && input.email.trim()) {
    if (!SIMPLE_EMAIL_REGEX.test(input.email.trim())) {
      errors.push('L’adresse e-mail saisie est invalide.');
    }
  }
  if (!VALID_ZONES.includes(input.residenceZone)) {
    errors.push('Sélectionnez un quartier de résidence valide.');
  }
  if (input.vehicleRegistration && input.vehicleRegistration.trim()) {
    const reg = input.vehicleRegistration.trim();
    if (reg.length < 4 || reg.length > 24) {
      errors.push('L’immatriculation doit contenir entre 4 et 24 caractères.');
    }
  }
  if (input.vehicleYear !== null && input.vehicleYear !== undefined) {
    const currentYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(input.vehicleYear) || input.vehicleYear < 2000 || input.vehicleYear > currentYear) {
      errors.push(`L’année du véhicule doit être comprise entre 2000 et ${currentYear}.`);
    }
  }

  if (submitMode === 'pending') {
    if (input.vehicleBrandModel.trim().length < 2) {
      errors.push('Indiquez la marque et le modèle de votre moto.');
    }
    if (input.serviceZones.length === 0) {
      errors.push('Sélectionnez au moins une zone de livraison.');
    }
  }

  if (input.verificationNotes && input.verificationNotes.trim().length > 500) {
    errors.push('Les informations complémentaires ne doivent pas dépasser 500 caractères.');
  }

  return { valid: errors.length === 0, errors };
}

export function validateRejectionReason(reason: string): ValidationResult {
  const trimmed = reason.trim();
  if (trimmed.length < 4) {
    return {
      valid: false,
      errors: ['Précisez un motif de rejet d’au moins 4 caractères.'],
    };
  }
  if (trimmed.length > 300) {
    return {
      valid: false,
      errors: ['Le motif de rejet ne doit pas dépasser 300 caractères.'],
    };
  }
  return { valid: true, errors: [] };
}

export function canCourierGoOnline(params: {
  accountStatus: AccountStatus | undefined;
  verificationStatus: ProfileVerificationStatus | undefined;
  isVerifiedIdentity: boolean;
}): boolean {
  return (
    params.isVerifiedIdentity &&
    params.accountStatus === 'active' &&
    params.verificationStatus === 'approved'
  );
}

export function isMerchantProfileOperational(
  accountStatus: AccountStatus | undefined,
  profile: Pick<MerchantProfileDocument, 'verificationStatus'> | null
): boolean {
  return accountStatus === 'active' && profile?.verificationStatus === 'approved';
}

export function isCourierProfileOperational(
  accountStatus: AccountStatus | undefined,
  profile: Pick<CourierProfileDocument, 'verificationStatus'> | null
): boolean {
  return accountStatus === 'active' && profile?.verificationStatus === 'approved';
}
