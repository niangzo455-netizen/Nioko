import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFcfa,
  formatSenegalPhone,
  getDeliveryStatusLabel,
  maskReference,
} from './formatters';

test('formats FCFA amounts cleanly with space separators', () => {
  assert.equal(formatFcfa(1500), '1 500 FCFA');
  assert.equal(formatFcfa(24000), '24 000 FCFA');
  assert.equal(formatFcfa(0), '0 FCFA');
});

test('formats Senegalese phone numbers consistently', () => {
  assert.equal(formatSenegalPhone('774123890'), '+221 77 412 38 90');
  assert.equal(formatSenegalPhone('+221 77 412 38 90'), '+221 77 412 38 90');
});

test('masks long references safely', () => {
  assert.equal(maskReference('NK-2601'), 'NK-•••601');
});

test('maps delivery statuses to French labels', () => {
  assert.equal(getDeliveryStatusLabel('en-attente'), 'En attente');
  assert.equal(getDeliveryStatusLabel('en-cours'), 'En livraison');
  assert.equal(getDeliveryStatusLabel('livree'), 'Livrée');
});
