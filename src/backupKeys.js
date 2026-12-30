// Which browser storage keys belong in a progress backup. This is an allow-list: anything not matched stays out,
// so sign-in secrets and Ask AI chats never reach a file that someone may share.
const LEARNING_KEYS = [
  /^(progress-v1|home-path-v1|sprint-v1|roadmap-done|story-read|hot-mastered|jargon-known-v1|llm140-known)$/,
  /^ud-(saved|srs|date|days)-v1$/,                     // notes, review cards, interview date, streak
  /^ud-(theme|fs)$/,                                   // display choices
  /^(mc|labs|mcp-track|ans)-lang$/,                    // language choice, current and older names
  /^ib-(done|last)-v1$/, /^labs-(seen|last)-v1$/,
  /^learned-(chapters|kit)$/, /^kit-known$/,
  /^architect-v1-[a-z]+$/,
  /^[a-z0-9]+(-[a-z0-9]+)*-lab-v1$/, /^python-lab-[\w-]+$/, /^[\w-]+-assignment-\d+$/,
];
// Known keys that are left out on purpose. tests/backupKeys.test.mjs fails on a key that is in neither list.
export const LEFT_OUT = [
  /^rag-assistant-/, /^ask-/,                          // Ask AI access code, workspace key, chats and settings
  /^(problem|labs|pat|kit|book|ib)-side/, /^labs-whole-page$/, // which menus are open
];
export const inBackup = key => !LEFT_OUT.some(r => r.test(key)) && LEARNING_KEYS.some(r => r.test(key));
