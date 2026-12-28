import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = html.match(/<script id="asset-guard">([\s\S]*?)<\/script>/)[1];
const origin = 'https://example.test';

// One tab: sessionStorage survives the reloads, everything else is recorded.
function tab({ offline = false } = {}) {
  const store = new Map(), fetched = [];
  let onError, reloads = 0;
  vm.runInNewContext(code, {
    addEventListener: (type, fn, capture) => { assert.equal(type, 'error'); assert.equal(capture, true); onError = fn; },
    location: { origin, reload: () => reloads++ },
    sessionStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    document: { querySelectorAll: () => [{ href: origin + '/assets/a.css' }] },
    fetch: (url, options) => { fetched.push([url, options.cache]); return offline ? Promise.reject(new Error('offline')) : Promise.resolve({ arrayBuffer: () => Promise.resolve() }); },
  });
  const fail = async target => { onError({ target }); await new Promise(r => setImmediate(r)); };
  return { fail, fetched, reloads: () => reloads };
}
const script = { tagName: 'SCRIPT', src: origin + '/assets/index-x.js' };

test('a failed built file is fetched again past the cache, then the page reloads once', async () => {
  const t = tab();
  await t.fail(script);
  assert.deepEqual(t.fetched, [[script.src, 'reload'], [origin + '/assets/a.css', 'reload']]);
  assert.equal(t.reloads(), 1);
  await t.fail(script);
  assert.equal(t.reloads(), 1, 'no reload loop');
});
test('images, other sites and offline visits do not reload', async () => {
  const t = tab();
  await t.fail({ tagName: 'IMG', src: origin + '/assets/p.png' });
  await t.fail({ tagName: 'SCRIPT', src: 'https://other.test/assets/x.js' });
  assert.equal(t.fetched.length, 0);
  const off = tab({ offline: true });
  await off.fail(script);
  assert.equal(off.reloads(), 0);
});
