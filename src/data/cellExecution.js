import source from './cellExecution.md?raw';
import stories from './cellStories.json';

export const cellPath = '/problem/cell-execution';
export const cellParts = source
  .trim()
  .split(/^# Part /m)
  .slice(1)
  .map((part) => {
    const [name, ...blocks] = part.split(/^## (?=\d+\. )/m);
    const topics = blocks.map((block) => {
      const [, number, title, body] = block.match(/^(\d+)\. (.+)\n([\s\S]*)$/);
      return {
        n: Number(number),
        id: 'cell-' + number,
        title,
        body: body.trim(),
        story: stories[number - 1],
      };
    });
    return { name: name.trim(), topics };
  });
export const cellTopics = cellParts.flatMap((p) => p.topics);
