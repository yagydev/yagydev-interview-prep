// One line of essence for every section of V3 and V5.02 to V5.06, linked to the full section.
import essence from './essenceIndex.json';
import platform from './platformV3.json';
import { controlPlaneTopics } from './controlPlaneLab.js';
import { cellTopics, cellPath } from './cellExecution.js';
import { gatewayTopics, gatewayPath } from './gatewayRouting.js';
import { federatedTopics, federatedPath } from './federatedRag.js';
import { ingestionTopics, ingestionPath } from './knowledgeIngestion.js';

const rows = (topics, path) => topics.map(({ id, n, title }) => ({ id, n, title, to: path + '#' + id, essence: essence[id] }));
export const essenceGroups = [
  { tag: 'V3', name: 'Enterprise AI Platform V3', rows: platform.map((s, i) => ({ id: 'v3-' + i, n: i, title: s.title.replace(/^\d+\s+/, ''), to: i ? '/problem/' + i : '/problem/overview', essence: essence['v3-' + i] })) },
  { tag: 'V5.02', name: 'Centralized AI control plane', rows: rows(controlPlaneTopics, '/problem/control-plane') },
  { tag: 'V5.03', name: 'Cell-based execution', rows: rows(cellTopics, cellPath) },
  { tag: 'V5.04', name: 'API gateway, BFF and routing', rows: rows(gatewayTopics, gatewayPath) },
  { tag: 'V5.05', name: 'Federated RAG', rows: rows(federatedTopics, federatedPath) },
  { tag: 'V5.06', name: 'Knowledge ingestion', rows: rows(ingestionTopics, ingestionPath) },
];
