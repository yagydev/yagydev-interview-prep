// Shared link checker for tests. It asks the app's own search index what exists, so an anchor passes
// only if the content really has it. Usage: const links = await loadLinks(); links.exists(href); links.index
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { slug } from '../../src/slug.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const text = (p) => readFileSync(root + p, 'utf8');

export async function loadLinks() {
  // hmr and ws off: test files run in parallel and must not fight over a port
  const server = await createServer({ root, configFile: false, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
  let index;
  try { ({ index } = await server.ssrLoadModule('/src/dataSearch.js')); } finally { await server.close(); }

  const indexed = new Set(index.map((x) => x.href));
  const app = text('src/App.jsx');
  const routes = [...app.matchAll(/<Route path="([^"*]+)" element=\{<(\w+)/g)].map(([, path, component]) =>
    ({ path, component, re: new RegExp('^' + path.replace(/\/:\w+\?/g, '(/[^/]+)?').replace(/:\w+/g, '[^/]+') + '$') }));
  const bank = Object.fromEntries(['m1', 'm2', 'm3'].flatMap((f) => JSON.parse(text('src/data/interview-bank/' + f + '.json'))).map((m) => [m.id, m]));

  function exists(href, pin) {
    const [path, anchor] = href.split('#');
    const route = routes.find((r) => r.path === path) || routes.find((r) => r.re.test(path));
    if (!route) return false;

    const question = path.match(/^\/masterclass\/interview\/(m\d+)$/);
    if (question && anchor !== undefined) {
      const at = anchor.match(/^q-(\d+)-(\d+)$/);
      const row = at && bank[question[1]]?.sections[+at[1]]?.rows[+at[2]];
      return !!row && !!pin && row[0].includes(pin);
    }

    // kit pages: the index holds ### headings; the reader also anchors ## sections, except on mcp-03 to mcp-12
    const kit = path.match(/^\/kit\/([^/]+)$/);
    if (kit) {
      const file = 'src/data/kit/' + kit[1] + '.md';
      if (!existsSync(root + file)) return false;
      if (anchor === undefined) return true;
      if (/^mcp-(0[3-9]|1[0-2])/.test(kit[1])) return false;
      return indexed.has(href) || [...text(file).matchAll(/^## (.+)$/gm)].some((m) => slug(m[1].trim()) === anchor);
    }

    // a fixed page such as /lab or /paths has its own route, even when the search index has no entry for it
    if (anchor === undefined) return indexed.has(href) || route.path === path && !path.includes(':');
    if (!indexed.has(href)) return false;

    // a lab shows one section at a time: where the page writes its ids out, the id must be among them
    if (path.startsWith('/lab/')) {
      const page = text('src/pages/' + route.component + '.jsx');
      if (/<Sec [^>]*id="/.test(page) && !/<Sec [^>]*id=\{/.test(page)) return page.includes('<Sec id="' + anchor + '"');
    }
    return true;
  }

  return { exists, index };
}
