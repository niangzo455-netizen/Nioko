import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MERCHANT_CATEGORIES,
  canCourierGoOnline,
  computeCourierCompletion,
  computeMerchantCompletion,
  validateCourierProfileInput,
  validateMerchantProfileInput,
  validateRejectionReason,
} from './profileValidation.ts';

test('merchant categories contain the 7 required Senegalese partner categories', () => {
  assert.equal(MERCHANT_CATEGORIES.length, 7);
  assert.ok(MERCHANT_CATEGORIES.includes('Vêtements et accessoires'));
  assert.ok(MERCHANT_CATEGORIES.includes('Chaussures'));
  assert.ok(MERCHANT_CATEGORIES.includes('Cosmétiques et beauté'));
  assert.ok(MERCHANT_CATEGORIES.includes('Alimentation'));
  assert.ok(MERCHANT_CATEGORIES.includes('Électronique'));
  assert.ok(MERCHANT_CATEGORIES.includes('Cadeaux et décoration'));
  assert.ok(MERCHANT_CATEGORIES.includes('Autres'));
});

test('validateMerchantProfileInput allows draft incomplete and enforces full fields on submit', () => {
  const draft = {
    businessName: 'Boutique Test',
    ownerFullName: '',
    businessPhone: '+221771234567',
    businessEmail: null,
    businessCategory: 'Autres',
    zone: 'camberene-2' as const,
    address: '',
    description: null,
  };

  assert.equal(validateMerchantProfileInput(draft, '+221771234567', 'incomplete').valid, true);
  assert.equal(validateMerchantProfileInput(draft, '+221771234567', 'pending').valid, false);
  assert.ok(computeMerchantCompletion(draft).percent < 100);

  const complete = {
    ...draft,
    ownerFullName: 'Awa Diop',
    businessEmail: 'awa@boutique.sn',
    businessCategory: 'Vêtements et accessoires',
    address: 'Cambérène 2, près de la mosquée',
  };
  assert.equal(validateMerchantProfileInput(complete, '+221771234567', 'pending').valid, true);
  assert.equal(computeMerchantCompletion(complete).percent, 100);
});

test('validateCourierProfileInput enforces moto brand/model and validates optional year/plate', () => {
  const base = {
    fullName: 'Moussa Fall',
    phoneNumber: '+221779876543',
    email: 'moussa@nioko.sn',
    residenceZone: 'yoff' as const,
    residenceAddress: 'Yoff Virage',
    vehicleType: 'moto' as const,
    vehicleBrandModel: 'Yamaha Crux Rev',
    vehicleRegistration: 'DK-482-AB',
    vehicleYear: 2023,
    verificationNotes: 'Top-case étanche disponible',
    serviceZones: ['yoff' as const, 'camberene-2' as const],
  };

  assert.equal(validateCourierProfileInput(base, '+221779876543', 'pending').valid, true);
  assert.equal(computeCourierCompletion(base).percent, 100);

  const badYear = { ...base, vehicleYear: 1990 };
  assert.equal(validateCourierProfileInput(badYear, '+221779876543', 'pending').valid, false);

  const missingBrand = { ...base, vehicleBrandModel: '' };
  assert.equal(validateCourierProfileInput(missingBrand, '+221779876543', 'pending').valid, false);
  assert.equal(validateCourierProfileInput(missingBrand, '+221779876543', 'incomplete').valid, true);
});

test('canCourierGoOnline requires active account, approved profile, and verified identity', () => {
  assert.equal(
    canCourierGoOnline({
      accountStatus: 'active',
      verificationStatus: 'approved',
      isVerifiedIdentity: true,
    }),
    true
  );
  assert.equal(
    canCourierGoOnline({
      accountStatus: 'pending',
      verificationStatus: 'approved',
      isVerifiedIdentity: true,
    }),
    false
  );
  assert.equal(
    canCourierGoOnline({
      accountStatus: 'active',
      verificationStatus: 'pending',
      isVerifiedIdentity: true,
    }),
    false
  );
  assert.equal(
    canCourierGoOnline({
      accountStatus: 'active',
      verificationStatus: 'rejected',
      isVerifiedIdentity: true,
    }),
    false
  );
  assert.equal(
    canCourierGoOnline({
      accountStatus: 'suspended',
      verificationStatus: 'approved',
      isVerifiedIdentity: true,
    }),
    false
  );
  assert.equal(
    canCourierGoOnline({
      accountStatus: 'active',
      verificationStatus: 'approved',
      isVerifiedIdentity: false,
    }),
    false
  );
});

test('validateRejectionReason rejects short or overly long reasons', () => {
  assert.equal(validateRejectionReason('').valid, false);
  assert.equal(validateRejectionReason('no').valid, false);
  assert.equal(validateRejectionReason('Immatriculation illisible').valid, true);
  assert.equal(validateRejectionReason('x'.repeat(301)).valid, false);
});
