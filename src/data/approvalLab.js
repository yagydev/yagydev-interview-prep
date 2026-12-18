import source from './approvalLab.md?raw';

export const approvalTopics = source
  .split(/^## AI09\./m)
  .slice(1)
  .map((block) => {
    const [heading, ...lines] = block.split('\n');
    const [number, title] = heading.split(' — ');
    return { n: Number(number), id: 'ai09-' + number, title, body: lines.join('\n').trim() };
  });
