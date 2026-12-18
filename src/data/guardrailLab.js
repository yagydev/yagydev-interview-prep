import source from './guardrailLab.md?raw';

export const guardrailTopics = source
  .split(/^## AI10\./m)
  .slice(1)
  .map((block) => {
    const [heading, ...lines] = block.split('\n');
    const [number, title] = heading.split(' — ');
    return { n: Number(number), id: 'ai10-' + number, title, body: lines.join('\n').trim() };
  });
