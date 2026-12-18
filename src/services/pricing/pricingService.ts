import { APP_CONFIG, INDICATIVE_PRICING_MATRIX, PILOT_ZONE_MAP } from '../../config/app';
import { AppError } from '../errors/AppError';
import type {
  ParcelSize,
  PilotZoneId,
  PricingEstimateInput,
  PricingEstimateResult,
  PricingRule,
} from '../../types';

const SIZE_SURCHARGE_FCFA: Record<ParcelSize, number> = {
  petit: 0,
  moyen: 300,
  volumineux: 700,
};

const SIZE_MAX_WEIGHT_KG: Record<ParcelSize, number> = {
  petit: 3,
  moyen: 10,
  volumineux: 25,
};

function findSymmetricRule(fromZone: PilotZoneId, toZone: PilotZoneId): PricingRule | undefined {
  return INDICATIVE_PRICING_MATRIX.find(
    (rule) =>
      (rule.fromZone === fromZone && rule.toZone === toZone) ||
      (rule.fromZone === toZone && rule.toZone === fromZone)
  );
}

/**
 * Estimateur tarifaire indicatif (FCFA) pour les zones pilotes de Dakar.
 * Valide strictement les limites de colis (aucun transport de personnes).
 */
export function estimateIndicativeDeliveryFee(
  input: PricingEstimateInput
): PricingEstimateResult {
  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Le poids du colis doit être supérieur à 0 kg.'
    );
  }

  if (input.weightKg > APP_CONFIG.maxParcelWeightKg) {
    throw new AppError(
      'VALIDATION_ERROR',
      `Le poids maximal autorisé pour une livraison à moto est de ${APP_CONFIG.maxParcelWeightKg} kg.`
    );
  }

  const maxForSize = SIZE_MAX_WEIGHT_KG[input.size];
  if (input.weightKg > maxForSize) {
    throw new AppError(
      'VALIDATION_ERROR',
      `Le poids indiqué dépasse la capacité du format sélectionné (${maxForSize} kg max).`
    );
  }

  const rule = findSymmetricRule(input.fromZone, input.toZone);
  const fromBase = PILOT_ZONE_MAP[input.fromZone].baseFeeFcfa;

  const baseFeeFcfa = rule ? fromBase : fromBase;
  const standardFee = rule ? rule.standardFeeFcfa : 1500;
  const zoneSurchargeFcfa = Math.max(0, standardFee - baseFeeFcfa);
  const sizeSurchargeFcfa = SIZE_SURCHARGE_FCFA[input.size];
  const urgencySurchargeFcfa =
    input.urgency === 'express' ? (rule?.expressSurchargeFcfa ?? 500) : 0;

  const totalFeeFcfa =
    baseFeeFcfa + zoneSurchargeFcfa + sizeSurchargeFcfa + urgencySurchargeFcfa;

  const commissionRate = (rule?.commissionRatePercent ?? APP_CONFIG.defaultCommissionRatePercent) / 100;
  const platformCommissionFcfa = Math.round((totalFeeFcfa * commissionRate) / 50) * 50;
  const courierEarningFcfa = totalFeeFcfa - platformCommissionFcfa;

  const baseMinutes = rule?.estimatedMinutes ?? 25;
  const estimatedMinutes =
    input.urgency === 'express' ? Math.max(12, baseMinutes - 7) : baseMinutes;

  return {
    baseFeeFcfa,
    zoneSurchargeFcfa,
    sizeSurchargeFcfa,
    urgencySurchargeFcfa,
    totalFeeFcfa,
    courierEarningFcfa,
    platformCommissionFcfa,
    estimatedMinutes,
    currency: 'FCFA',
  };
}
