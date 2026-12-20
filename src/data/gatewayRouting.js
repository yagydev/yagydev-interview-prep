import source from './gatewayRouting.md?raw';
import stories from './gatewayStories.json';
import { lessonParts } from './lessonParts.js';

export const gatewayPath = '/problem/gateway-routing';
export const gatewayParts = lessonParts(source, stories, 'gw');
export const gatewayTopics = gatewayParts.flatMap((p) => p.topics);
