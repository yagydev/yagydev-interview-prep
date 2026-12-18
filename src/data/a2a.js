import source from './a2a.md?raw';

export const sections = source.split(/^## /m).slice(1).map((block, i) => {
  const split = block.indexOf('\n');
  // Retain published section anchors and exercise IDs after retiring the roadmap.
  const number = Number(block.match(/^(\d+)\. /)?.[1] ?? i + 2);
  return { number, id: 'a2a-' + number, title: block.slice(0, split).replace(/^\d+\. /, ''), body: block.slice(split).trim() };
});
