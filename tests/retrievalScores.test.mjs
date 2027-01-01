import test from 'node:test';
import assert from 'node:assert/strict';
import { documents, retrievalScores } from '../src/data/retrievalScores.js';

test('a relevant document outside the cutoff still counts toward ideal gain and recall',()=>{
  const result = retrievalScores(documents,5);
  assert.equal(result.precision,0.6);
  assert.equal(result.recall,0.75);
  assert.equal(result.dcg.toFixed(2),'9.39');
  assert.equal(result.ideal.toFixed(2),'9.82');
  assert.equal(result.ndcg.toFixed(2),'0.96');
});
test('reversing the returned set changes only ranking quality',()=>{
  const result = retrievalScores([...documents.slice(0,5).reverse(),documents[5]],5);
  assert.equal(result.precision,0.6);
  assert.equal(result.recall,0.75);
  assert.equal(result.ndcg.toFixed(2),'0.46');
});
test('ideal ordering scores one at every supported cutoff',()=>{
  const ideal = [...documents].sort((a,b)=>b[1]-a[1]);
  for(let k=1;k<=ideal.length;k++) assert.equal(retrievalScores(ideal,k).ndcg,1);
  assert.equal(retrievalScores(documents,6).recall,1);
});
