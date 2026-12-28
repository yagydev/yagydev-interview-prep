import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rolePaths, exercises } from '../src/data/rolePaths.js';

const read = file => readFileSync(new URL('../src/'+file, import.meta.url), 'utf8');
const chapters = JSON.parse(read('data/book.json')).filter(c=>c.num);
const labs = [...read('App.jsx').matchAll(/path="(\/lab\/[a-z0-9-]+)" element=\{<(?!Navigate)/g)].map(m=>m[1]);
const legacy = {
  architect: 'scope boundaries identity retrieval actions recovery sizing review',
  engineer: 'baseline data training language vectors evaluation serving production'
};

for (const [role,path] of Object.entries(rolePaths)) {
  test(role+' has an ordered curriculum and retains existing progress IDs', () => {
    const ids = path.lessons.map(l=>l.id);
    assert.equal(new Set(ids).size, ids.length);
    for(const id of legacy[role].split(' ')) assert.ok(ids.includes(id),id);
    assert.deepEqual(path.modules.flatMap(m=>m.lessons),path.lessons);
    assert.deepEqual([...new Set(path.modules.map(m=>m.level))],['Beginner','Intermediate','Advanced']);
    assert.equal(ids.at(-1),'p8');
  });
  test(role+' covers the book, labs, architect cases and sprint', () => {
    const sources = new Set(path.lessons.map(l=>l.source));
    assert.equal(labs.length,18);
    for (const route of labs) assert.ok(sources.has(route), route);
    for (const c of chapters) assert.ok(path.lessons.some(l=>l.chapter===+c.num), c.id);
    for (const [route,count] of [['sprint',15],['ai-architect',17]])
      for(let n=1;n<=count;n++) assert.ok(sources.has('/'+route+'/'+n));
  });
  test(role+' lessons include instruction, practice, checks and feedback', () => {
    for(const l of path.lessons) {
      assert.ok(chapters.some(c=>+c.num===l.chapter && c.md),l.id);
      for(const text of [l.title,l.example,l.question,l.why,l.prompt,l.source])
        assert.ok(typeof text==='string' && text.trim(),l.id);
      if(l.source.startsWith('/book/')) assert.ok(chapters.some(c=>'/book/'+c.id===l.source));
      if(l.options) {
        assert.ok(l.options[l.correct], l.id);
        assert.equal(new Set(l.options).size,l.options.length);
      }
      if(!['baseline','sizing'].includes(l.id)){
        const activity = l.activity || exercises[l.id];
        assert.equal(activity.length,3);
        assert.ok(activity.every(x=>typeof x==='string' && x.trim()),l.id);
      }
    }
  });
}
