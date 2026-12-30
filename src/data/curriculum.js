import { OVERVIEW } from './overview.js';
import { CHECK_ANS } from './checkAnswers.js';
import { SPRINT } from './sprint.js';
import cases from '../pages/architectCases.js';
import notes from '../pages/architectNotes.js';
import { DRILLS } from '../pages/architectLab.js';
import { workshops, projects } from './pathWorkshops.js';
import { LEARN } from './lessonLearn.js';

// b = book, a = architect case, s = sprint, w = lab, p = role project.
// Existing lesson IDs are kept intact so prior completions still count.
const plans = {
  architect: [
    ['Start with the problem', 'a1 scope p1 b6 b14 p2 a2 b38'],
    ['Understand language models', 's1 b8 b12 a3 s2 w5 s3 s7'],
    ['Model services and data', 'b19 b29 b25 p3 b22 b30 w4 recovery w3'],
    ['Connect applications', 'b20 b21 b16 b28 w1 b15 b26 b17 b27 b18 w2 b35'],
    ['Draw trust boundaries', 'b31 identity b32 boundaries a4 a7 p4 b9'],
    ['Build a knowledge platform', 'b11 s4 b36 b2 p5 b3 retrieval s5 a5 w7'],
    ['Measure quality and risk', 'b7 s6 b37 a9 w8 a8 s10 w16'],
    ['Design tools and agents', 'b13 b4 s8 b5 actions w9 s9 w10 a6 w11 w12'],
    ['Coordinate workflows', 'b39 b40 b33 b34 w13 w14 w15 b42'],
    ['Scale and recover', 'b1 s13 b23 b41 a11 w18 b24 b10 sizing a10 s11 w6 s12 w17 p6'],
    ['Lead a design review', 'a16 a12 a13 p7 s14 a15 review a14 s15 a17 p8']
  ],
  engineer: [
    ['Start with code and data', 'p1 b20 b21 b25 data b16 w1 b29 b28'],
    ['Train a reliable model', 'a2 baseline b38 p2 training p3 p4 p5'],
    ['Understand transformers', 's1 b8 b12 a3 s2 language w5 s3 s7 p6'],
    ['Build a retrieval pipeline', 'b11 s4 b36 vectors b2 b3 s5 w7 a5'],
    ['Evaluate and protect outputs', 's6 b37 evaluation a9 b7 w8 s10 a8 w16'],
    ['Ship an inference service', 'b19 b14 b32 a4 serving b10 s11 a10 w6 b24 p7'],
    ['Engineer reliable applications', 'b31 a7 b22 b30 w4 w3 b15 b26 b17 b27 b18 w2 b35'],
    ['Build tool-using agents', 'b13 b4 s8 b5 w9 s9 w10 a6 w11 w12'],
    ['Orchestrate complex workflows', 'b39 b40 b33 b34 w13 w14 w15 b42'],
    ['Operate models at scale', 'b1 b23 s13 a11 b41 w18 b9 s12 w17 production'],
    ['Deliver a production project', 'a1 b6 a16 a12 a13 s14 a15 a14 s15 a17 p8']
  ]
};

const titles = [
  '', 'Compare cloud platforms','Ingest source documents','Separate the three RAG planes','Choose an agent framework',
  'Understand the MCP contract','Discover user needs','Set evaluation and safety gates','Follow a token through an LLM',
  'Design for unreliable dependencies','Trace latency and cost','Learn retrieval vocabulary','Learn model vocabulary',
  'Learn agent vocabulary','Estimate system demand','Diagnose JVM services','Choose a Python concurrency model',
  'Understand the event loop','Render an AI response','Apply design patterns','Learn Python data structures',
  'Build Python abstractions','Replay events with Kafka','Select managed AI services','Package and deploy a service',
  'Query and index data','Design a Spring service','Structure a Node API','Validate input with FastAPI',
  'Define a REST contract','Coordinate writes and events','Separate OAuth, OIDC and JWT','Map an LLM application',
  'Build a graph workflow','Compare agent handoffs','Review an AI-assisted migration','Combine lexical and vector search',
  'Create an evaluation set','Compare training and adaptation','Compare agent runtimes','Choose an orchestration pattern',
  'Compare managed agent platforms','Harden agents for production'
];
const sprintBooks = [8,8,32,36,3,37,38,40,5,7,10,10,1,14,6];
const caseBooks = [6,38,8,32,3,40,29,31,37,10,1,14,19,6,9,6,14];
const bookKeys = Object.keys(OVERVIEW).filter(id => /^\d+-/.test(id));

function recalled(id, chapter, title, example, activity, question, why, prompt, source) {
  return { id, chapter, title, minutes: 15, example, activity, question, why, prompt, source };
}

function buildLesson(id, role, core) {
  const n = Number(id.slice(1));
  const i = n - 1;
  if (id[0] === 'b' && n > 0) {
    const key = bookKeys.find(k => k.startsWith(n + '-'));
    const {more, check, hook} = OVERVIEW[key];
    const answers = CHECK_ANS[key];
    const [practice, test, recap] = role === 'architect' ? [1,2,0] : [0,1,2];
    return recalled(id, n, titles[n], more, [hook,check[practice],answers[practice]],
      check[test], answers[test], check[recap], '/book/' + key);
  }
  if (id[0] === 's' && n > 0) {
    const day = SPRINT[i];
    const [learn,practice,review] = day.qs;
    const quiz = day.quiz[role === 'architect' ? 0 : 2];
    const shift = n % quiz.opts.length;
    return { id, chapter:sprintBooks[i], title:day.theme, minutes:18, example:learn.say,
      activity:[day.goal,practice.q,practice.say], question:quiz.q, why:quiz.why,
      options:quiz.opts.slice(shift).concat(quiz.opts.slice(0,shift)),
      correct:(quiz.a + quiz.opts.length - shift) % quiz.opts.length,
      prompt:review.q, source:'/sprint/' + n, mission:day.mission };
  }
  if (id[0] === 'a' && n > 0) {
    const [title,,question,right,why,second,,third] = cases[i];
    const drill = DRILLS[i][role === 'architect' ? 0 : 1];
    const correct = (n + 1) % 3;
    const options = [second,third];
    options.splice(correct,0,right);
    return { id, chapter:caseBooks[i], title:'Case · '+title, minutes:15, example:notes[i][0][1],
      activity:[notes[i][0][0],drill[0],drill[1]], question, options, correct, why,
      prompt:DRILLS[i][2][0], source:'/ai-architect/' + n, learn:LEARN[id] };
  }
  if (/^[wp]\d+$/.test(id)) {
    const lab = id[0] === 'w';
    const [slug,chapter,title,example,task,solution,question,why,source] = lab
      ? workshops[i] : [null,...projects[role][i]];
    return recalled(id, chapter, title, example, [lab?'Lab challenge':'Project milestone',task,solution],
      question, why, lab ? 'Which result would make you change the design?' : 'Explain your decision and the evidence behind it.',
      lab ? '/lab/' + slug : source);
  }
  const lesson = core.find(l=>l.id===id);
  if (!lesson) throw new Error('Unknown lesson ' + id);
  return {...lesson, source:'/book/' + bookKeys.find(k=>k.startsWith(lesson.chapter+'-'))};
}

export function buildPath(role, path) {
  const modules = plans[role].map(([title,order],i)=>({
    title, level: i < 2 ? 'Beginner' : i < 6 ? 'Intermediate' : 'Advanced',
    lessons:order.split(' ').map(id=>buildLesson(id,role,path.lessons))
  }));
  return {...path, modules, lessons:modules.flatMap(m=>m.lessons)};
}
