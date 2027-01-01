import { createStore } from 'zustand/vanilla';
import type { ExecutionEvent as Event, Status } from './types';
import { end } from './engine';

interface State {
  events: Event[];
  index: number;
  playing: boolean;
  suspended: boolean;
  speed: number;
  selected?: string;
  live: boolean;
  connected: boolean;
  load: (events: Event[], index?: number) => void;
  seek: (n: number) => void;
  play: (value: boolean) => void;
  tick: () => void;
  append: (e: Event) => void;
  reset: () => void;
}
export const createPlayer = () =>
  createStore<State>((set, get) => ({
    events: [],
    index: -1,
    suspended: false,
    playing: false,
    speed: 1,
    live: false,
    connected: false,
    reset: () =>
      set({
        events: [],
        index: -1,
        suspended: false,
        playing: false,
        selected: undefined,
        connected: false,
        live: false,
      }),
    load: (events, index = 0) =>
      set({ events, index, suspended: false, playing: true, selected: undefined, live: false }),
    seek: (index) =>
      set((s) => ({
        index: Math.min(s.events.length - 1, Math.max(0, index)),
        playing: false,
        suspended: false,
        selected: undefined,
      })),
    play: (playing) =>
      set((s) => ({
        playing,
        suspended: !playing && (s.playing || s.suspended),
        selected: undefined,
        index: playing && !s.suspended && !s.connected && s.index === s.events.length - 1 ? 0 : s.index,
      })),
    tick: () => {
      const { index, events, connected, playing } = get();
      if (!playing) return;
      if (index === events.length - 1) {
        if (!connected) set({ playing: false });
        return;
      }
      const next = events[index + 1];
      set(
        next?.status === 'skipped' ? { index: events.length - 1, playing: false } : { index: index + 1 },
      );
    },
    append: (e) =>
      set((s) => {
        if (s.events.some((x) => x.sequence === e.sequence)) return s;
        const events = [...s.events, e].slice(-500);
        return {
          events,
          index: s.playing
            ? events.length - 1
            : Math.max(0, s.index - (s.events.length === 500 ? 1 : 0)),
        };
      }),
  }));
export function project(events: Event[], index: number, playing: boolean) {
  const visible = events.slice(0, index + 1);
  const current = visible.at(-1);
  const active = playing && current?.source === 'simulation' && current.status !== 'skipped';
  const now = active ? current.start : Math.max(0, ...visible.map(end));
  const states = new Map<string, Status>();
  const pending = new Set<string>();
  const completed = visible.filter((e) => {
    const running = active && end(e) > now;
    states.set(e.nodeId, running ? 'processing' : e.status);
    if (running && e.edgeId) pending.add(e.edgeId);
    return !running;
  });
  return { visible, current, states, pending, completed, now };
}
