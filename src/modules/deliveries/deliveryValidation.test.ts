import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPricingRuleId,
  calculateDeliveryPricingFromRule,
  canMerchantCancelDelivery,
  findPublishedPricingRule,
  getDefaultPilotPricingRules,
  validateCancellationReason,
  validateDeliveryRequestInput,
} from './deliveryValidation';

test('default pilot pricing rules cover all 9 directed Dakar Nord pairs with integer FCFA', () => {
  const rules = getDefaultPilotPricingRules();
  assert.equal(rules.length, 9);
  for (const rule of rules) {
    assert.equal(rule.ruleId, buildPricingRuleId(rule.fromZone, rule.toZone));
    assert.equal(rule.currency, 'FCFA');
    assert.ok(Number.isInteger(rule.baseFeeFcfa) && rule.baseFeeFcfa > 0);
    assert.ok(Number.isInteger(rule.extraParcelFeeFcfa) && rule.extraParcelFeeFcfa >= 0);
    assert.ok(Number.isInteger(rule.version) && rule.version >= 1);
    assert.equal(rule.active, true);
  }
});

test('calculateDeliveryPricingFromRule computes exact integer FCFA totals', () => {
  const rules = getDefaultPilotPricingRules();
  const c2ToYoff = findPublishedPricingRule(rules, 'camberene-2', 'yoff');
  assert.ok(c2ToYoff);

  const single = calculateDeliveryPricingFromRule(c2ToYoff, 1);
  assert.equal(single.ok, true);
  if (single.ok) {
    assert.equal(single.pricing.baseFeeFcfa, 1500);
    assert.equal(single.pricing.extraParcelTotalFcfa, 0);
    assert.equal(single.pricing.estimatedTotalFcfa, 1500);
    assert.equal(single.pricing.priceStatus, 'estimated');
  }

  const multi = calculateDeliveryPricingFromRule(c2ToYoff, 3);
  assert.equal(multi.ok, true);
  if (multi.ok) {
    assert.equal(multi.pricing.extraParcelTotalFcfa, 600);
    assert.equal(multi.pricing.estimatedTotalFcfa, 2100);
    assert.ok(Number.isInteger(multi.pricing.estimatedTotalFcfa));
  }
});

test('calculateDeliveryPricingFromRule rejects uncovered routes, inactive rules, and invalid amounts/quantities', () => {
  const rules = getDefaultPilotPricingRules();
  const inactive = { ...rules[0], active: false };

  assert.equal(calculateDeliveryPricingFromRule(null, 1).ok, false);
  assert.equal(calculateDeliveryPricingFromRule(inactive, 1).ok, false);
  assert.equal(calculateDeliveryPricingFromRule(rules[0], 0).ok, false);
  assert.equal(calculateDeliveryPricingFromRule(rules[0], 21).ok, false);
  assert.equal(calculateDeliveryPricingFromRule(rules[0], 1.5).ok, false);
  assert.equal(
    calculateDeliveryPricingFromRule({ ...rules[0], baseFeeFcfa: 1000.5 }, 1).ok,
    false
  );
  assert.equal(findPublishedPricingRule([inactive], inactive.fromZone, inactive.toZone), null);
});

test('validateDeliveryRequestInput validates recipient, parcel, pickup, and schedule cleanly', () => {
  const validResult = validateDeliveryRequestInput({
    pickup: {
      zoneId: 'camberene-2',
      address: 'Cambérène 2 Villa 12',
      contactName: 'Awa Diop',
      contactPhone: '77 111 22 33',
      instructions: 'Appeler en arrivant',
    },
    dropoff: {
      zoneId: 'yoff',
      recipientName: 'Moussa Sow',
      recipientPhone: '78 444 55 66',
      address: 'Yoff Tonghor, rue 12 face pharmacie',
      instructions: null,
    },
    parcel: {
      nature: 'Vêtements et accessoires',
      description: '2 robes emballées',
      quantity: 2,
      specialInstructions: 'Fragile',
    },
    schedule: {
      requestedDate: '2026-12-20',
      timeSlot: 'matin-09-12',
    },
  });

  assert.equal(validResult.valid, true);
  assert.equal(validResult.normalized?.pickup.contactPhone, '+221771112233');
  assert.equal(validResult.normalized?.dropoff.recipientPhone, '+221784445566');

  const invalid = validateDeliveryRequestInput({
    pickup: {
      zoneId: 'camberene-2',
      address: 'a',
      contactName: '',
      contactPhone: '123',
      instructions: null,
    },
    dropoff: {
      zoneId: 'yoff',
      recipientName: 'A',
      recipientPhone: 'abc',
      address: 'xy',
      instructions: null,
    },
    parcel: {
      nature: 'Vêtements et accessoires',
      description: null,
      quantity: 0,
      specialInstructions: null,
    },
    schedule: {
      requestedDate: '2026-02-31',
      timeSlot: 'matin-09-12',
    },
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.recipientName);
  assert.ok(invalid.errors.recipientPhone);
  assert.ok(invalid.errors.dropoffAddress);
  assert.ok(invalid.errors.pickupAddress);
  assert.ok(invalid.errors.pickupContactName);
  assert.ok(invalid.errors.pickupContactPhone);
  assert.ok(invalid.errors.parcelQuantity);
  assert.ok(invalid.errors.requestedDate);
});

test('canMerchantCancelDelivery and validateCancellationReason enforce allowed transitions', () => {
  assert.equal(canMerchantCancelDelivery('pending'), true);
  assert.equal(canMerchantCancelDelivery('cancelled'), false);
  assert.equal(canMerchantCancelDelivery('assigned'), false);
  assert.equal(canMerchantCancelDelivery('picked_up'), false);
  assert.equal(canMerchantCancelDelivery('in_transit'), false);
  assert.equal(canMerchantCancelDelivery('delivered'), false);

  assert.equal(validateCancellationReason(''), null);
  assert.equal(validateCancellationReason(null), null);
  assert.equal(validateCancellationReason('Client a annulé sa commande.'), null);
  assert.ok(validateCancellationReason('non'));
});
