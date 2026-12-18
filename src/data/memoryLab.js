import source from './memoryLab.md?raw';

export const memoryTopics = source
  .split(/^## AI08\./m)
  .slice(1)
  .map((block) => {
    const [heading, ...lines] = block.split('\n');
    const [number, title] = heading.split(' — ');
    return { n: Number(number), id: 'ai08-' + number, title, body: lines.join('\n').trim() };
  });
