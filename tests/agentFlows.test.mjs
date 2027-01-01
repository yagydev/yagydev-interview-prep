import test from 'node:test';
import assert from 'node:assert/strict';
import { flows } from '../src/data/agentFlows.js';

for (const {name,nodes,steps} of flows) {
  test(name + ' uses connected components and drawable message paths', () => {
    assert.equal(nodes.length % 3, 0);
    const used = new Set();
    for (const [a,b,kind,title,payload,detail] of steps) {
      assert.ok(nodes[a] && nodes[b]);
      assert.ok(Math.abs(a-b) === 3 ||
        (Math.abs(a-b) === 1 && Math.floor(a/3) === Math.floor(b/3)));
      assert.ok(kind && title && payload && detail);
      used.add(a);
      used.add(b);
    }
    assert.equal(used.size, nodes.filter(Boolean).length);
  });
}

test('MCP discovery precedes invocation and the evidence returns to the host', () => {
  const {steps,nodes} = flows.find(f=>f.name==='MCP tools');
  const discovery = steps.findIndex(s=>s[4].includes('tools/list'));
  assert.ok(discovery>0 && discovery<steps.findIndex(s=>s[4].includes('tools/call')));
  assert.equal(nodes[steps.at(-1)[1]],'Agent host');
});
