import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reviews, references } from '../src/data/designReviews.js';
import { STORY } from '../src/data/obsLab.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('each pattern has a bilingual decision exercise and a reading link', () => {
  const patterns = JSON.parse(read('../src/data/patterns.json')).flatMap(part => part.pats);
  assert.equal(patterns.length, Object.keys(reviews).length);
  for (const pattern of patterns) {
    const review = reviews[pattern.n];
    for (const lang of ['en', 'hi']) {
      const [question, answer] = review[lang];
      assert.ok(question && answer, pattern.name);
    }
    assert.notDeepEqual(review.en, review.hi);
    assert.equal(new URL(references[review.source][1]).protocol, 'https:');
  }
});

test('each AI11 section has its own bilingual story', () => {
  const sections = read('../src/pages/ObsLab.jsx').split('<Sec id=').slice(1);
  assert.equal(sections.length, Object.keys(STORY).length);
  const scenes = sections.map(section => section.match(/<Story hi=\{hi\} k="([^"]+)"/)?.[1]);
  assert.equal(new Set(scenes).size, sections.length);
  for (const key of scenes) {
    assert.equal(STORY[key].length, 4);
    assert.ok(STORY[key].every(value => value.trim()));
  }
});
