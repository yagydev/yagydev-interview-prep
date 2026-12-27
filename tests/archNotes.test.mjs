import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/data/notes/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
test('five architecture notes are present', () => {
  assert.equal(files.length, 5);
});
test('published notes carry no private links, local paths or Devanagari', () => {
  for (const f of files) {
    const t = readFileSync(new URL(f, dir), 'utf8');
    assert.ok(!/chatgpt\.com|account_id|file_id|\/Users\//.test(t), f + ' has a private link or path');
    assert.ok(!/[\u0900-\u097F]/.test(t), f + ' has Devanagari');
  }
});
