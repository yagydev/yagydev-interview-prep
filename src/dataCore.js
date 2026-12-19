import book from './data/book.json';
import story from './data/story.json';
import parts from './data/patterns.json';
import glossary from './data/glossary.json';
import trail from './data/trail.json';
import usecases from './data/usecases.json';

export { book, story, parts, glossary, trail };
export const IMG = import.meta.env.BASE_URL + 'img/';
export const useCase = id => usecases[id];
export const POSTER = import.meta.env.BASE_URL + 'posters/';
export const posterFile = num => (num ? String(num).padStart(2, '0') + '.webp' : null);
for (const g of parts) for (const p of g.pats) p.img = p.img.replace(/^\/img\//, IMG);
export const patterns = parts.flatMap(p => p.pats);
export const byN = n => patterns[n - 1];
export const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const termId = t => 'g-' + slug(t);

export const bookGroups = [
  { name: 'Start here', ids: book.filter(c => !c.num).map(c => c.id) },
  { name: 'Cloud, RAG and AI foundations', ids: book.filter(c => +c.num >= 1 && +c.num <= 13).map(c => c.id) },
  { name: 'Engineering and architecture', ids: book.filter(c => +c.num >= 14 && +c.num <= 31).map(c => c.id) },
  { name: 'GenAI engineering and agents', ids: book.filter(c => +c.num >= 32).map(c => c.id) },
];
