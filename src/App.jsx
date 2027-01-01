import { BreadcrumbTarget } from './Breadcrumb.jsx';
import { LanguageProvider } from './useLang.js';
import { Navigate } from 'react-router-dom';
import { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { TopBar, SiteFooter } from './TopNav.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import NotFound from './NotFound.jsx';
import CommandPalette from './CommandPalette.jsx';
import PageSave from './PageSave.jsx';
import ProgressTracker from './ProgressTracker.jsx';
import RouteA11y from './RouteA11y.jsx';

// overlays pull in the whole book/deep-dive data, so they load after first paint
const FrameworksPanel = lazy(() => import('./FrameworksPanel.jsx'));
const EdgeTab = lazy(() => import('./FrameworksPanel.jsx').then((m) => ({ default: m.EdgeTab })));
const HotDialog = lazy(() => import('./HotTopics.jsx').then((m) => ({ default: m.HotDialog })));
const Simulator = lazy(() => import('./simulator/Simulator.tsx'));
const LabsLayout = lazy(() => import('./pages/LabsLayout.jsx'));
const BedrockLab = lazy(() => import('./pages/BedrockLab.jsx'));
const PrincipalGuide = lazy(() => import('./pages/PrincipalGuide.jsx'));
const Saved = lazy(() => import('./pages/Saved.jsx'));
const Weak = lazy(() => import('./pages/Weak.jsx'));
const Review = lazy(() => import('./pages/Review.jsx'));
const LabsIndex = lazy(() => import('./pages/LabsIndex.jsx'));
const KnowledgeIngestion = lazy(() => import('./pages/KnowledgeIngestion.jsx'));
const FederatedRag = lazy(() => import('./pages/FederatedRag.jsx'));
const GatewayRouting = lazy(() => import('./pages/GatewayRouting.jsx'));
const CellExecution = lazy(() => import('./pages/CellExecution.jsx'));
const Problem = lazy(() => import('./pages/Problem.jsx'));
const PaymentLab = lazy(() => import('./pages/PaymentLab.jsx'));
const ControlPlaneLab = lazy(() => import('./pages/ControlPlaneLab.jsx'));
const PlatformStory = lazy(() => import('./pages/PlatformStory.jsx'));
const ProblemHome = lazy(() => import('./pages/ProblemHome.jsx'));
const ArchitectureRoadmap = lazy(() => import('./pages/ArchitectureRoadmap.jsx'));
const ArchitectureMindset = lazy(() => import('./pages/ArchitectureMindset.jsx'));
const ArchitectureNotes = lazy(() => import('./pages/ArchitectureNotes.jsx'));
const ArchitectureGuides = lazy(() => import('./pages/ArchitectureGuides.jsx'));
const ProblemEvolution = lazy(() => import('./pages/ProblemEvolution.jsx'));
const ApprovalLab = lazy(() => import('./pages/ApprovalLab.jsx'));
const GuardrailLab = lazy(() => import('./pages/GuardrailLab.jsx'));
const ObsLab = lazy(() => import('./pages/ObsLab.jsx'));
const MemoryLab = lazy(() => import('./pages/MemoryLab.jsx'));
const ToolLab = lazy(() => import('./pages/ToolLab.jsx'));
const AgentFlows = lazy(() => import('./pages/AgentFlows.jsx'));
const A2ALab = lazy(() => import('./pages/A2ALab.jsx'));
const Architect = lazy(() => import('./pages/Architect.jsx'));
const Home = lazy(() => import('./pages/Home.jsx'));
const BookIndex = lazy(() => import('./pages/Book.jsx').then((m) => ({ default: m.BookIndex })));
const BookChapter = lazy(() => import('./pages/Book.jsx').then((m) => ({ default: m.BookChapter })));
const StoryIndex = lazy(() => import('./pages/Story.jsx').then((m) => ({ default: m.StoryIndex })));
const StoryChapter = lazy(() => import('./pages/Story.jsx').then((m) => ({ default: m.StoryChapter })));
const PatternsHome = lazy(() => import('./pages/Patterns.jsx').then((m) => ({ default: m.PatternsHome })));
const PatternsPart = lazy(() => import('./pages/Patterns.jsx').then((m) => ({ default: m.PatternsPart })));
const PatternPage = lazy(() => import('./pages/Patterns.jsx').then((m) => ({ default: m.PatternPage })));
const PatternsOO = lazy(() => import('./pages/Patterns.jsx').then((m) => ({ default: m.PatternsOO })));
const PatternsResilience = lazy(() => import('./pages/Patterns.jsx').then((m) => ({ default: m.PatternsResilience })));
const Trail = lazy(() => import('./pages/Patterns.jsx').then((m) => ({ default: m.Trail })));
const AskPage = lazy(() => import('./ask/AskPage.tsx'));
const Glossary = lazy(() => import('./pages/Glossary.jsx'));
const Search = lazy(() => import('./pages/Search.jsx'));
const Posters = lazy(() => import('./pages/Posters.jsx'));
const MyProject = lazy(() => import('./pages/MyProject.jsx'));
const KitIndex = lazy(() => import('./pages/Kit.jsx').then((m) => ({ default: m.KitIndex })));
const KitPage = lazy(() => import('./pages/Kit.jsx').then((m) => ({ default: m.KitPage })));
const InterviewIndex = lazy(() => import('./pages/InterviewBank.jsx').then((m) => ({ default: m.InterviewIndex })));
const InterviewPage = lazy(() => import('./pages/InterviewBank.jsx').then((m) => ({ default: m.InterviewPage })));
const FrontendIndex = lazy(() => import('./pages/FrontendMasterclass.jsx').then((m) => ({ default: m.FrontendIndex })));
const FrontendPage = lazy(() => import('./pages/FrontendMasterclass.jsx').then((m) => ({ default: m.FrontendPage })));
const SprintHome = lazy(() => import('./pages/Sprint.jsx').then((m) => ({ default: m.SprintHome })));
const SprintDay = lazy(() => import('./pages/Sprint.jsx').then((m) => ({ default: m.SprintDay })));
const InferenceLab = lazy(() => import('./pages/InferenceLab.jsx'));
const GatewayLab = lazy(() => import('./pages/GatewayLab.jsx'));
const McpLab = lazy(() => import('./pages/McpLab.jsx'));
const RagLab = lazy(() => import('./pages/RagLab.jsx'));
const HallLab = lazy(() => import('./pages/HallLab.jsx'));
const TxnLab = lazy(() => import('./pages/TxnLab.jsx'));
const McpPlatformLab = lazy(() => import('./pages/McpPlatformLab.jsx'));
const PythonLab = lazy(() => import('./pages/PythonLab.jsx'));
const FrontendLab = lazy(() => import('./pages/FrontendLab.jsx'));
const AgentLab = lazy(() => import('./pages/AgentLab.jsx'));
const LearningPathsPage = lazy(() => import('./pages/LearningPaths.jsx').then((m) => ({ default: m.LearningPathsPage })));
const Competencies = lazy(() => import('./pages/Competencies.jsx'));
const RoleMap = lazy(() => import('./pages/RoleMap.jsx'));

function PageFallback() {
  return <div className="wrap" role="status" aria-live="polite"><p className="il-mute">Loading…</p></div>;
}

function Overlays() {
  const { search } = useLocation();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    if (search) { setReady(true); return; }
    const idle = window.requestIdleCallback;
    const h = idle ? idle(() => setReady(true), { timeout: 2500 }) : setTimeout(() => setReady(true), 1500);
    return () => (idle ? cancelIdleCallback(h) : clearTimeout(h));
  }, [search, ready]);
  if (!ready) return null;
  return <Suspense fallback={null}><FrameworksPanel /><EdgeTab /><HotDialog /></Suspense>;
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // lazy pages mount later: keep looking for the anchor for up to ~5 s
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0, timer = 0;
      const go = () => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView();
        else if (tries++ < 50) timer = setTimeout(go, 100);
      };
      requestAnimationFrame(() => requestAnimationFrame(go));
      return () => clearTimeout(timer);
    } else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function RoutedBoundary({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

export default function App() {
  const [trail, setTrail] = useState(null);
  return (
    <LanguageProvider>
      <a className="skip-link" href="#main">Skip to main content</a>
      <ScrollManager />
      <TopBar trailRef={setTrail} />
      <BreadcrumbTarget.Provider value={trail}>
      <RouteA11y />
      <ProgressTracker />
      <PageSave />
      <CommandPalette />
      <div data-route-root>
      <StudyRoutes />
      </div>
      </BreadcrumbTarget.Provider>
      <Overlays />
      <SiteFooter />
    </LanguageProvider>
  );
}


function ReturnToLesson({ onReturn }) {
  useEffect(onReturn, [onReturn]);
  return null;
}

// The lesson reader uses the same lazy pages with its own in-memory history.
export function StudyRoutes({ onReturn }) {
  return (
      <RoutedBoundary>
      <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/problem/knowledge-ingestion" element={<KnowledgeIngestion />} />
        <Route path="/problem/federated-rag" element={<FederatedRag />} />
        <Route path="/problem/gateway-routing" element={<GatewayRouting />} />
        <Route path="/problem/cell-execution" element={<CellExecution />} />
        <Route path="/problem/story" element={<PlatformStory />} />
        <Route path="/problem/evolution" element={<ProblemEvolution />} />
        <Route path="/problem/mindset" element={<ArchitectureMindset />} />
        <Route path="/problem/roadmap" element={<ArchitectureRoadmap />} />
        <Route path="/problem/roadmap/:n" element={<ArchitectureRoadmap />} />
        <Route path="/problem/guides" element={<ArchitectureGuides />} />
        <Route path="/problem/guides/:id" element={<ArchitectureGuides />} />
        <Route path="/problem/notes" element={<ArchitectureNotes />} />
        <Route path="/problem/notes/:id" element={<ArchitectureNotes />} />
        <Route path="/problem/control-plane" element={<ControlPlaneLab />} />
        <Route path="/lab/control-plane" element={<Navigate to="/problem/control-plane" replace />} />
        <Route path="/agent-flows" element={<AgentFlows />} />
        <Route path="/problem" element={<ProblemHome />} />
        <Route path="/problem/overview" element={<Problem overview />} />
        <Route path="/problem/:chapter" element={<Problem />} />
        <Route path="/ai-architect/:lesson?" element={<Architect />} />
        <Route path="/" element={onReturn ? <ReturnToLesson onReturn={onReturn}/> : <Home />} />
        <Route path="/ask" element={<AskPage />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/review" element={<Review />} />
        <Route path="/weak" element={<Weak />} />
        <Route path="/simulator" element={<Simulator />} />
        <Route path="/simulator/llm-inference" element={<Simulator />} />
        <Route path="/lab" element={<LabsIndex />} />
        <Route element={<LabsLayout />}>
          <Route path="/lab/inference" element={<InferenceLab />} />
          <Route path="/lab/gateway" element={<GatewayLab />} />
          <Route path="/lab/bedrock" element={<BedrockLab />} />
          <Route path="/lab/rag" element={<RagLab />} />
          <Route path="/lab/hallucination" element={<HallLab />} />
          <Route path="/lab/mcp" element={<McpLab />} />
          <Route path="/lab/payments" element={<PaymentLab />} />
          <Route path="/lab/transactions" element={<TxnLab />} />
          <Route path="/lab/mcp-platform" element={<McpPlatformLab />} />
          <Route path="/lab/python" element={<PythonLab />} />
          <Route path="/lab/frontend" element={<FrontendLab />} />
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
        <Route path="/paths/rag" element={<Competencies />} />
        <Route path="/paths/role-map" element={<RoleMap />} />
        <Route path="/project" element={<MyProject />} />
        <Route path="/project/:tab" element={<MyProject />} />
        <Route path="/book" element={<BookIndex />} />
        <Route path="/book/:id" element={<BookChapter />} />
        <Route path="/posters" element={<Posters />} />
        <Route path="/masterclass/interview" element={<InterviewIndex />} />
        <Route path="/masterclass/interview/principal-guide" element={<PrincipalGuide />} />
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
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      </RoutedBoundary>
  );
}
