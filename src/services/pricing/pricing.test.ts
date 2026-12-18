import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateIndicativeDeliveryFee } from './pricingService';
import { AppError } from '../errors/AppError';

test('calculates standard intra-zone fee for Cambérène 2 small parcel', () => {
  const result = estimateIndicativeDeliveryFee({
    fromZone: 'camberene-2',
    toZone: 'camberene-2',
    size: 'petit',
    urgency: 'standard',
    weightKg: 1.5,
  });

  assert.equal(result.currency, 'FCFA');
  assert.equal(result.totalFeeFcfa, 1000);
  assert.equal(result.courierEarningFcfa + result.platformCommissionFcfa, result.totalFeeFcfa);
});

test('applies symmetric inter-zone pricing and express surcharge', () => {
  const aToB = estimateIndicativeDeliveryFee({
    fromZone: 'camberene-2',
    toZone: 'yoff',
    size: 'moyen',
    urgency: 'express',
    weightKg: 5,
  });
  const bToA = estimateIndicativeDeliveryFee({
    fromZone: 'yoff',
    toZone: 'camberene-2',
    size: 'moyen',
    urgency: 'express',
    weightKg: 5,
  });

  assert.equal(aToB.totalFeeFcfa, 2300);
  assert.equal(aToB.totalFeeFcfa, bToA.totalFeeFcfa);
  assert.ok(aToB.estimatedMinutes < 26);
});

test('rejects parcel exceeding motorcycle delivery weight limit', () => {
  assert.throws(
    () =>
      estimateIndicativeDeliveryFee({
        fromZone: 'yoff',
        toZone: 'parcelles-assainies',
        size: 'volumineux',
        urgency: 'standard',
        weightKg: 30,
      }),
    (err: unknown) => err instanceof AppError && err.code === 'VALIDATION_ERROR'
  );
});

test('rejects parcel exceeding selected size capacity', () => {
  assert.throws(
    () =>
      estimateIndicativeDeliveryFee({
        fromZone: 'camberene-2',
        toZone: 'parcelles-assainies',
        size: 'petit',
        urgency: 'standard',
        weightKg: 6,
      }),
    (err: unknown) => err instanceof AppError && err.code === 'VALIDATION_ERROR'
  );
});
