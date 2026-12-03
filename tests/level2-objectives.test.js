const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/engine/GameState.js');

const state = new CobaltTheodolite.GameState();
state.resetObjectives({
    connected: true,
    oreDelivered: 0,
    oreLost: 0,
    oreRequired: 6,
    outputQuotas: { west: 3, east: 3 },
    deliveriesByOutput: { west: 0, east: 0 }
});
assert.strictEqual(state.areObjectivesFailed(), false);
assert.strictEqual(state.areObjectivesComplete(), false);

state.setObjective('oreDelivered', 6);
assert.strictEqual(state.areObjectivesComplete(), false);
state.setObjective('deliveriesByOutput', { west: 3, east: 3 });
assert.strictEqual(state.areObjectivesComplete(), true);
assert.strictEqual(state.areObjectivesFailed(), false);

state.setObjective('oreDelivered', 5);
state.setObjective('oreLost', 1);
assert.strictEqual(state.areObjectivesComplete(), false);
assert.strictEqual(state.areObjectivesFailed(), true);
console.log('Level 2 objective state tests passed.');
