const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/levels/LevelData.js');

const level = CobaltTheodolite.Levels[1];
assert.strictEqual(level.magneticTremors, false);
assert.strictEqual(level.theodolites.length, 2);
assert.ok(level.chasms.length > 0);
assert.ok(level.theodolites[0].x < level.chasms[0].x);
assert.ok(level.theodolites[1].x > level.chasms[0].x + level.chasms[0].width);
assert.strictEqual(level.stats.requiredOre, 3);
assert.ok(level.oreSource && level.outputChute);
assert.strictEqual(level.map.length, level.rows);
assert.ok(level.map.every(row => row.length === level.cols));
console.log('Level 1 environment checks passed.');
