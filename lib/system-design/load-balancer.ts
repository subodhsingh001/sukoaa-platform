/** A deterministic teaching model. One tick represents one illustrative second.
 * Each online server completes up to capacity FIFO work units per tick.
 * Health checks may lag failure; acceptance and completion are separate outcomes.
 */
export type Policy = 'round-robin' | 'least-connections';
export type Server = { name: string; online: boolean; detected: boolean; since: number; capacity: number; queue: number[]; received: number; completed: number };
export type BalanceState = { tick: number; cursor: number; sent: number; completed: number; failed: number; servers: Server[]; events: { id: number; target: number; outcome: 'queued' | 'failed' }[] };
export function initialBalance(): BalanceState {
  return { tick: 0, cursor: 0, sent: 0, completed: 0, failed: 0, events: [], servers: ['App A', 'App B', 'App C'].map(name => ({ name, online: true, detected: true, since: 0, capacity: 2, queue: [], received: 0, completed: 0 })) };
}
export function setServerOnline(state: BalanceState, index: number, online: boolean): BalanceState {
  const server = state.servers[index];
  if (!server || server.online === online) return state;
  return { ...state, failed: state.failed + (online ? 0 : server.queue.length), events: [], servers: state.servers.map((s, i) => i === index ? { ...s, online, since: state.tick, queue: [] } : s) };
}
export function balanceTick(state: BalanceState, incoming: number, policy: Policy, detectionDelay: number): BalanceState {
  if (!Number.isInteger(incoming) || incoming < 0 || incoming > 30 || !Number.isInteger(detectionDelay) || detectionDelay < 0 || detectionDelay > 5) throw new Error('Invalid simulation input');
  const tick = state.tick + 1;
  const servers = state.servers.map(s => ({ ...s, queue: [...s.queue], detected: tick - s.since >= detectionDelay ? s.online : s.detected }));
  let completed = state.completed, failed = state.failed, cursor = state.cursor;
  for (const s of servers) {
    if (!s.online) continue;
    let budget = s.capacity;
    while (budget > 0 && s.queue.length) {
      const consumed = Math.min(budget, s.queue[0]); s.queue[0] -= consumed; budget -= consumed;
      if (!s.queue[0]) { s.queue.shift(); s.completed++; completed++; }
    }
  }
  const events: BalanceState['events'] = [];
  for (let n = 0; n < incoming; n++) {
    const eligible = servers.map((s, i) => s.detected ? i : -1).filter(i => i >= 0);
    let target = -1;
    if (eligible.length) {
      if (policy === 'round-robin') {
        target = Array.from({ length: servers.length }, (_, offset) => (cursor + offset) % servers.length).find(i => eligible.includes(i))!;
        cursor = (target + 1) % servers.length;
      } else {
        target = eligible.reduce((best, i) => servers[i].queue.length < servers[best].queue.length ? i : best);
      }
    }
    const id = state.sent + n + 1;
    if (target < 0 || !servers[target].online) { failed++; events.push({ id, target, outcome: 'failed' }); }
    else { servers[target].queue.push(1 + (id - 1) % 3); servers[target].received++; events.push({ id, target, outcome: 'queued' }); }
  }
  return { tick, cursor, sent: state.sent + incoming, completed, failed, servers, events };
}
