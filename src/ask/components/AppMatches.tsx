import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { findInApp, type AppMatch } from "../appSearch";
import { useHinglish } from "../../useLang.js";

// "From this app": pages of this site that relate to the question, shown as links.
export default function AppMatches({ query }: { query: string }) {
  const hi = useHinglish();
  const [state, setState] = useState<{ query: string; items: AppMatch[] } | null>(null);

  useEffect(() => {
    let live = true;
    findInApp(query)
      .then((items) => live && setState({ query, items }))
      .catch(() => live && setState({ query, items: [] }));
    return () => {
      live = false;
    };
  }, [query]);

  if (!state || state.query !== query || !state.items.length) return null;
  return (
    <section className="app-matches" aria-label={hi ? "Is app se" : "From this app"}>
      <h2>{hi ? "Is app se" : "From this app"}</h2>
      <ul>
        {state.items.map((m) => (
          <li key={m.href}>
            <Link to={m.href}>
              <small>{m.kind}</small>
              <b>{m.title}</b>
              <span>{m.snip}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// A search box for the locked state, so the app's own pages are useful without an access code.
export function AppSearch() {
  const hi = useHinglish();
  const [text, setText] = useState("");
  const [asked, setAsked] = useState("");
  return (
    <div className="app-search">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAsked(text.trim());
        }}
      >
        <label htmlFor="app-search-q">
          {hi ? "Ya is app ke pages mein khojo" : "Or search this app's own pages"}
        </label>
        <div>
          <input
            id="app-search-q"
            type="search"
            value={text}
            placeholder={hi ? "Jaise: RAG mein permission kaise lagate hain?" : "e.g. How do permissions work in RAG?"}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" disabled={!text.trim()}>
            {hi ? "Khojo" : "Search"}
          </button>
        </div>
      </form>
      {asked && <AppMatches query={asked} />}
    </div>
  );
}
