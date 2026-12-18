import source from './toolLab.md?raw';

export const parts = source.split(/^# Part \d+ — /m).slice(1).map(part => {
  const [label, ...blocks] = part.split(/^## /m);
  const topics = blocks.map(block => {
    const [heading, ...lines] = block.split('\n');
    const n = parseInt(heading, 10);
    return { n, id: 'ai07-' + n, title: heading.replace(/^\d+\. /, ''), body: lines.join('\n').trim() };
  });
  return { label: label.trim(), topics };
});
export const lessons = parts.flatMap(part => part.topics);
