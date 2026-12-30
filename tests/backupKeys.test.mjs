import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { inBackup, LEFT_OUT } from '../src/backupKeys.js';
import { exportAll, importAll } from '../src/userData.js';

function fakeBrowser(items) {
  const m = new Map(Object.entries(items));
  globalThis.localStorage = { get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
  globalThis.window = new EventTarget();
  return m;
}
const secrets = { 'rag-assistant-access-code': 'secret-code', 'ask-workspace': 'secret-key', 'rag-assistant-conversations-v2': '["private chat"]', 'some-other-token': 'secret-token' };
const learning = { 'progress-v1': '{"/book/1":1}', 'ud-saved-v1': '{"/x":{"note":"mine"}}', 'home-path-v1': '{}', 'roadmap-done': '["AM01.01"]', 'rag-lab-v1': '{}', 'python-lab-loops': 'x', 'a2a-assignment-12': 'true', 'architect-v1-drills': '{}', 'mc-lang': 'hi' };

test('a backup holds the learning data and no secrets or chats', () => {
  fakeBrowser({ ...secrets, ...learning });
  const text = exportAll();
  assert.deepEqual(JSON.parse(text).data, learning);
  assert.ok(!/secret|private chat/.test(text));
});
test('restoring brings learning data back but ignores secrets in older backup files', () => {
  const m = fakeBrowser({ 'rag-assistant-access-code': 'current' });
  assert.equal(importAll(JSON.stringify({ app: 'interview-prep', version: 1, data: { ...secrets, ...learning } })), Object.keys(learning).length);
  assert.equal(m.get('rag-assistant-access-code'), 'current');
  assert.equal(m.has('ask-workspace'), false);
  assert.equal(m.get('roadmap-done'), '["AM01.01"]');
  assert.throws(() => importAll('{"app":"interview-prep","data":null}'), /not a backup file/);
});
test('every storage key in the source is either in the backup or left out on purpose', () => {
  const root = new URL('../src/', import.meta.url);
  const keys = new Set();
  for (const f of readdirSync(root, { recursive: true })) {
    if (!/\.(jsx?|tsx?)$/.test(f) || /^data[\\/]/.test(f)) continue;
    const t = readFileSync(new URL(f, root), 'utf8');
    if (!t.includes('localStorage')) continue;
    for (const m of t.matchAll(/\b(?:[A-Z_]*KEY|SAVED|SRS|DATE|DONE|LAST|SEEN|DAYS|storageKey|key)\s*=\s*['"`]([a-z][\w-]+)['"`]/g)) keys.add(m[1]);
    for (const m of t.matchAll(/localStorage\.setItem\(\s*['"]([\w-]+)['"]/g)) keys.add(m[1]);
  }
  assert.ok(keys.size >= 30, 'found only ' + keys.size + ' keys: has the scan stopped working?');
  // A key ending in '-' is a prefix completed at run time.
  for (const k of [...keys].map((x) => (x.endsWith('-') ? x + 'x' : x))) assert.ok(inBackup(k) || LEFT_OUT.some((r) => r.test(k)), k + ' is not classified in src/backupKeys.js');
});
