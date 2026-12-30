// Turns a registry reference into { type, title, href }. Titles come from the content's own source, so nothing is copied.
import { roadmapPath, weeks } from './roadmap.js';
import { rolePaths } from './rolePaths.js';

const findModule = (id) => {
  for (const w of weeks) { const m = w.modules.find((x) => x.id === id); if (m) return { m, w }; }
  return null;
};
const findLesson = (id, role) => (role ? rolePaths[role]?.lessons.find((l) => l.id === id) : rolePaths.architect.lessons.find((l) => l.id === id) || rolePaths.engineer.lessons.find((l) => l.id === id));

// bankById: interview modules keyed by id. Returns null when the reference does not exist.
export function resolve(resource, bankById) {
  const { type } = resource;
  if (type === 'module') {
    // the week that holds the module, which is not always the number in its id
    const found = findModule(resource.id);
    return found && { type, title: found.m.topic + ' (week ' + found.w.n + ')', href: roadmapPath + '/' + found.w.n + '#' + found.m.id };
  }
  if (type === 'lesson') {
    const l = findLesson(resource.id, resource.role);
    return l ? { type, title: l.title, href: l.source } : null;
  }
  if (type === 'interview') {
    const row = bankById[resource.module]?.sections[resource.s]?.rows[resource.j];
    return row ? { type, title: row[0], href: '/masterclass/interview/' + resource.module + '#q-' + resource.s + '-' + resource.j } : null;
  }
  return { type, title: resource.label, href: resource.href };
}
