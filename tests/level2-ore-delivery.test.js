const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/engine/PhysicsSystem.js');
require('../js/levels/LevelData.js');
require('../js/game/OreTransportSystem.js');

const level = CobaltTheodolite.Levels[2];
const stations = new Map(level.theodolites.map(station => [station.id, station]));
const bridges = [
    { stationAId: 'west-gate', stationBId: 'mid-west' },
    { stationAId: 'mid-west', stationBId: 'mid-east' },
    { stationAId: 'mid-east', stationBId: 'east-gate' }
];
const theodoliteSystem = {
    getBridges: () => bridges,
    getStation: id => stations.get(id) || null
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

transport.loadLevel(level);
for (let frame = 0; frame < 300 && gameState.objectives.oreDelivered < level.stats.requiredOre; frame++) {
    transport.update(0.1);
}

assert.deepStrictEqual(
    transport.getOutputProgress().map(output => output.delivered),
    level.outputChutes.map(output => output.quota)
);
assert.strictEqual(gameState.objectives.oreDelivered, level.stats.requiredOre);
assert.strictEqual(gameState.objectives.oreLost, 0);
console.log('Level 2 ore delivery tests passed.');
