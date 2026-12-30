// Read-only: what this browser has recorded about a resource. A label is not proof that the reader can do anything.
import { leafOf, readVisits } from './progress.js';
import { readSeen } from './labProgress.js';
import { readDone } from './interviewStore.js';

// The home course and the roadmap page keep these keys themselves and export no reader.
const stored = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const list = (v) => (Array.isArray(v) ? v : []);

// Reads every store once and returns (resource, link) => label or null. `link` is what resolve() returned.
export function evidenceReader() {
  const home = stored('home-path-v1');
  const completed = (id, role) => (role ? [role] : ['architect', 'engineer']).some((r) => list(home?.[r]?.done).includes(id));
  const modules = new Set(list(stored('roadmap-done')));
  const visits = readVisits();
  const sections = readSeen();
  const questions = readDone();
  const visited = (href) => { const path = href.split('#')[0]; return leafOf(path) && visits?.[path] ? 'visited' : null; };
  return (resource, link) => {
    switch (resource.type) {
      case 'lesson': return completed(resource.id, resource.role) ? 'lesson completed' : visited(link.href);
      case 'module': return modules.has(resource.id) ? 'module ticked' : null;
      case 'lab': { const [path, id] = link.href.split('#'); return list(sections?.[path]).includes(id) ? 'section viewed' : null; }
      case 'interview': return list(questions?.[resource.module]).includes(resource.s + ':' + resource.j) ? 'question studied' : null;
      case 'read': return visited(link.href);
      default: return null;
    }
  };
}
