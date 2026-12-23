import { Link } from 'react-router-dom';
import { book, patterns, glossary, parts, IMG } from '../dataCore.js';
import { LABS } from '../TopNav.jsx';
import ProgressPanel from '../ProgressPanel.jsx';
import { qCount } from '../dataInterviewCount.js';

export default function Home() {
  const chapters = book.filter(c => c.num);
  const pick = ['8', '2', '32', '14', '22', '39'].map(n => chapters.find(c => c.num === n)).filter(Boolean);
  return (
    <>
      <section className="hero"><div className="in">
        <div>
          <h1>Practise AI architect interviews on real design problems</h1>
          <p className="scenario">Meera sends ₹50,000. The ledger commits, then her phone times out. How do you avoid charging her twice?</p>
          <p>Run the failure, make the decision, then say the answer out loud.</p>
          <div className="cta"><Link to="/lab/payments">Try this lab</Link><Link to="/lab" className="alt">All {LABS.length} labs</Link></div>
        </div>
        <img src={IMG + 'overview.webp'} alt="Where the patterns sit in a typical system: users, CDN, load balancer, gateway, services, cache, database, queue and workers" />
      </div></section>
      <div className="wrap">
        <h2 className="sec">How soon is your interview?</h2>
        <div className="cards">
          <Link to="/masterclass/interview" className="feat"><b>This week</b><span>Mock rounds and {qCount} answered questions.</span></Link>
          <Link to="/sprint" className="feat"><b>In two weeks</b><span>The 15-day plan, one theme a day.</span></Link>
          <Link to="/ai-architect" className="feat"><b>Learning at my pace</b><span>The AI Architect course, then the book.</span></Link>
        </div>
        <h2 className="sec">Flagship designs</h2>
        <div className="cards">
          <Link to="/lab/payments"><b>Resilient payments</b><span>Idempotency, outbox, recovery and capacity.</span></Link>
          <Link to="/lab/rag"><b>Enterprise RAG</b><span>Ingestion, hybrid search, permissions and evaluation.</span></Link>
          <Link to="/problem/control-plane"><b>AI control plane</b><span>Registries, policy, quota leases and failure modes.</span></Link>
        </div>
        <div className="stats">
          <div><b>{qCount}</b><span>interview questions with answers</span></div>
          <div><b>{LABS.length}</b><span>interactive labs</span></div>
          <div><b>{chapters.length}</b><span>book chapters</span></div>
          <div><b>{patterns.length}</b><span>system design patterns</span></div>
          <div><b>{glossary.length}</b><span>terms explained</span></div>
        </div>
        <ProgressPanel />
        <h2 className="sec">Learn</h2>
        <p className="sec-sub">What you need to know.</p>
        <div className="cards">
          <Link to="/ai-architect"><b>AI Architect course</b><span>17 interactive lessons with diagrams, stories and interview-ready answers.</span></Link>
          <Link to="/book"><b>The Complete Poster Book</b><span>Every topic in depth: concepts, real examples, the architect's view, traps and interview answers.</span></Link>
          <Link to="/posters"><b>The posters</b><span>All 42 one-page cheat sheet posters.</span></Link>
          <Link to="/masterclass/frontend"><b>Frontend and AI masterclass</b><span>24 topics from JavaScript internals to agentic AI frontends.</span></Link>
          <Link to="/masterclass"><b>MCP Masterclass</b><span>MCP foundations, lifecycle and distributed transactions.</span></Link>
          <Link to="/paths"><b>Learning paths</b><span>Routes from a concept page through to practice.</span></Link>
          <Link to="/glossary"><b>Glossary</b><span>Every technical term in plain words.</span></Link>
        </div>
        <h2 className="sec">Design</h2>
        <p className="sec-sub">Design it, then defend it.</p>
        <div className="cards">
          <Link to="/lab"><b>Interactive labs</b><span>{LABS.length} design problems with simulators and failure cases.</span></Link>
          <Link to="/problem"><b>Enterprise AI platform</b><span>A banking copilot architecture, with decision records.</span></Link>
          <Link to="/patterns"><b>System design patterns</b><span>47 patterns in 9 parts, plus object-oriented and resilience patterns.</span></Link>
          <Link to="/trail"><b>Story trail</b><span>All 47 patterns as one connected journey.</span></Link>
          <Link to="/story"><b>The KisaanMela story</b><span>One product growing from one server to a national AI platform.</span></Link>
        </div>
        <h2 className="sec">Practise</h2>
        <p className="sec-sub">Answer under pressure.</p>
        <div className="cards">
          <Link to="/masterclass/interview"><b>Interview question bank</b><span>{qCount} questions in 11 modules.</span></Link>
          <Link to="/kit"><b>Interview kit</b><span>The FDE loop, role plays, hands-on builds and question banks.</span></Link>
          <Link to="/project"><b>My project</b><span>Project stories and architecture, ready to tell.</span></Link>
        </div>
        <h2 className="sec">Most asked chapters</h2>
        <div className="cards">{pick.map(c => <Link key={c.id} to={'/book/' + c.id}><b>{c.num} · {c.title}</b><span>{c.summary}</span></Link>)}</div>
        <h2 className="sec">Pattern families</h2>
        <div className="cards">{parts.map((g, i) => <Link key={g.name} to={'/patterns/part/' + (i + 1)}><b>Part {i + 1} · {g.name}</b><span>{g.pats.map(p => p.name).join(' · ')}</span></Link>)}</div>
      </div>
    </>
  );
}
