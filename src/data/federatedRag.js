import source from './federatedRag.md?raw';
import stories from './federatedStories.json';
import { lessonParts } from './lessonParts.js';

export const federatedPath = '/problem/federated-rag';
export const federatedParts = lessonParts(source, stories, 'fr');
export const federatedTopics = federatedParts.flatMap((p) => p.topics);
