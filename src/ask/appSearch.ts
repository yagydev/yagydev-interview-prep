// Finds pages of this app that relate to a natural-language question.
// The site index is large, so it is loaded only when someone actually asks.
export type AppMatch = { title: string; kind: string; href: string; snip: string };

const STOP = new Set(("the and for are but not you your with what why how when where who whom which this that these those from into onto about over under " +
  "can could should would will shall may might must does did doing done have has had was were been being its it's their them then than there here " +
  "tell explain describe give show please like some any all one two use used using make made between versus vs difference different " +
  "kya hai hain kaise kyun kab kaun kahan aur ya ko ka ki ke se mein par toh nahi bhi hota hoti hote karo karna").split(/\s+/));

export function terms(question: string): string[] {
  const out: string[] = [];
  for (const raw of question.toLowerCase().split(/[^a-z0-9.+#-]+/)) {
    let w = raw.replace(/^[-.]+|[-.]+$/g, "");
    if (w.length < 3 || STOP.has(w)) continue;
    if (w.length > 4 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
    if (!out.includes(w)) out.push(w);
  }
  return out.slice(0, 8);
}

type Prepared = { e: { title: string; kind: string; href: string; text: string }; T: string; X: string };
let prepared: Prepared[] | null = null;

export async function findInApp(question: string, limit = 5): Promise<AppMatch[]> {
  const words = terms(question);
  if (!words.length) return [];
  if (!prepared) {
    const { index } = await import("../dataSearch.js");
    prepared = (index as Prepared["e"][]).map((e) => ({ e, T: e.title.toLowerCase(), X: e.text.toLowerCase() }));
  }
  const need = Math.max(1, Math.ceil(words.length * 0.6));
  const scored: { s: number; p: Prepared }[] = [];
  for (const p of prepared) {
    let matched = 0;
    let score = 0;
    for (const w of words) {
      const inTitle = p.T.includes(w);
      const count = p.X.split(w).length - 1;
      if (!inTitle && !count) continue;
      matched++;
      score += (inTitle ? 6 : 0) + Math.min(count, 5);
    }
    if (matched < need) continue;
    scored.push({ s: score + matched * 10, p });
  }
  scored.sort((a, b) => b.s - a.s);
  const perPage = new Map<string, number>();
  const out: AppMatch[] = [];
  for (const { p } of scored) {
    const page = p.e.href.split("#")[0];
    const used = perPage.get(page) ?? 0;
    if (used >= 2) continue;
    perPage.set(page, used + 1);
    const at = Math.max(0, p.X.indexOf(words.find((w) => p.X.includes(w)) ?? ""));
    const snip = (at > 60 ? "…" : "") + p.e.text.slice(Math.max(0, at - 60), at + 150).trim() + "…";
    out.push({ title: p.e.title, kind: p.e.kind, href: p.e.href, snip });
    if (out.length >= limit) break;
  }
  return out;
}
