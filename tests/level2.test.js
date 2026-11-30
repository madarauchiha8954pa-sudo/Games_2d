const assert = require('assert');

global.window = global;
global.CobaltMine = {};
require('../js/levels/LevelData.js');

const level = global.CobaltMine.Levels[2];
assert.strictEqual(global.CobaltMine.Levels[1].magneticTremors, false);
assert.strictEqual(level.magneticTremors, true);
assert.ok(level.magneticTremorSettings.warningDuration >= 2);
assert.strictEqual(level.outputChute.id, level.outputChutes[0].id);
assert.strictEqual(level.theodolites.length, 6);
assert.strictEqual(level.outputChutes.length, 2);
assert.strictEqual(
    level.outputChutes.reduce((total, chute) => total + chute.quota, 0),
    level.stats.requiredOre
);
assert.ok(level.chasms.length >= 2);
console.log('Level 2 environment data tests passed.');
