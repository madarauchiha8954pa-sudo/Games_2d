const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/engine/PhysicsSystem.js');
require('../js/engine/GameState.js');
require('../js/levels/LevelData.js');
require('../js/game/OreTransportSystem.js');

const level = CobaltTheodolite.Levels[3];
assert.strictEqual(level.stats.requiredOre, 9);
assert.strictEqual(level.oreSource.capacity, level.stats.requiredOre);
assert.strictEqual(level.outputChutes.length, 3);
assert.strictEqual(
    level.outputChutes.reduce((total, output) => total + output.quota, 0),
    level.stats.requiredOre
);
assert.ok(level.theodolites.length >= 6);
assert.strictEqual(level.magneticTremors, true);

const stations = new Map(level.theodolites.map(station => [station.id, station]));
const bridges = [];
const theodoliteSystem = {
    getStation: id => stations.get(id) || null,
    getBridges: () => bridges
};
const gameState = {
    objectives: {},
    resetObjectives(objectives) {
        this.objectives = { ...objectives };
    },
    setObjective(name, value) {
        this.objectives[name] = value;
    }
};
const transport = new CobaltTheodolite.OreTransportSystem(
    new CobaltTheodolite.PhysicsSystem(),
    theodoliteSystem,
    gameState
);
assert.strictEqual(transport.loadLevel(level), true);
assert.strictEqual(transport.sourceConveyor.id, 'feed-west');
assert.deepStrictEqual(
    transport.ores.map(ore => ore.destinationId),
    ['west-output', 'core-output', 'east-output',
        'west-output', 'core-output', 'east-output',
        'west-output', 'core-output', 'east-output']
);
assert.strictEqual(transport._buildRoute(transport.outputs[0]), null);
bridges.push({ stationAId: 'west-mid', stationBId: 'upper-west' });
assert.strictEqual(transport._buildRoute(transport.outputs[0])[1].isConveyor, true);
bridges.push(
    { stationAId: 'west-mid', stationBId: 'core-west' },
    { stationAId: 'core-west', stationBId: 'core-high' },
    { stationAId: 'core-west', stationBId: 'east-mid' }
);
for (let frame = 0; frame < 300 && gameState.objectives.oreDelivered < level.stats.requiredOre; frame++) {
    transport.update(0.1);
}
assert.deepStrictEqual(
    transport.getOutputProgress().map(output => output.delivered),
    level.outputChutes.map(output => output.quota)
);
assert.strictEqual(gameState.objectives.oreDelivered, level.stats.requiredOre);
assert.strictEqual(gameState.objectives.oreLost, 0);

const completionState = new CobaltTheodolite.GameState();
completionState.resetObjectives({
    connected: true,
    oreRequired: 9,
    oreDelivered: 9,
    oreLost: 0,
    outputQuotas: { 'west-output': 3, 'core-output': 3, 'east-output': 3 },
    deliveriesByOutput: { 'west-output': 3, 'core-output': 3, 'east-output': 2 }
});
assert.strictEqual(completionState.areObjectivesComplete(), false);
completionState.setObjective('deliveriesByOutput', {
    'west-output': 3,
    'core-output': 3,
    'east-output': 3
});
assert.strictEqual(completionState.areObjectivesComplete(), true);
console.log('Level 3 supply network tests passed.');
