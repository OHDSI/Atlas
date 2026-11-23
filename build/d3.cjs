// Preserve Atlas's D3 4 API while compiling the fixed d3-color dependency.
// Updating node_modules alone does not change D3's published monolithic bundles.
const fs = require('node:fs');
const path = require('node:path');
const {rollup} = require('rollup');
const {nodeResolve} = require('@rollup/plugin-node-resolve');
const {minify} = require('terser');
async function build() {
  const root = path.resolve(__dirname, '..');
  const dir = path.join(root, 'node_modules/d3');
  const color = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/d3-color/package.json')));
  if (color.version !== '3.1.0') throw new Error('Expected fixed d3-color 3.1.0');
  const bundle = await rollup({
    input: path.join(dir, 'index.js'),
    plugins: [nodeResolve({browser: true, dedupe: ['d3-color']})],
    onwarn(warning, warn) {
      if (warning.code === 'CIRCULAR_DEPENDENCY') return; // Upstream D3 modules.
      throw new Error(warning.message);
    }
  });
  try {
    const {output} = await bundle.generate({format: 'umd', name: 'd3', extend: true,
      generatedCode: 'es5', banner: '// D3 4.13.0 (BSD-3-Clause), rebuilt with d3-color 3.1.0 (ISC).'});
    const code = output[0].code;
    // Replace every distributed monolith, including the CommonJS entry point.
    fs.writeFileSync(path.join(dir, 'build/d3.js'), code);
    fs.writeFileSync(path.join(dir, 'build/d3.node.js'), code);
    const compressed = await minify(code, {format: {comments: /^!/}});
    fs.writeFileSync(path.join(dir, 'build/d3.min.js'), compressed.code);
    require('./check-d3.cjs')();
    console.log('Built D3 4.13.0 with d3-color ' + color.version);
  } finally { await bundle.close(); }
}
build().catch(error => {console.error(error); process.exitCode = 1;});
