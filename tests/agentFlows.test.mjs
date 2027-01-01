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

import { ragFlows } from '../src/data/ragFlows.js';

test('all ten RAG traces follow adjacent nodes from a question to an answer', () => {
  assert.equal(new Set(ragFlows.map(f=>f.name)).size,10);
  for (const {name,steps,nodes} of ragFlows) {
    let current = 0;
    for (const [a,b,...message] of steps) {
      assert.equal(a,current,name);
      assert.ok(nodes[b] && message.length===4 && message.every(Boolean),name);
      assert.ok(Math.abs(a-b)===3 || (Math.abs(a-b)===1 && Math.floor(a/3)===Math.floor(b/3)),name);
      current = b;
    }
    assert.equal(nodes[current],'Answer',name);
  }
});

import { models, pipeline, incidents, rawGB } from '../src/data/architectureViews.js';

test('model diagrams have a complete four-stage explanation', () => {
  assert.equal(new Set(models.map(([id])=>id)).size,8);
  for (const [id,,goal,steps] of models) {
    assert.equal(steps.length,4,id);
    assert.ok(goal && steps.every(([label,detail])=>label && detail));
  }
});
test('pipeline sizing uses decimal GB and every stage has a destination', () => {
  assert.equal(rawGB(2000,1000),172.8);
  assert.equal(rawGB(500,1000),43.2);
  assert.equal(pipeline.length,12);
  assert.ok(pipeline.every(row=>row.length===4 && row.every(Boolean)));
});
test('each incident compares both agents through verification', () => {
  for (const rows of Object.values(incidents)) {
    assert.equal(rows.at(-1)[0],'Verification');
    assert.ok(rows.every(([label,a,b])=>label && a && b && a!==b));
  }
});

import { platform, improvements } from '../src/data/platformScenarios.js';

test('scenario diagrams connect each message to the next',()=>{
  for (const {name,nodes,steps} of [...platform,...improvements]) {
    let current = steps[0][0];
    for(const [a,b,...details] of steps) {
      assert.equal(a,current,name);
      assert.ok(nodes[a] && nodes[b] && details.length===4 && details.every(Boolean),name);
      assert.ok(Math.abs(a-b)===3 || (Math.abs(a-b)===1 && Math.floor(a/3)===Math.floor(b/3)),name);
      current=b;
    }
  }
});

test('access denial stops at the policy gate and returns to the client',()=>{
  const denied = platform.find(p=>p.name==='Access denied');
  assert.deepEqual(denied.steps.map(([,to])=>denied.nodes[to]),['Gateway','Policy gate','Gateway','Client']);
});
