import { parts, story } from '../dataCore.js';

// Index companion material by lesson ID so moving a module preserves its resources.
const resources = new Map();
function pair(id, title, source) {
  if (!resources.has(id)) resources.set(id, []);
  resources.get(id).push({title,source});
}

const patternLessons = ['b14','b25','b10','b22','b9','b19','b24','b31','b32'];
parts.forEach((part,i) => pair(patternLessons[i], 'Patterns · '+part.name, '/patterns/part/'+(i+1)));

const storyLessons = ['b29','b14','b10','w4','s13','s5','s10','s8','s3','b35','b6'];
for (const item of story.filter(s=>s.num)) {
  pair(storyLessons[+item.num-1], 'Case study · '+item.title, '/story/'+item.id);
}

const rounds = [
  ['s1','RAG and transformers'], ['s8','Agentic AI'], ['b33','Graph workflows and ML'],
  ['b36','Embeddings and fine-tuning'], ['w7','Enterprise retrieval'], ['b20','ML engineering'],
  ['s5','RAG question bank'], ['s12','Production AI'], ['a5','Multi-document reasoning'],
  ['s4','Multimodal search and forecasting'], ['w5','GPU performance']
];
rounds.forEach(([id,title],i)=>pair(id,'Interview · '+title,'/masterclass/interview/m'+String(i+1).padStart(2,'0')));

for (const row of [
  ['a1','Enterprise platform story','/problem/story'],
  ['b14','V3 architecture and diagrams','/problem/overview'],
  ['a4','Control plane','/problem/control-plane'],
  ['b32','Execution cells','/problem/cell-execution'],
  ['w6','Gateway routing','/problem/gateway-routing'],
  ['b3','Federated RAG','/problem/federated-rag'],
  ['b2','Knowledge ingestion','/problem/knowledge-ingestion'],
  ['a15','All 248 platform sections','/problem/evolution#ev-index'],
  ['a16','Architecture cheat sheet','/problem/notes/cheat-sheet'],
  ['a13','Patterns and decisions','/problem/notes/patterns'],
  ['w3','Failure playbook','/problem/notes/failure-playbook'],
  ['a14','Architecture Q&A','/problem/notes/interview-qa'],
  ['a17','Complete master notes','/problem/notes/master-notes'],
  ['b19','Pattern story trail','/trail'],
  ['b21','Object-oriented patterns','/patterns/oo'],
  ['b5','MCP masterclass','/masterclass'],
  ['w2','Frontend masterclass','/masterclass/frontend'],
  ['b8','Transformer questions','/kit/17-llm-transformer-140-answers'],
  ['s7','ML and coding practice','/kit/15-qb-llm-ml-and-coding'],
  ['s14','System design challenges','/kit/47-system-design-product-companies'],
  ['s15','Tell a project story','/project'],
  ['a12','Principal engineer guide','/masterclass/interview/principal-guide'],
  ['b6','Role play checklist','/kit/22-role-play-checklist'],
  ['w8','Build a policy assistant','/kit/08-project-hr-policy-rag'],
  ['w9','Build a tool server','/kit/10-project-bugflow-mcp'],
  ['w1','Python orchestration chapter','/book/43-python-ai-orchestration']
]) pair(...row);

export function companions(id) {
  return resources.get(id) || [];
}
