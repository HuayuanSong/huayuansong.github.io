// Snapshot the same two public teaching-model scenarios used in the figure.
import {simulate} from '../../salmon-lab/dist/model.mjs';
import {writeFileSync} from 'node:fs';
const runs=[0,2].map(warming=>simulate({warming}).map(({N,W,B})=>[
  Math.round(N), Math.round(W), Math.round(B*10)/10
]));
if(runs.some(r=>r.length!==366))throw new Error('Expected days 0–365');
writeFileSync(new URL('../src/data/season.json',import.meta.url),JSON.stringify(runs)+'\n');
