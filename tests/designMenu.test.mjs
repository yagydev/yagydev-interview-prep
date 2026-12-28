import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/TopNav.jsx', import.meta.url), 'utf8');
const group = src.slice(src.indexOf("id: 'design'"), src.indexOf("id: 'practise'"));
const items = [...group.matchAll(/^\s+\['(\/[^']*)', '/gm)].map((m) => m[1]);
const sections = group.slice(0, group.indexOf('items: ['));
const sectioned = [...sections.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]);

test('every Design menu item sits in exactly one section', () => {
  assert.ok(items.length >= 15);
  assert.deepEqual([...sectioned].sort(), [...items].sort());
  assert.equal(new Set(sectioned).size, sectioned.length);
});
