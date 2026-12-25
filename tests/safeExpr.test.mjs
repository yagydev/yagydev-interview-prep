import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evalExpr } from '../src/safeExpr.js';

const exprs = JSON.parse(readFileSync(new URL('./fixtures-exprs.json', import.meta.url), 'utf8'));
// Reference: the original behaviour (new Function) must give the same answer for every slider expression in the content.
test('every slider expression in the content matches the reference result', () => {
  assert.ok(exprs.length > 40);
  for (const e of exprs) for (const x of [0, 1, 2, 5, 10, 50, 70, 90, 99.9, 100, 250]) {
    const ref = new Function('x', 'return ' + e)(x);
    const got = evalExpr(e, x);
    const a = typeof ref === 'boolean' ? +ref : ref, b = typeof got === 'boolean' ? +got : got;
    assert.ok(Object.is(a, b) || (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)), `${e} @ x=${x}: ${a} vs ${b}`);
  }
});
test('rejects anything that is not arithmetic', () => {
  for (const bad of ['alert(1)', 'window', 'x.constructor', 'Math.random()', '1+', '(1', 'constructor("return 1")()', '']) assert.ok(Number.isNaN(evalExpr(bad, 1)), bad);
});
test('precedence and ternary', () => {
  assert.equal(evalExpr('2+3*4', 0), 14);
  assert.equal(evalExpr('-x+10', 4), 6);
  assert.equal(evalExpr('x>3?1:0', 4), 1);
  assert.equal(evalExpr('x<=5?0:60', 9), 60);
});
