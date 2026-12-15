import { Link } from 'react-router-dom';
import { book, story, patterns, glossary, parts, ibModules, IMG } from '../data.js';

export default function Home() {
  const chapters = book.filter(c => c.num);
  const qCount = ibModules.reduce((n, m) => n + m.sections.reduce((k, sec) => k + sec.rows.filter(r => !/^Not available/.test(r[1] || '')).length, 0), 0);
  const pick = ['8', '2', '32', '14', '22', '39'].map(n => chapters.find(c => c.num === n)).filter(Boolean);
  return (
    <>
      <section className="hero"><div className="in">
        <div>
          <h1>Crack AI Architect and Solution Architect interviews</h1>
          <p>One place for everything: {qCount} real interview questions answered at solution architect level in English and Hinglish, a 42-chapter book with its 42 cheat sheet posters, 47 system design patterns with diagrams and stories, one connected story to remember it all, and a plain-English glossary.</p>
          <div className="cta"><Link to="/masterclass/interview">Interview question bank · {qCount} questions</Link><Link to="/ai-architect" className="alt">AI Architect · 17 interactive lessons</Link><Link to="/paths" className="alt">Choose a learning path</Link><Link to="/book" className="alt">Read the book</Link><Link to="/trail" className="alt">Start the story trail</Link></div>
        </div>
        <img src={IMG + 'overview.webp'} alt="Where the patterns sit in a typical system: users, CDN, load balancer, gateway, services, cache, database, queue and workers" />
      </div></section>
      <div className="wrap">
        <div className="stats">
          <div><b>{qCount}</b><span>interview questions with answers</span></div>
          <div><b>{chapters.length}</b><span>book chapters</span></div>
          <div><b>{patterns.length}</b><span>design patterns with diagrams</span></div>
          <div><b>{story.filter(c => c.num).length}</b><span>story chapters</span></div>
          <div><b>{glossary.length}</b><span>terms explained</span></div>
        </div>
        <h2 className="sec">Practise</h2>
        <p className="sec-sub">Questions, role plays and a study plan. Start here if an interview is coming up.</p>
        <div className="cards">
          <Link to="/masterclass/interview" className="feat"><b>Interview question bank</b><span>247 real questions in 11 modules, each with a short answer, a solution architect answer, a story and a use case, in English and Hinglish.</span></Link>
          <Link to="/kit"><b>Interview kit</b><span>The FDE loop, banking and retail role plays, your project stories, hands-on builds, the LLM and Transformer question banks, and a question bank from real interview reports.</span></Link>
          <Link to="/sprint"><b>15-day plan</b><span>A day-by-day study plan that takes you from the basics to mock interviews.</span></Link>
          <Link to="/project"><b>My project</b><span>Your project stories and architecture, ready to tell in an interview.</span></Link>
        </div>
        <h2 className="sec">Learn</h2>
        <p className="sec-sub">Courses, the book, posters and learning paths.</p>
        <div className="cards">
          <Link to="/masterclass"><b>MCP Masterclass</b><span>Open MCP Foundations, Lifecycle and Capability Negotiation, or System Design — Distributed Transactions.</span></Link>
          <Link to="/ai-architect"><b>AI Architect course</b><span>17 interactive lessons with diagrams, stories and interview-ready answers.</span></Link>
          <Link to="/masterclass/frontend"><b>Frontend and AI masterclass</b><span>24 topics from JavaScript internals to agentic AI frontends and system design cases, in English and Hinglish, with diagrams.</span></Link>
          <Link to="/book"><b>The Complete Poster Book</b><span>Every topic in depth: concepts, real examples, the architect's view, traps and interview answers.</span></Link>
          <Link to="/posters"><b>The posters</b><span>All 42 one-page cheat sheet posters, from AWS vs Azure to agent frameworks in production.</span></Link>
          <Link to="/paths"><b>Learning paths</b><span>Recommended routes from a canonical concept page through to practice.</span></Link>
        </div>
        <h2 className="sec">System design</h2>
        <p className="sec-sub">Patterns, one connected story, and the words explained.</p>
        <div className="cards">
          <Link to="/patterns"><b>System design patterns</b><span>47 patterns in 9 parts, each with what it is, simple words, an analogy, a story and a flowchart.</span></Link>
          <Link to="/trail"><b>Story trail</b><span>All 47 patterns as one connected journey: each fix causes the next problem.</span></Link>
          <Link to="/story"><b>The KisaanMela story</b><span>Every interview topic told as one product growing from one server to a national AI platform.</span></Link>
          <Link to="/glossary"><b>Glossary</b><span>Every technical term in plain words, linked to where it is used.</span></Link>
        </div>
        <h2 className="sec">Most asked chapters</h2>
        <div className="cards">{pick.map(c => <Link key={c.id} to={'/book/' + c.id}><b>{c.num} · {c.title}</b><span>{c.summary}</span></Link>)}</div>
        <h2 className="sec">Pattern families</h2>
        <div className="cards">{parts.map((g, i) => <Link key={g.name} to={'/patterns/part/' + (i + 1)}><b>Part {i + 1} · {g.name}</b><span>{g.pats.map(p => p.name).join(' · ')}</span></Link>)}</div>
      </div>
    </>
  );
}
