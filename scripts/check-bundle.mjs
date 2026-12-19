// Fails the build when the JavaScript the first page needs, or any single page chunk, grows past its budget.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const dir = new URL('../dist/assets/', import.meta.url).pathname;
const KB = 1024;
const budget = {
  entryGz: 90 * KB,          // main bundle, gzipped
  chunkRaw: 1600 * KB,       // any one page/data chunk, raw
};
// libraries that load only when a diagram type or formula needs them
const vendor = /^(mermaid|cynefin|cytoscape|katex|treemap|architectureDiagram|flowDiagram|sequenceDiagram|ganttDiagram|classDiagram|stateDiagram|erDiagram|pieDiagram|xychart|sankey|mindmap|timeline|journey|kanban|c4Diagram|block|radar|packet|requirement|quadrant|gitGraph|info|infoDiagram|[a-zA-Z]+Diagram)/i;

const files = readdirSync(dir).filter(f => f.endsWith('.js'));
const problems = [];
const rows = [];
for (const f of files) {
  const buf = readFileSync(join(dir, f)); const raw = statSync(join(dir, f)).size; const gz = gzipSync(buf).length;
  rows.push({ f, raw, gz });
  if (f.startsWith('index-') && gz > budget.entryGz) problems.push(`${f}: entry bundle is ${(gz / KB).toFixed(0)} KB gzipped, budget ${(budget.entryGz / KB).toFixed(0)} KB`);
  if (!f.startsWith('index-') && !vendor.test(f) && raw > budget.chunkRaw) problems.push(`${f}: ${(raw / KB).toFixed(0)} KB raw, budget ${(budget.chunkRaw / KB).toFixed(0)} KB`);
}
rows.sort((a, b) => b.raw - a.raw);
console.log('Largest JS chunks (raw / gzip):');
for (const r of rows.slice(0, 8)) console.log(' ', r.f.padEnd(40), (r.raw / KB).toFixed(0).padStart(6) + ' KB', (r.gz / KB).toFixed(0).padStart(6) + ' KB');
if (problems.length) { console.error('\nBundle budget exceeded:\n - ' + problems.join('\n - ')); process.exit(1); }
console.log('Bundle budget OK');
