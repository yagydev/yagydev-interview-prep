import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../.claude/agents/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort();
const TOOLS = new Set(['Read', 'Write', 'Edit', 'Grep', 'Glob', 'Bash', 'WebSearch', 'WebFetch']);
const front = (t) => Object.fromEntries((t.match(/^---\n([\s\S]*?)\n---/) || [, ''])[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));

test('the team has the five agents', () => {
  assert.deepEqual(files, ['code-standards-reviewer.md', 'content-architect.md', 'content-researcher.md', 'idea-presenter.md', 'ux-reviewer.md']);
});
test('each agent has a name that matches its file, a description and known tools', () => {
  for (const f of files) {
    const t = readFileSync(new URL(f, dir), 'utf8');
    const m = front(t);
    assert.equal(m.name, f.replace(/\.md$/, ''), f);
    assert.ok(m.description && m.description.length > 40, f + ' description');
    for (const tool of m.tools.split(',').map((x) => x.trim())) assert.ok(TOOLS.has(tool) || /^mcp__Claude_Browser__[a-z_]+$/.test(tool), f + ' unknown tool ' + tool);
    assert.ok(t.includes('CLAUDE.md'), f + ' should point at the shared rules');
  }
});
test('reviewers cannot edit files', () => {
  for (const f of ['ux-reviewer.md', 'code-standards-reviewer.md', 'content-researcher.md', 'content-architect.md']) {
    const m = front(readFileSync(new URL(f, dir), 'utf8'));
    assert.ok(!/\b(Write|Edit)\b/.test(m.tools), f + ' must be read-only');
  }
});
test('the coordinator command and shared rules exist and never allow pushing', () => {
  const cmd = readFileSync(new URL('../.claude/commands/content-team.md', import.meta.url), 'utf8');
  assert.match(cmd, /Never push, merge or open a PR/);
  assert.match(readFileSync(new URL('../CLAUDE.md', import.meta.url), 'utf8'), /Never push, merge/);
});
