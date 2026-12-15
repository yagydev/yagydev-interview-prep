import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import Architect from './pages/Architect.jsx';
import Home from './pages/Home.jsx';
import { BookIndex, BookChapter } from './pages/Book.jsx';
import { StoryIndex, StoryChapter } from './pages/Story.jsx';
import { PatternsHome, PatternsPart, PatternPage, Trail } from './pages/Patterns.jsx';
import Glossary from './pages/Glossary.jsx';
import Search from './pages/Search.jsx';
import Posters from './pages/Posters.jsx';
import MyProject from './pages/MyProject.jsx';
import { KitIndex, KitPage } from './pages/Kit.jsx';
import { InterviewIndex, InterviewPage } from './pages/InterviewBank.jsx';
import { FrontendIndex, FrontendPage } from './pages/FrontendMasterclass.jsx';
import { SprintHome, SprintDay } from './pages/Sprint.jsx';
import { LearningPathsPage } from './pages/LearningPaths.jsx';
import FrameworksPanel, { PanelButton, EdgeTab } from './FrameworksPanel.jsx';
import { HotDialog } from './HotTopics.jsx';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const go = () => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
      requestAnimationFrame(() => requestAnimationFrame(go));
    } else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function TopBar() {
  const nav = useNavigate(); const loc = useLocation();
  const [q, setQ] = useState(new URLSearchParams(loc.search).get('q') || '');
  useEffect(() => { if (!loc.pathname.startsWith('/search')) setQ(''); }, [loc.pathname]);
  const links = [['/masterclass', 'Masterclass'], ['/masterclass/interview', 'Interview bank'], ['/ai-architect', 'AI Architect'], ['/paths', 'Learning paths'], ['/sprint', '15-day plan'], ['/project', 'My project'], ['/book', 'Book'], ['/posters', 'Posters'], ['/kit', 'Interview kit'], ['/patterns', 'Patterns'], ['/trail', 'Story trail'], ['/story', 'KisaanMela story'], ['/glossary', 'Glossary']];
  return (
    <header className="top"><div className="in">
      <Link to="/" className="brand"><i />Interview Prep</Link>
      <nav className="nav" aria-label="Main">{links.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => (to === '/masterclass' ? isActive && !loc.pathname.startsWith('/masterclass/interview') : isActive) ? 'active' : ''}>{t}</NavLink>)}</nav>
      <form role="search" onSubmit={e => { e.preventDefault(); if (q.trim()) nav('/search?q=' + encodeURIComponent(q.trim())); }}>
        <input className="search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search everything" aria-label="Search everything" />
      </form>
      <PanelButton />
    </div></header>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <TopBar />
      <Routes>
        <Route path="/ai-architect/:lesson?" element={<Architect />} />
        <Route path="/" element={<Home />} />
        <Route path="/sprint" element={<SprintHome />} />
        <Route path="/sprint/:n" element={<SprintDay />} />
        <Route path="/paths" element={<LearningPathsPage />} />
        <Route path="/project" element={<MyProject />} />
        <Route path="/project/:tab" element={<MyProject />} />
        <Route path="/book" element={<BookIndex />} />
        <Route path="/book/:id" element={<BookChapter />} />
        <Route path="/posters" element={<Posters />} />
        <Route path="/masterclass/interview" element={<InterviewIndex />} />
        <Route path="/masterclass/interview/:id" element={<InterviewPage />} />
        <Route path="/masterclass/frontend" element={<FrontendIndex />} />
        <Route path="/masterclass/frontend/:id" element={<FrontendPage />} />
        <Route path="/masterclass" element={<KitPage masterclass />} />
        <Route path="/masterclass/:id" element={<KitPage masterclass />} />
        <Route path="/kit" element={<KitIndex />} />
        <Route path="/kit/:id" element={<KitPage />} />
        <Route path="/story" element={<StoryIndex />} />
        <Route path="/story/:id" element={<StoryChapter />} />
        <Route path="/patterns" element={<PatternsHome />} />
        <Route path="/patterns/part/:k" element={<PatternsPart />} />
        <Route path="/patterns/:n" element={<PatternPage />} />
        <Route path="/trail" element={<Trail />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="/search" element={<Search />} />
        <Route path="*" element={<div className="wrap"><h1 className="page">Page not found</h1><p><Link to="/">Go home</Link></p></div>} />
      </Routes>
      <FrameworksPanel />
      <EdgeTab />
      <HotDialog />
      <footer>Interview Prep · AI Architect, Solution Architect, FDE · yagydev.com</footer>
    </>
  );
}
