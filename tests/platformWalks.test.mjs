import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL('../' + name, import.meta.url));
const sections = JSON.parse(read('src/data/platformV3.json'));
const guides = JSON.parse(read('src/data/platformWalks.json'));

test('each platform figure has its original dimensions and a bilingual guide', () => {
  const figures = sections.flatMap((s) =>
    s.blocks.filter((b) => b.figure).map((b) => String(b.figure)),
  );
  assert.deepEqual(figures, Object.keys(guides));
  for (const id of figures) {
    const guide = guides[id];
    const image = read('public/platform-figures/v3/' + id + '.png');
    assert.equal(guide.width, image.readUInt32BE(16));
    assert.equal(guide.height, image.readUInt32BE(20));
    assert.ok(guide.steps.length >= 4);
    for (const step of guide.steps) assert.ok(step.component.trim());
    for (const item of [
      guide.title,
      guide.story,
      ...guide.steps,
      guide.check,
    ]) {
      assert.ok(item.en.trim() && item.hi.trim(), id);
      assert.notEqual(item.en, item.hi);
    }
  }
});

const frames = JSON.parse(read('src/data/platformFrames.json'));
test('each guide step has bilingual narration and highlights within the source image', () => {
  assert.deepEqual(Object.keys(frames), Object.keys(guides));
  for (const [id, guide] of Object.entries(guides)) {
    const steps = new Set();
    for (const {
      step,
      box: [x, y, w, h],
      en,
      hi,
    } of frames[id]) {
      assert.ok(guide.steps[step - 1], id);
      steps.add(step);
      assert.ok(
        x >= 0 &&
          y >= 0 &&
          w > 0 &&
          h > 0 &&
          x + w <= guide.width &&
          y + h <= guide.height,
        id,
      );
      assert.ok(en.trim() && hi.trim() && en !== hi, id);
    }
    assert.equal(steps.size, guide.steps.length, id);
  }
});
