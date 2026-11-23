// Run against every distributed bundle, not just the installed d3-color module.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
function check() {
  for (const name of ['d3.js', 'd3.min.js', 'd3.node.js']) {
    const code = fs.readFileSync(path.join(__dirname, '../node_modules/d3/build', name), 'utf8');
    vm.runInNewContext(code + `
      assert.equal(d3.version, '4.13.0');
      for (const key of ['select','scaleLinear','scaleOrdinal','axisBottom','line','arc',
                         'brush','zoom','queue','nest','color','rgb','hsl','lab','hcl','cubehelix'])
        assert.equal(typeof d3[key], 'function', key);
      assert.ok('event' in d3); // D3 4 callback contract.
      assert.equal(String(d3.color('rgb(100%, 0%, 50%)')), 'rgb(255, 0, 128)');
      assert.equal(d3.interpolateRgb('red','blue')(.5), 'rgb(128, 0, 128)');
      assert.equal(d3.scaleLinear().domain([0,1]).range(['red','blue'])(.5), 'rgb(128, 0, 128)');
      assert.equal(String(d3.lab('steelblue')), 'rgb(70, 130, 180)');
      assert.equal(d3.color('rgb(' + '1'.repeat(500000) + '%)'), null);
      assert.equal(d3.color('hsl(' + '1'.repeat(500000) + '%,0%,0%)'), null);
    `, {assert}, {timeout: 1000, filename: name});
  }
  console.log('D3 bundle compatibility and malformed-color regression checks passed');
}
module.exports = check;
if (require.main === module) check();
