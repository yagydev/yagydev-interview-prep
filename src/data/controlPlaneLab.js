import source from './controlPlaneLab.md?raw';

export const controlPlaneTopics = source
  .trim()
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [, number, title, body] = block.match(/^(\d+)\. (.+)\n([\s\S]*)$/);
    return { n: Number(number), id: 'cp-' + number, title, body: body.trim() };
  });
