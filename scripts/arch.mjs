// Project annotated vertices for the field note. Only chart coordinates leave this script.
import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const [obj, json] = process.argv.slice(2);
const { labels } = JSON.parse(readFileSync(json, 'utf8'));
const vertices = readFileSync(obj, 'utf8').split('\n').filter(line => line.startsWith('v '));
assert.equal(vertices.length, labels.length);
assert.equal(labels.length, 164345);
const width = 400, height = 328;
const cells = new Uint16Array(width * height);
const teeth = [];
for (const [i, line] of vertices.entries()) {
  if (!labels[i]) continue;
  const [, x, y] = line.split(' ');
  // Orthographic projection, preserving the aspect ratio of the original coordinates.
  const col = Math.round(200 + 5.85 * Number(x));
  const row = Math.round(153 + 5.85 * Number(y));
  assert(col >= 0 && col < width && row >= 0 && row < height);
  const position = row * width + col;
  cells[position]++;
  teeth.push({ position, label: labels[i] });
}
assert.equal(teeth.length, 77554);

// One fixed random sample without replacement. Exchange one error at a time
// with an untouched vertex on tooth 12. Count errors before projecting.
let seed = 42;
for (let i = teeth.length - 1; i > 0; i--) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const j = Math.floor((seed / 2**32) * (i + 1));
  [teeth[i], teeth[j]] = [teeth[j], teeth[i]];
}
const size = teeth.filter(v => v.label === 12).length;
assert.equal(size, 3879);
const scattered = teeth.slice(0, size);
const fixed = scattered.filter(v => v.label === 12);
const outside = scattered.filter(v => v.label !== 12);
const inside = teeth.slice(size).filter(v => v.label === 12);
assert.equal(inside.length, outside.length);
assert.equal(fixed.length + outside.length, size);
assert.equal(new Set(scattered.map(v=>v.label)).size, 14);
const positions = list => list.map(v => v.position);
const data = { total: labels.length, width, height, fixed:positions(fixed),
  outside:positions(outside), inside:positions(inside) };
writeFileSync(new URL('../src/data/arch.json', import.meta.url), JSON.stringify(data)+'\n');

// A compact scatter-density chart behind the moving error marks.
const colors = ['#b2c4fa', '#849feb', '#5678db', '#3154b9'];
let plot = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'">';
for (const [j, color] of colors.entries()) {
  let path = '';
  for (let i=0; i<cells.length; i++) {
    if (Math.min(4, cells[i]) !== j+1) continue;
    const start = i;
    while ((i+1)%width && Math.min(4, cells[i+1]) === j+1) i++;
    path += 'M'+(start%width)+' '+(Math.floor(start/width)+.5)+'h'+(i-start+1);
  }
  plot += '<path stroke="'+color+'" d="'+path+'"/>';
}
writeFileSync(new URL('../public/art/arch.svg',import.meta.url),plot+'</svg>\n');
console.log(labels.length, 'vertices,',size,'errors,',fixed.length,'initially on tooth 12.');
