import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, transition, reviewers } from '../src/data/approvalSimulation.js';

const run = (...events) => events.reduce(transition, initial);

test('risk thresholds and prohibition precedence', () => {
  assert.equal(reviewers(49, false, false, false), 1);
  assert.equal(reviewers(50, false, false, false), 2);
  assert.equal(reviewers(10, true, false, false), 2);
  assert.equal(reviewers(10, false, true, false), 2);
  assert.equal(reviewers(100, true, true, true), 0);
});

test('the maker and repeat votes cannot satisfy two roles', () => {
  assert.deepEqual(run('maker', 'payment', 'payment', 'dispatch').votes, ['payment']);
  assert.equal(run('risk', 'risk', 'dispatch').stage, 'partial');
  assert.equal(run('risk', 'payment').stage, 'approved');
});

test('a revised draft needs two fresh decisions', () => {
  const revised = run('payment', 'risk', 'edit', 'dispatch');
  assert.equal(revised.version, 2);
  assert.equal(revised.amount, 75);
  assert.deepEqual(revised.votes, []);
  assert.equal(revised.stage, 'pending');
  assert.equal(run('payment', 'risk', 'edit', 'risk', 'payment', 'dispatch', 'receipt').stage, 'completed');
});

test('expired, rejected and revoked cases cannot resume', () => {
  assert.equal(run('payment', 'reject', 'risk', 'dispatch').stage, 'rejected');
  assert.equal(run('payment', 'risk', 'expire', 'dispatch').stage, 'expired');
  assert.equal(run('payment', 'risk', 'revoke', 'dispatch').stage, 'blocked');
});

test('a lost reply must be reconciled without another dispatch', () => {
  const uncertain = run('payment', 'risk', 'dispatch', 'timeout', 'dispatch');
  assert.equal(uncertain.stage, 'unknown');
  const complete = transition(uncertain, 'reconcile');
  assert.equal(complete.stage, 'completed');
  assert.equal(complete.log.filter((x) => x.action === 'dispatch').length, 1);
  assert.equal(transition(complete, 'dispatch'), complete);
});
