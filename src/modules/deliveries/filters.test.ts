import test from 'node:test';
import assert from 'node:assert/strict';
import { filterDeliveries, summarizeDeliveries } from './filters';
import { DEMO_DELIVERIES } from '../../data/demoData';

test('filters deliveries by status', () => {
  const pending = filterDeliveries(DEMO_DELIVERIES, {
    status: 'en-attente',
    zone: 'toutes',
    query: '',
  });
  assert.ok(pending.length > 0);
  assert.ok(pending.every((item) => item.status === 'en-attente'));
});

test('filters deliveries by pilot zone and text query', () => {
  const matches = filterDeliveries(DEMO_DELIVERIES, {
    status: 'toutes',
    zone: 'yoff',
    query: 'tonghor',
  });
  assert.equal(matches.length, 1);
  assert.equal(matches[0].reference, 'NK-2601');
});

test('summarizes delivery KPIs accurately', () => {
  const summary = summarizeDeliveries(DEMO_DELIVERIES);
  assert.equal(summary.total, DEMO_DELIVERIES.length);
  assert.equal(summary.pending + summary.active + summary.completed, DEMO_DELIVERIES.length);
  assert.ok(summary.totalFeesFcfa > summary.totalCourierEarningsFcfa);
});
