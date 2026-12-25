import md from './platformStory.md?raw';
import { slug } from '../dataCore.js';
// The platform story is one markdown file; each "## " heading becomes a section.
export const storyParts = md.split(/^## /m).slice(1).map((chunk) => {
  const [title, ...rest] = chunk.split('\n');
  const label = title.replace(/^Chapter \d+ · /, '').replace(/ \(.*$/, '');
  return { id: 'story-' + slug(title), title, label, body: rest.join('\n').trim() };
});
export const storyPath = '/problem/story';
