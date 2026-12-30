// After the Vite build: give each menu page and lab its own title and description (link previews
// do not run JavaScript), and write sitemap.xml and robots.txt.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DOMAINS } from '../src/data/competencies.js';

const site = (process.env.SITE_URL || 'https://yagydev-interview-prep.vercel.app').replace(/\/$/, '');
const root = new URL('..', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const nav = read('src/TopNav.jsx');
const pages = new Map([...nav.matchAll(/\['(\/[^']*)', '([^']+)', '([^']+)'\]/g)].map(m => [m[1], [m[2], m[3]]]));
for (const d of DOMAINS) pages.set(d.path, [d.title + ' competencies', d.description]);
const shell = read('dist/index.html').replace('content="/og.png"', `content="${site}/og.png"`);
const set = (html, attr, value) => html.replace(new RegExp(`(<meta ${attr} content=")[^"]*(")`), (_, a, b) => a + esc(value) + b);

writeFileSync(new URL('dist/index.html', root), shell);
for (const [path, [title, description]] of pages) {
  let html = shell.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)} · Interview Prep</title>`);
  html = set(html, 'name="description"', description);
  html = set(html, 'property="og:title"', title);
  html = set(html, 'property="og:description"', description);
  mkdirSync(new URL(`dist${path}/`, root), { recursive: true });
  writeFileSync(new URL(`dist${path}/index.html`, root), html);
}
const urls = ['/', ...pages.keys()].filter(p => p !== '/ask' && p !== '/saved');
writeFileSync(new URL('dist/sitemap.xml', root), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n') + '\n</urlset>\n');
writeFileSync(new URL('dist/robots.txt', root), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
console.log(`Page meta written for ${pages.size} pages`);
