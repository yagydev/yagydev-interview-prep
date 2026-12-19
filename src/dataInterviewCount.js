// Question count for the Home page. Reads only the small question files (not the Hinglish or extra-answer data).
const raw = import.meta.glob('./data/interview-bank/*.json', { eager: true, import: 'default' });
export const qCount = Object.values(raw).flat().reduce((n, m) => n + m.sections.reduce((k, sec) => k + sec.rows.filter(r => !/^Not available/.test(r[1] || '')).length, 0), 0);
export const mCount = Object.values(raw).flat().length;
