import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAllowedSmsRegionNumber,
  isValidE164,
  normalizeToE164,
} from './phone';

test('normalizes Senegalese local numbers to E.164 (+221)', () => {
  assert.equal(normalizeToE164('77 412 38 90'), '+221774123890');
  assert.equal(normalizeToE164('765321904'), '+221765321904');
  assert.equal(normalizeToE164('00221783045512'), '+221783045512');
  assert.equal(normalizeToE164('+221 70 111 22 33'), '+221701112233');
});

test('validates E.164 format strictly', () => {
  assert.equal(isValidE164('+221774123890'), true);
  assert.equal(isValidE164('774123890'), false);
  assert.equal(isValidE164('+0123456'), false);
  assert.equal(isValidE164(''), false);
});

test('enforces allowed SMS region for Senegal by default', () => {
  assert.equal(isAllowedSmsRegionNumber('+221774123890', ['SN']), true);
  assert.equal(isAllowedSmsRegionNumber('+221604123890', ['SN']), false);
  assert.equal(isAllowedSmsRegionNumber('+33612345678', ['SN']), false);
  assert.equal(isAllowedSmsRegionNumber('+33612345678', ['SN', 'FR']), true);
});
