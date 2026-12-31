// Inverse problem on Fjord's illustrative, unobserved growth curves.
import { strict as assert } from 'node:assert';
import { writeFileSync } from 'node:fs';
import { PRESETS, simulate } from '../../salmon-lab/dist/model.mjs';

const weights = (growth, rate) =>
  simulate({...PRESETS.calm.values, growth}, {growth:rate}).map(r=>r.W);
const reference = weights('thermal', 1);
const target = reference.at(-1);
function match(growth) {
  let low = 0, high = 2;
  assert(weights(growth, low).at(-1) < target && weights(growth, high).at(-1) > target);
  for (let pass=0; pass<48; pass++) {
    const mid = (low+high)/2;
    if (weights(growth, mid).at(-1) < target) low = mid;
    else high = mid;
  }
  const rate = (low+high)/2;
  return { rate, series:weights(growth, rate) };
}
const curves = [{rate:1,series:reference}, match('gompertz'), match('bertalanffy')];
for (const {series} of curves) {
  assert(series.length===366 && series[0]===150 && Math.abs(series[365]-target)<1e-6);
  assert(series.every(Number.isFinite));
}
const spread = reference.map((_,i)=>{
  const values = curves.map(c=>c.series[i]);
  return Math.max(...values)-Math.min(...values);
});
const peak = spread.indexOf(Math.max(...spread));
const data = {peak, curves:curves.map(({rate,series})=>({
  rate:+rate.toFixed(8), series:series.map(w=>+w.toFixed(3))
}))};
writeFileSync(new URL('../src/data/curves.json', import.meta.url),JSON.stringify(data)+'\n');
for(const i of [0,90,peak,180,259,365]) console.log(i, curves.map(c=>c.series[i]), spread[i]);
