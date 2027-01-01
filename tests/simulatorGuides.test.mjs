import { sequences, inferenceSteps } from '../src/simulator/workflows/guideMotion.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readGuide } from '../src/simulator/workflows/guide.ts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TopicDiagram } from '../src/simulator/ui/TopicDiagram.tsx';
import { flows } from '../src/simulator/workflows/diagrams.ts';

test('simulator guides include every Kit workflow and interview drill without metadata', () => {
  for (const [id, count] of [
    ['1-inference', 5],
    ['2-frameworks', 12],
    ['3-caching', 4],
  ]) {
    const { intro, sections } = readGuide(
      readFileSync('src/data/kit/visual-' + id + '.md', 'utf8'),
    );
    assert.ok(intro && !intro.includes('group:'));
    assert.equal(sections.length, count + 1);
    assert.equal(sections.at(-1).heading, 'Interview drill');
    assert.ok(
      sections.every(
        ({ heading, body }) => heading && body.startsWith('**') && body.includes('\n\n'),
      ),
    );
  }
});

test('every visual guide topic has a labeled diagram and a caption', () => {
  for (const id of ['1-inference', '2-frameworks', '3-caching']) {
    const { sections } = readGuide(readFileSync('src/data/kit/visual-' + id + '.md', 'utf8'));
    for (const { heading } of sections.slice(0, -1)) {
      const html = renderToStaticMarkup(createElement(TopicDiagram, { name: heading }));
      assert.ok(html.includes('aria-label="' + heading), heading);
      assert.ok((sequences[heading] ?? inferenceSteps[heading]).length > 1);
      assert.match(html, /<figcaption>.+<\/figcaption>/);
    }
  }
});

test('workflow arrows connect labeled nodes and every node participates', () => {
  for (const [name, { cells, arrows }] of Object.entries(flows)) {
    assert.equal(cells.length, 9, name);
    for (const [a, b] of arrows) assert.ok(a !== b && cells[a] && cells[b], name);
    assert.equal(new Set(arrows.flat()).size, cells.filter(Boolean).length, name);
  }
});

test('each animated transfer follows an existing directed arrow', () => {
  assert.deepEqual(Object.keys(sequences).sort(), Object.keys(flows).sort());
  for (const [name, phases] of Object.entries(sequences)) {
    const edges = flows[name].arrows.map((pair) => pair.join(''));
    for (const [route, text] of phases) {
      assert.ok(text.trim());
      for (const edge of route.split(' ')) assert.ok(edges.includes(edge), name + ' ' + edge);
    }
  }
});
