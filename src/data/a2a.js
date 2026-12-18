import source from './a2a.md?raw';

export const sections = source.split(/^## /m).slice(1).map((block, i) => {
  const split = block.indexOf('\n');
  return { id: 'a2a-' + (i + 1), title: block.slice(0, split).replace(/^\d+\. /, ''), body: block.slice(split).trim() };
});
