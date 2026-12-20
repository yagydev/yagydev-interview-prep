import source from './knowledgeIngestion.md?raw';
import stories from './ingestionStories.json';
import { lessonParts } from './lessonParts.js';

export const ingestionPath = '/problem/knowledge-ingestion';
export const ingestionParts = lessonParts(source, stories, 'ing');
export const ingestionTopics = ingestionParts.flatMap((p) => p.topics);
