import { NavLink, Navigate, useParams } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { HowItWorks, Orchestration } from './ProjectArch.jsx';
import done from '../data/project/done.md?raw';
import skills from '../data/project/skills.md?raw';
import story from '../data/project/story.md?raw';
import problem from '../data/project/problem.md?raw';

const tabs = [
  ['done', 'Project done', done],
  ['how-it-works', 'SFD Chat Companion: how it works', HowItWorks],
  ['orchestration', 'Orchestration', Orchestration],
  ['skills', 'Tech skills used', skills],
  ['story', 'Project story', story],
  ['problem', 'Problem statement', problem],
];

export default function MyProject() {
  const { tab } = useParams();
  const cur = tabs.find(t => t[0] === tab);
  if (!cur) return <Navigate to="/project/done" replace />;
  const Body = cur[2];
  return (
    <div className="wrap">
      <h1 className="page">{tab === 'how-it-works' ? 'SFD Chat Companion: how it works' : tab === 'orchestration' ? 'SFD Chat Companion: orchestration' : 'My project'}</h1>
      {typeof Body === 'string' && <p className="lead">The procurement chat assistant and the other work behind my current role: what was done, the skills used, the story to tell, and the problem it solves.</p>}
      <nav className="chips" aria-label="My project sections">
        {tabs.map(([id, t]) => <NavLink key={id} to={'/project/' + id}>{t}</NavLink>)}
      </nav>
      {typeof Body === 'string' ? <Markdown md={Body} /> : <Body />}
    </div>
  );
}
