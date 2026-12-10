// Exercise the browser distributions used by Atlas, including fmin's UMD build.
// fmin 0.0.4 declares type=module, so CommonJS require() is not its browser API.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const context = {assert};
for (const file of ['d3/build/d3.js', 'fmin/build/fmin.js', 'venn.js/build/venn.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'node_modules', file), 'utf8'), context,
    {filename: file, timeout: 5000});
}
vm.runInNewContext(`
  const optimum = fmin.nelderMead(x => (x[0]-3)**2 + (x[1]+2)**2, [0,0]);
  assert.ok(Math.abs(optimum.x[0]-3) < 0.001);
  assert.ok(Math.abs(optimum.x[1]+2) < 0.001);
  const layout = venn.venn([{sets:['A'],size:12}, {sets:['B'],size:12}, {sets:['A','B'],size:4}]);
  for (const c of Object.values(layout)) {
    assert.ok(Number.isFinite(c.x) && Number.isFinite(c.y) && c.radius > 0);
  }
  const a=layout.A, b=layout.B;
  const overlap=venn.circleOverlap(a.radius,b.radius,Math.hypot(a.x-b.x,a.y-b.y));
  assert.ok(Math.abs(overlap-4) < 0.001, 'Venn overlap changed');
`, context, {timeout: 5000});
console.log('fmin optimization and Venn diagram layout checks passed');
