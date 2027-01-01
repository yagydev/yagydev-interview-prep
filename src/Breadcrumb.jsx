import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';

// Keep route-specific links and translations in their page components.
export const BreadcrumbTarget = createContext(null);

export function Breadcrumb({ children }) {
  const target = useContext(BreadcrumbTarget);
  return target ? createPortal(children, target) : null;
}

const names = {
  'agent-flows': 'Animated agent flows',
  simulator: 'Architecture simulator',
  'ai-architect': 'AI Architect course', paths: 'Learning paths',
  project: 'My project', sprint: '15-day sprint', book: 'The Poster Book',
  posters: 'Posters', masterclass: 'MCP Masterclass', kit: 'Interview kit',
  story: 'The KisaanMela story', patterns: 'Design patterns',
  trail: 'Story trail', glossary: 'Glossary', search: 'Search', lab: 'Labs',
};

export function DefaultTrail() {
  const [, section, topic] = useLocation().pathname.split('/');
  if (!section) return <span>Home</span>;
  const pattern = section === 'patterns' && {
    oo: 'Object-oriented patterns', resilience: 'Resilience patterns',
  }[topic];
  return <><Link to="/">Home</Link> › {pattern
    ? <><Link to="/patterns">Patterns</Link> › {pattern}</>
    : names[section] || 'Interview Prep'}</>;
}
