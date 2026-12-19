const btRaw = import.meta.glob('./data/book-topics/*.json', { eager: true, import: 'default' });
export const bookTopics = Object.assign({}, ...Object.values(btRaw));
const bxRaw = import.meta.glob('./data/book-extra/*.json', { eager: true, import: 'default' });
export const bookX = Object.assign({}, ...Object.values(bxRaw));
