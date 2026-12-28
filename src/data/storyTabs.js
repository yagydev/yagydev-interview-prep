import { slug } from '../slug.js';

// A link such as /story/chapter-1#recall-hooks opens the tab that holds that section.
export function tabForHash(hash, md) {
  const h = decodeURIComponent((hash || '').replace(/^#/, ''));
  if (!h) return 'story';
  if (/^the-story/.test(h)) return 'story';
  if (/^(crisis|playbook)/.test(h)) return 'chain';
  if (/^recall-hooks/.test(h)) return 'hooks';
  if (/^say-it/.test(h)) return 'say';
  return ('\n' + md).split(/\n### /).slice(1).some(p => slug(p.slice(0, p.indexOf('\n'))) === h) ? 'arch' : 'story';
}
