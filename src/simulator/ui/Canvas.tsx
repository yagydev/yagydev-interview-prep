import { useMemo, useState, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  MiniMap,
  Controls,
  Position,
  Handle,
  BaseEdge,
  getSmoothStepPath,
  MarkerType,
  type EdgeProps,
  type NodeProps,
  type Node,
  type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { graphlib, layout } from '@dagrejs/dagre';
import type { ArchitectureNode, ArchitectureEdge, Status } from '../core/types';
import type { project } from '../core/store';

const marks = { idle: '○', processing: '●', success: '✓', failed: '×', retrying: '↻', skipped: '–' };
function Stage({ data }: NodeProps) {
  const status = data.status as Status;
  return (
    <div className={'sim-node ' + status + (data.focus ? ' inspected' : '')}>
      {Object.values(Position).map((p) => (
        <div key={p}>
          <Handle type="target" position={p} id={'in' + p} />
          <Handle type="source" position={p} id={'out' + p} />
        </div>
      ))}
      <strong>{String(data.label)}</strong>
      <span>
        {marks[status]} {status}
      </span>
    </div>
  );
}
function Packet(props: EdgeProps) {
  const [path] = getSmoothStepPath({
    ...props,
    offset: Number(props.data?.offset ?? 14),
    borderRadius: 10,
  });
  return (
    <>
      <BaseEdge path={path} style={props.style} markerEnd={props.markerEnd} />
      {props.data?.packet ? (
        <circle
          key={String(props.data.packet)}
          r={5}
          className="sim-packet"
          style={{ offsetPath: 'path("' + path + '")' }}
        />
      ) : null}
    </>
  );
}
const nodeTypes = { stage: Stage, box: ({ data }: NodeProps) => <small>{String(data.label)}</small> };
const edgeTypes = { packet: Packet };
type Graph = { nodes: ArchitectureNode[]; edges: ArchitectureEdge[] };
function positions({ nodes, edges }: Graph, vertical: boolean) {
  const groups = [...new Set(nodes.map((n) => n.group ?? 'Workflow'))];
  const graph = new graphlib.Graph()
    .setGraph({ rankdir: vertical ? 'TB' : 'LR', ranksep: 54, nodesep: 30 })
    .setDefaultEdgeLabel(() => ({}));
  const groupOf = (id: string) => nodes.find((n) => n.id === id)?.group ?? 'Workflow';
  groups.forEach((g) =>
    graph.setNode(g, { width: 216, height: 46 + nodes.filter((n) => groupOf(n.id) === g).length * 86 }),
  );
  for (const edge of edges)
    if (!edge.loop && groupOf(edge.source) !== groupOf(edge.target))
      graph.setEdge(groupOf(edge.source), groupOf(edge.target));
  layout(graph);
  const boxes: Node[] = groups.map((g) => {
    const { x, y, width, height } = graph.node(g);
    return {
      id: 'group-' + g,
      type: 'box',
      className: 'sim-group',
      data: { label: g },
      position: { x: x - width / 2, y: y - height / 2 },
      style: { width, height },
      selectable: false,
      focusable: false,
      ariaLabel: g,
    };
  });
  const children: Node[] = nodes.map((n, i) => {
    const group = groupOf(n.id);
    const row = nodes.slice(0, i).filter((other) => groupOf(other.id) === group).length;
    return {
      id: n.id,
      parentId: 'group-' + group,
      type: 'stage',
      data: { label: n.label },
      position: { x: 18, y: 36 + 86 * row },
      style: { width: 180, height: 62 },
    };
  });
  return [...boxes, ...children];
}
export function Canvas({
  graph,
  frame,
  selected,
  select,
  vertical,
  speed,
  playing,
}: {
  graph: Graph;
  frame: ReturnType<typeof project>;
  selected: string;
  select: (id: string) => void;
  vertical: boolean;
  speed: number;
  playing: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<ReactFlowInstance>();
  const [follow, setFollow] = useState(true);
  const base = useMemo(() => positions(graph, vertical), [graph, vertical]);
  const nodes = base.map((n) => {
    if (n.type === 'box') return n;
    const status = frame.states.get(n.id) ?? 'idle';
    return {
      ...n,
      ariaLabel: n.data.label + ' ' + status,
      data: { ...n.data, status, focus: selected === n.id },
    };
  });
  const edges = graph.edges.map((e, i) => {
    const same =
      base.find((n) => n.id === e.source)?.parentId === base.find((n) => n.id === e.target)?.parentId;
    const loop = e.loop || e.bypass;
    const side = loop && (vertical || same) ? (i % 2 ? 'left' : 'right') : '';
    const lr = !vertical && !same;
    const back =
      lr && base.findIndex((n) => n.id === e.source) > base.findIndex((n) => n.id === e.target);
    const active = frame.pending.has(e.id) || frame.current?.edgeId === e.id;
    const color = active ? 'var(--y)' : 'var(--mute)';
    return {
      ...e,
      type: 'packet',
      sourceHandle: 'out' + (side || (lr ? (back ? 'left' : 'right') : 'bottom')),
      targetHandle: 'in' + (side || (lr ? (back ? 'right' : 'left') : 'top')),
      markerEnd: { type: MarkerType.ArrowClosed, color },
      style: {
        stroke: color,
        strokeWidth: active ? 3 : 1.35,
        strokeDasharray: e.loop ? '5 4' : undefined,
      },
      data: {
        offset: loop ? 28 + (i % 3) * 10 : 12,
        packet: active ? String(frame.current?.sequence) : '',
      },
    };
  });
  useEffect(() => {
    if (!api) return;
    const resize = new ResizeObserver(() => {
      if (vertical && follow) void api.fitView({ nodes: [{ id: selected }], maxZoom: 1, padding: 0.35 });
      else if (!vertical) void api.fitView({ padding: 0.08 });
    });
    resize.observe(box.current!);
    return () => resize.disconnect();
  }, [api, vertical, follow, vertical ? selected : '']);
  return (
    <div
      ref={box}
      className="sim-canvas"
      style={
        {
          '--packet': 1.25 / speed + 's',
          '--running': playing ? 'running' : 'paused',
        } as React.CSSProperties
      }
    >
      <ReactFlow
        attributionPosition="top-right"
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        minZoom={0.1}
        maxZoom={2}
        onInit={setApi}
        onKeyDown={(event) => {
          const target = (event.target as HTMLElement).closest('[data-id]');
          const id = target?.getAttribute('data-id');
          if (event.key === 'Enter' && id && graph.nodes.some((n) => n.id === id)) select(id);
        }}
        onNodeClick={(_, n) => {
          if (n.type === 'stage') select(n.id);
        }}
        onMoveStart={(event) => {
          if (event) setFollow(false);
        }}
        fitView
      >
        <Background gap={18} color="var(--line)" />
        <Controls showInteractive={false} onFitView={() => setFollow(false)} />
        <MiniMap pannable zoomable nodeColor={(n) => (n.id === selected ? '#14b89a' : '#8797ac')} />
      </ReactFlow>
      {vertical && (
        <button className="sim-follow" aria-pressed={follow} onClick={() => setFollow(!follow)}>
          Follow {follow ? 'on' : 'off'}
        </button>
      )}
    </div>
  );
}
