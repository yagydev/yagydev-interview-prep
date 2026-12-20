import source from './cellExecution.md?raw';
import stories from './cellStories.json';
import { lessonParts } from './lessonParts.js';

export const cellPath = '/problem/cell-execution';
export const cellParts = lessonParts(source, stories, 'cell');
export const cellTopics = cellParts.flatMap((p) => p.topics);
