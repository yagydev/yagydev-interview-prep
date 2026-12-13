import { NavLink, Navigate, useParams } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import done from '../data/project/done.md?raw';
import skills from '../data/project/skills.md?raw';
import story from '../data/project/story.md?raw';
import problem from '../data/project/problem.md?raw';

const tabs = [
  ['done', 'Project done', done],
  ['skills', 'Tech skills used', skills],
  ['story', 'Project story', story],
  ['problem', 'Problem statement', problem],
];

export default function MyProject() {
  const { tab } = useParams();
  const cur = tabs.find(t => t[0] === tab);
  if (!cur) return <Navigate to="/project/done" replace />;
  return (
    <div className="wrap">
      <h1 className="page">My project</h1>
      <p className="lead">The procurement chat assistant and the other work behind my current role: what was done, the skills used, the story to tell, and the problem it solves.</p>
      <nav className="chips" aria-label="My project sections">
        {tabs.map(([id, t]) => <NavLink key={id} to={'/project/' + id}>{t}</NavLink>)}
      </nav>
      <Markdown md={cur[2]} />
    </div>
  );
}
