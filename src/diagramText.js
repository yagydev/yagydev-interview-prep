// Turns a Mermaid diagram's source into plain sentences, so every diagram has a text description
// (for screen readers, for people who cannot read the picture, and as a revision aid).
const clean = s => String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\\n/g, ' ').replace(/^["'`]+|["'`]+$/g, '').replace(/\s+/g, ' ').trim();

// A node token: id followed by an optional shape such as ["x"], (x), {x}, ((x)), [[x]], ([x]), [(x)], {{x}}, >x]
const SHAPE = /^([A-Za-z_][\w-]*)\s*(?:(\(\(|\(\[|\[\[|\[\(|\{\{|\[|\(|\{|>)\s*("[^"]*"|[^\])}]*?)\s*(\)\)|\]\)|\]\]|\)\]|\}\}|\]|\)|\})|)\s*(?::::\w+)?$/;
const ARROW = /\s*(<?(?:-{2,}|={2,}|-\.+-?|\.-+)>{0,2}[xo]?|<-->|-->|---|-\.->|==>|--[xo])\s*/;

function flowchart(lines) {
  const labels = {}, edges = [], titles = []; const order = [];
  const seen = id => { if (!order.includes(id)) order.push(id); };
  const node = tok => {
    const t = tok.trim().replace(/;$/, ''); const m = SHAPE.exec(t);
    if (!m) return null; const id = m[1]; if (m[3] !== undefined && m[3] !== '') labels[id] = clean(m[3]); seen(id); return id;
  };
  for (let raw of lines) {
    let line = raw.trim().replace(/;$/, '');
    if (!line || /^(%%|classDef|class |style |linkStyle|click |direction|end$|flowchart|graph)/.test(line)) continue;
    const sg = /^subgraph\s+(?:[\w-]+\s*\[(.+?)\]|(.+))$/.exec(line); if (sg) { titles.push(clean(sg[1] || sg[2])); continue; }
    // split a line into node tokens and arrows, handling "A -->|label| B", "A -- label --> B", "A -.label.-> B"
    const parts = []; let rest = line;
    const re = /\s*(<-->|<==>|-->|==>|---|-\.->|-\.-|--[xo]|===|~~~)\s*(?:\|([^|]*)\|\s*)?|\s*--\s+([^-][^>]*?)\s+-->\s*|\s*-\.\s+([^.]*?)\s+\.->\s*|\s*==\s+([^=]*?)\s+==>\s*/;
    let guard = 0;
    while (rest && guard++ < 40) {
      const m = re.exec(rest);
      if (!m) { parts.push({ n: rest }); break; }
      parts.push({ n: rest.slice(0, m.index) }); parts.push({ e: clean(m[2] || m[3] || m[4] || m[5] || '') });
      rest = rest.slice(m.index + m[0].length);
    }
    const toks = []; // groups of node ids separated by arrows (A & B --> C)
    for (const p of parts) { if (p.n !== undefined) { const ids = p.n.split('&').map(node).filter(Boolean); toks.push({ ids }); } else toks.push({ e: p.e }); }
    for (let i = 0; i + 2 < toks.length + 0; i += 2) {
      const a = toks[i], e = toks[i + 1], b = toks[i + 2]; if (!a.ids || !b || !b.ids) continue;
      for (const x of a.ids) for (const y of b.ids) edges.push([x, y, e.e || '']);
    }
  }
  const L = id => labels[id] || id;
  const incoming = new Set(edges.map(e => e[1])); const starts = order.filter(id => !incoming.has(id));
  const outs = {}; edges.forEach(([a, b, t]) => { (outs[a] ||= []).push([b, t]); });
  const ends = order.filter(id => !outs[id]);
  const summary = 'Flowchart with ' + order.length + ' step' + (order.length === 1 ? '' : 's') + (starts.length ? '. It starts at ' + starts.slice(0, 3).map(L).join(' and ') : '') + (ends.length && edges.length ? ' and ends at ' + ends.slice(0, 3).map(L).join(', ') : '') + '.';
  // walk from the starts so the sentences read in order
  const done = new Set(), q = [...starts.length ? starts : order.slice(0, 1)], steps = [];
  while (q.length) { const id = q.shift(); if (done.has(id)) continue; done.add(id); const o = outs[id]; if (!o) continue; steps.push(L(id) + ' leads to ' + o.map(([b, t]) => L(b) + (t ? ' (' + t + ')' : '')).join(', ') + '.'); o.forEach(([b]) => q.push(b)); }
  order.forEach(id => { if (!done.has(id) && outs[id]) steps.push(L(id) + ' leads to ' + outs[id].map(([b, t]) => L(b) + (t ? ' (' + t + ')' : '')).join(', ') + '.'); });
  if (!edges.length) steps.push('Boxes: ' + order.map(L).join(', ') + '.');
  if (titles.length) steps.unshift('Groups: ' + titles.join(', ') + '.');
  return { summary, steps };
}

function sequence(lines) {
  const who = {}, steps = [], names = [];
  const add = (id, label) => { if (!names.includes(id)) names.push(id); if (label) who[id] = clean(label); };
  for (const raw of lines) {
    const line = raw.trim(); if (!line || /^(%%|sequenceDiagram|autonumber|activate|deactivate|end$)/.test(line)) continue;
    let m = /^(?:participant|actor)\s+(\S+)(?:\s+as\s+(.+))?$/.exec(line); if (m) { add(m[1], m[2]); continue; }
    m = /^Note\s+(?:over|left of|right of)\s+([^:]+):\s*(.+)$/i.exec(line); if (m) { steps.push('Note on ' + clean(m[1]) + ': ' + clean(m[2]) + '.'); continue; }
    m = /^(loop|alt|opt|par|else|critical|break)\b\s*(.*)$/.exec(line); if (m) { steps.push((m[1] === 'else' ? 'Otherwise' : m[1][0].toUpperCase() + m[1].slice(1)) + (m[2] ? ': ' + clean(m[2]) : '') + '.'); continue; }
    m = /^(\S+?)\s*(-->>|->>|-->|->|--x|-x|--\)|-\))\s*[+-]?(\S+?)\s*:\s*(.*)$/.exec(line);
    if (m) { add(m[1]); add(m[3]); steps.push(m[1] + ' ' + (m[2].startsWith('--') ? 'replies to' : 'sends to') + ' ' + m[3] + ': ' + clean(m[4]) + '.'); }
  }
  const N = id => who[id] || id;
  return { summary: 'Sequence diagram between ' + names.map(N).join(', ') + ' with ' + steps.length + ' step' + (steps.length === 1 ? '' : 's') + '.', steps: steps.map(s => { let o = s; for (const id of names) o = o.replace(new RegExp('^' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b'), N(id)).replace(new RegExp('(sends to|replies to) ' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=:)'), '$1 ' + N(id)); return o; }) };
}

function state(lines) {
  const steps = [], names = new Set();
  for (const raw of lines) {
    const m = /^\s*(\[\*\]|[\w-]+)\s*-->\s*(\[\*\]|[\w-]+)\s*(?::\s*(.*))?$/.exec(raw); if (!m) continue;
    const f = m[1] === '[*]' ? 'Start' : m[1], t = m[2] === '[*]' ? 'End' : m[2]; names.add(f); names.add(t);
    steps.push(f + ' moves to ' + t + (m[3] ? ' when ' + clean(m[3]) : '') + '.');
  }
  return { summary: 'State diagram with ' + names.size + ' states and ' + steps.length + ' transitions.', steps };
}

function classes(lines, er) {
  const steps = [], items = new Set();
  for (const raw of lines) {
    const line = raw.trim();
    let m = er ? /^([\w-]+)\s+([|}o][|o]?--[|o]?[|{o]|[|}o]{1,2}\.\.[|{o]{1,2})\s+([\w-]+)\s*:\s*(.*)$/.exec(line) : /^([\w-]+)\s+(?:"[^"]*"\s+)?([<|*o]?(?:--|\.\.)[>|*o]?)\s+(?:"[^"]*"\s+)?([\w-]+)\s*(?::\s*(.*))?$/.exec(line);
    if (m) { items.add(m[1]); items.add(m[3]); steps.push(m[1] + ' relates to ' + m[3] + (m[4] ? ': ' + clean(m[4]) : '') + '.'); continue; }
    m = /^(?:class|entity)?\s*([\w-]+)\s*\{/.exec(line); if (m && !/^(class|erDiagram)$/.test(m[1])) items.add(m[1]);
  }
  return { summary: (er ? 'Entity-relationship diagram' : 'Class diagram') + ' with ' + items.size + ' ' + (er ? 'entities' : 'classes') + ': ' + [...items].slice(0, 8).join(', ') + '.', steps };
}

function other(kind, lines) {
  const title = (lines.map(l => /^\s*title\s+(.+)$/.exec(l)).find(Boolean) || [])[1];
  const body = lines.map(l => l.trim()).filter(l => l && !/^(%%|title|timeline|journey|gantt|pie|xychart-beta|dateFormat|axisFormat)/.test(l)).map(clean).slice(0, 14);
  const name = { journey: 'User journey', timeline: 'Timeline', gantt: 'Gantt chart', pie: 'Pie chart', 'xychart-beta': 'Chart' }[kind] || 'Diagram';
  return { summary: name + (title ? ': ' + clean(title) : '') + '.', steps: body };
}

export function describeDiagram(code) {
  try {
    const lines = String(code || '').replace(/^\s*---[\s\S]*?---\s*/m, '').split('\n');
    const first = (lines.find(l => l.trim() && !l.trim().startsWith('%%')) || '').trim();
    const kind = first.split(/[\s{]/)[0];
    const rest = lines.slice(lines.findIndex(l => l.trim() === first) + 1);
    let d;
    if (/^(flowchart|graph)$/.test(kind)) d = flowchart(rest);
    else if (kind === 'sequenceDiagram') d = sequence(rest);
    else if (/^stateDiagram/.test(kind)) d = state(rest);
    else if (kind === 'classDiagram') d = classes(rest, false);
    else if (kind === 'erDiagram') d = classes(rest, true);
    else d = other(kind, lines);
    d.steps = d.steps.filter(Boolean).slice(0, 60);
    return d;
  } catch { return { summary: 'Diagram.', steps: [] }; }
}
