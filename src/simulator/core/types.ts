export type Status = 'idle' | 'processing' | 'success' | 'failed' | 'retrying' | 'skipped';
export type Protocol = 'HTTP' | 'SSE' | 'Kafka' | 'JSON-RPC' | 'gRPC' | 'Internal';
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export interface RequestPayload {
  [key: string]: Json;
}
export interface ResponsePayload {
  [key: string]: Json;
}
export interface ArchitectureNode {
  id: string;
  label: string;
  group?: string;
  responsibility: string;
  rationale: string;
  logic: string;
  code: string;
  security: string;
  recovery: string;
  tradeoff: string;
  question: string;
  answer: string;
}
export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  protocol: Protocol;
  mode?: 'async' | 'stream' | 'sync';
  loop?: boolean;
  bypass?: boolean;
}
export interface ComponentMetrics {
  durationMs: number;
  queueMs?: number;
  input?: number;
  generated?: number;
  approved?: number;
  delivered?: number;
  cacheBytes?: number;
  cost?: number;
}
export interface SecurityPolicyDecision {
  decision: 'allow' | 'deny' | 'review';
  rule: string;
}
export interface FailureScenario {
  target: string;
  error: string;
  recovery: 'stop' | 'fallback' | 'retry';
  retries: number;
  delay: number;
  fallback?: string;
}
export interface SimulationScenario {
  id: string;
  name: string;
  failure?: FailureScenario;
}
export interface ExecutionEvent {
  runId: string;
  sequence: number;
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  nodeId: string;
  edgeId?: string;
  attempt: number;
  source: 'simulation' | 'reference' | 'live';
  start: number;
  status: Exclude<Status, 'idle'>;
  request: RequestPayload;
  response: ResponsePayload;
  metrics: ComponentMetrics;
  security?: SecurityPolicyDecision;
  error?: string;
}
export interface ExecutionStep {
  durationMs: number;
  response: ResponsePayload;
  request?: RequestPayload;
  security?: SecurityPolicyDecision;
  metrics?: Partial<ComponentMetrics>;
  next?: string[]; // outgoing edge IDs, default to all non-loop edges
}
export interface Architecture<C> {
  topic?: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  start: string;
  scenarios: SimulationScenario[];
  joins?: string[];
  maxEvents: number;
  execute: (node: string, input: RequestPayload, ctx: C, visit: number) => ExecutionStep;
}
