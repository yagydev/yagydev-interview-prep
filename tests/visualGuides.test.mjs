import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { slug } from '../src/slug.js';

for (const [id,count] of [['visual-1-inference',5],['visual-2-frameworks',12],['visual-3-caching',4]]) {
  test(id + ' has a menu entry and distinct searchable workflow headings', () => {
    const md = readFileSync('src/data/kit/'+id+'.md','utf8');
    assert.ok(readFileSync('src/TopNav.jsx','utf8').includes("['/kit/"+id+"'"));
    assert.match(md,/^group: Visual guides$/m);
    const headings = [...md.matchAll(/^### (.+)$/gm)].map(m=>slug(m[1]));
    assert.equal(new Set(headings).size,count+1);
    assert.equal(headings.at(-1),'interview-drill');
    assert.equal([...md.matchAll(/^### (?!Interview drill$)(.+)\n\n\*\*(.+?)\*\*$/gm)].length,count);
  });
}
