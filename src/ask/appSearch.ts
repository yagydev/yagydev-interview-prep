// Finds pages of this app that relate to a natural-language question.
// The site index is large, so it is loaded only when someone actually asks.
export type AppMatch = { title: string; kind: string; href: string; snip: string; passage: string };

const STOP = new Set(("the and for are but not you your with what why how when where who whom which this that these those from into onto about over under " +
  "can could should would will shall may might must does did doing done have has had was were been being its it's their them then than there here " +
  "tell explain describe give show please like some any all one two use used using make made between versus vs difference different " +
  "kya hai hain kaise kyun kab kaun kahan aur ya ko ka ki ke se mein par toh nahi bhi hota hoti hote karo karna").split(/\s+/));

export function terms(question: string): string[] {
  const out: string[] = [];
  for (const raw of question.toLowerCase().split(/[^a-z0-9.+#-]+/)) {
    let w = raw.replace(/^[-.]+|[-.]+$/g, "");
    if (w.length < 3 || STOP.has(w) || /^[\d.,+-]+$/.test(w)) continue;
    if (w.length > 4 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
    if (!out.includes(w)) out.push(w);
  }
  return out.slice(0, 8);
}

type Prepared = { e: { title: string; kind: string; href: string; text: string }; T: string; X: string; N: string };
let prepared: Prepared[] | null = null;

export async function findInApp(question: string, limit = 5): Promise<AppMatch[]> {
  const words = terms(question);
  if (!words.length) return [];
  if (!prepared) {
    const { index } = await import("../dataSearch.js");
    prepared = (index as Prepared["e"][]).map((e) => ({ e, T: e.title.toLowerCase(), X: e.text.toLowerCase(), N: " " + e.title.toLowerCase().replace(/[^a-z0-9]+/g, " ") + " " }));
  }
  // Rare words say more about a page than common ones, so weight each word by how few pages contain it.
  const weight = words.map((w) => {
    let df = 0;
    for (const p of prepared!) if (p.X.includes(w) || p.T.includes(w)) df++;
    return Math.log(1 + prepared!.length / (1 + df));
  });
  const total = weight.reduce((a, b) => a + b, 0);
  // Two neighbouring words of the question, in order, are a strong sign: "three cells", "quota lease".
  const raw = question.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const pairs: string[] = [];
  for (let i = 0; i + 1 < raw.length; i++) if (!(STOP.has(raw[i]) && STOP.has(raw[i + 1]))) pairs.push(" " + raw[i] + " " + raw[i + 1] + " ");
  const scored: { s: number; p: Prepared; w: number }[] = [];
  for (const p of prepared) {
    let have = 0;
    let score = 0;
    words.forEach((w, i) => {
      const inTitle = p.T.includes(w);
      const count = p.X.split(w).length - 1;
      if (!inTitle && !count) return;
      have += weight[i];
      score += weight[i] * ((inTitle ? 7 : 0) + Math.min(count, 4));
    });
    for (const ph of pairs) {
      if (p.N.includes(ph)) score += 12;
      else if (p.X.includes(ph.trim())) score += 2;
    }
    // Most of the weighted question must be present, not just one common word.
    if (have < total * 0.35) continue;
    scored.push({ s: score + have * 4, p, w: have });
  }
  scored.sort((a, b) => b.s - a.s);
  const perPage = new Map<string, number>();
  const out: AppMatch[] = [];
  for (const { p } of scored) {
    const page = p.e.href.split("#")[0];
    const used = perPage.get(page) ?? 0;
    if (used >= 2) continue;
    perPage.set(page, used + 1);
    // Centre the excerpt on the densest cluster of question words.
    let at = 0;
    let best = -1;
    for (const w of words) {
      const i = p.X.indexOf(w);
      if (i < 0) continue;
      const near = words.filter((v) => p.X.slice(Math.max(0, i - 300), i + 700).includes(v)).length;
      if (near > best) {
        best = near;
        at = i;
      }
    }
    const from = Math.max(0, at - 250);
    const passage = p.e.text.slice(from, from + 1400).trim();
    const snip = (at > 60 ? "…" : "") + p.e.text.slice(Math.max(0, at - 60), at + 150).trim() + "…";
    out.push({ title: p.e.title, kind: p.e.kind, href: p.e.href, snip, passage });
    if (out.length >= limit) break;
  }
  return out;
}
