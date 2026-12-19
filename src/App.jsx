import Problem from './pages/Problem.jsx';
import { BreadcrumbTarget } from './Breadcrumb.jsx';
import { LanguageProvider } from './useLang.js';
import PaymentLab from './pages/PaymentLab.jsx';
import ControlPlaneLab from './pages/ControlPlaneLab.jsx';
import ApprovalLab from './pages/ApprovalLab.jsx';
import GuardrailLab from './pages/GuardrailLab.jsx';
import ObsLab from './pages/ObsLab.jsx';
import MemoryLab from './pages/MemoryLab.jsx';
import ToolLab from './pages/ToolLab.jsx';
import A2ALab from './pages/A2ALab.jsx';
import { Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Architect from './pages/Architect.jsx';
import Home from './pages/Home.jsx';
import { BookIndex, BookChapter } from './pages/Book.jsx';
import { StoryIndex, StoryChapter } from './pages/Story.jsx';
import { PatternsHome, PatternsPart, PatternPage, PatternsOO, PatternsResilience, Trail } from './pages/Patterns.jsx';
import Glossary from './pages/Glossary.jsx';
import Search from './pages/Search.jsx';
import Posters from './pages/Posters.jsx';
import MyProject from './pages/MyProject.jsx';
import { KitIndex, KitPage } from './pages/Kit.jsx';
import { InterviewIndex, InterviewPage } from './pages/InterviewBank.jsx';
import { FrontendIndex, FrontendPage } from './pages/FrontendMasterclass.jsx';
import { SprintHome, SprintDay } from './pages/Sprint.jsx';
import InferenceLab from './pages/InferenceLab.jsx';
import GatewayLab from './pages/GatewayLab.jsx';
import McpLab from './pages/McpLab.jsx';
import RagLab from './pages/RagLab.jsx';
import HallLab from './pages/HallLab.jsx';
import LabsLayout from './pages/LabsLayout.jsx';
import TxnLab from './pages/TxnLab.jsx';
import McpPlatformLab from './pages/McpPlatformLab.jsx';
import PythonLab from './pages/PythonLab.jsx';
import FrontendLab from './pages/FrontendLab.jsx';
import AgentLab from './pages/AgentLab.jsx';
import { LearningPathsPage } from './pages/LearningPaths.jsx';
import FrameworksPanel, { EdgeTab } from './FrameworksPanel.jsx';
import { TopBar, SiteFooter } from './TopNav.jsx';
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

export default function App() {
  const [trail, setTrail] = useState(null);
  return (
    <LanguageProvider>
      <ScrollManager />
      <TopBar trailRef={setTrail} />
      <BreadcrumbTarget.Provider value={trail}>
      <Routes>
        <Route path="/problem/control-plane" element={<ControlPlaneLab />} />
        <Route path="/lab/control-plane" element={<Navigate to="/problem/control-plane" replace />} />
        <Route path="/problem/:chapter?" element={<Problem />} />
        <Route path="/ai-architect/:lesson?" element={<Architect />} />
        <Route path="/" element={<Home />} />
        <Route element={<LabsLayout />}>
          <Route path="/lab/inference" element={<InferenceLab />} />
          <Route path="/lab/gateway" element={<GatewayLab />} />
          <Route path="/lab/rag" element={<RagLab />} />
          <Route path="/lab/hallucination" element={<HallLab />} />
          <Route path="/lab/mcp" element={<McpLab />} />
          <Route path="/lab/payments" element={<PaymentLab />} />
          <Route path="/lab/transactions" element={<TxnLab />} />
          <Route path="/lab/mcp-platform" element={<McpPlatformLab />} />
          <Route path="/lab/python" element={<PythonLab />} />
          <Route path="/lab/frontend" element={<FrontendLab />} />
          <Route path="/lab" element={<Navigate to="/lab/a2a" replace />} />
          <Route path="/lab/approvals" element={<ApprovalLab />} />
          <Route path="/lab/guardrails" element={<GuardrailLab />} />
          <Route path="/lab/observability" element={<ObsLab />} />
          <Route path="/lab/memory" element={<MemoryLab />} />
          <Route path="/lab/tool-selection" element={<ToolLab />} />
          <Route path="/lab/a2a" element={<A2ALab />} />
          <Route path="/lab/multi-agent" element={<AgentLab />} />
        </Route>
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
        <Route path="/design-patterns" element={<Navigate to="/patterns/oo" replace />} />
        <Route path="/patterns" element={<PatternsHome />} />
        <Route path="/patterns/oo" element={<PatternsOO />} />
        <Route path="/patterns/resilience" element={<PatternsResilience />} />
        <Route path="/patterns/part/:k" element={<PatternsPart />} />
        <Route path="/patterns/:n" element={<PatternPage />} />
        <Route path="/trail" element={<Trail />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="/search" element={<Search />} />
        <Route path="*" element={<div className="wrap"><h1 className="page">Page not found</h1><p><Link to="/">Go home</Link></p></div>} />
      </Routes>
      </BreadcrumbTarget.Provider>
      <FrameworksPanel />
      <EdgeTab />
      <HotDialog />
      <SiteFooter />
    </LanguageProvider>
  );
}
