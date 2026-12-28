import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSearch } from '../src/searchCore.js';
import { tabForHash } from '../src/data/storyTabs.js';

const search = makeSearch([
  { kind: 'Book', title: '9 · Prompt injection defences', href: '/a', text: 'Treat retrieved text as untrusted. We maintain an exact list of actions.' },
  { kind: 'Kit', title: 'Cost notes', href: '/b', text: 'We act on the exact numbers. The ai team maintains the plan.' },
  { kind: 'Term', title: 'Human-in-the-loop', href: '/c', text: 'A person approves the risky step before it runs.' },
  { kind: 'Pattern', title: '26. Circuit breaker', href: '/d', text: 'Stop calling a failing service.' },
  { kind: 'Kit', title: 'Distributed notes', href: '/e', text: 'The circuit is open. A breaker of ties. Circuit breaker appears here too.' },
]);

test('short words match whole words only, so "ai act" does not match "maintain" or "exact"', () => {
  assert.equal(search('ai act').filter((h) => h.href === '/a').length, 0);
});
test('a short form finds its long form', () => {
  assert.equal(search('hitl')[0].href, '/c');
});
test('a word at the start of a longer word still matches', () => {
  assert.equal(search('inject')[0].href, '/a');
});
test('an exact pattern name ranks first', () => {
  assert.equal(search('circuit breaker')[0].href, '/d');
});
test('every word must be present', () => {
  assert.equal(search('prompt zebra').length, 0);
});

test('story links open the tab that holds the section', () => {
  const md = '### The story\nx\n### Crisis → fix → cost\n|a|\n### Numbers worth knowing from this chapter\ny\n### Recall hooks\nz\n### Say it\nw';
  assert.equal(tabForHash('', md), 'story');
  assert.equal(tabForHash('#recall-hooks', md), 'hooks');
  assert.equal(tabForHash('#say-it', md), 'say');
  assert.equal(tabForHash('#crisis-fix-cost', md), 'chain');
  assert.equal(tabForHash('#numbers-worth-knowing-from-this-chapter', md), 'arch');
});
