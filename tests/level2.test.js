const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/levels/LevelData.js');

const level = global.CobaltTheodolite.Levels[2];
assert.strictEqual(global.CobaltTheodolite.Levels[1].magneticTremors, false);
assert.strictEqual(level.magneticTremors, true);
assert.ok(level.magneticTremorSettings.warningDuration >= 2);
assert.ok(level.magneticTremorSettings.oreDisplacement > 7);
assert.strictEqual(level.oreSource.stationId, 'west-gate');
assert.strictEqual(level.oreSource.capacity, level.stats.requiredOre);
assert.strictEqual(level.outputChutes[0].stationId, 'west-gate');
assert.strictEqual(level.theodolites.length, 6);
assert.strictEqual(level.outputChutes.length, 2);
assert.strictEqual(
    level.outputChutes.reduce((total, chute) => total + chute.quota, 0),
    level.stats.requiredOre
);
assert.ok(level.chasms.length >= 2);
console.log('Level 2 environment data tests passed.');
