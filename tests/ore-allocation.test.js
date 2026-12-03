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
    { stationAId: 'mid-west', stationBId: 'east-gate' }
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
let deliveries = 0;
const transport = new CobaltTheodolite.OreTransportSystem(
    new CobaltTheodolite.PhysicsSystem(),
    theodoliteSystem,
    gameState,
    () => deliveries++
);

assert.strictEqual(transport.loadLevel(level), true);
assert.deepStrictEqual(
    transport.ores.map(ore => ore.destinationId),
    ['west-output', 'east-output', 'west-output', 'east-output', 'west-output', 'east-output']
);
const westRoute = transport._buildRoute(transport.outputs[0]);
const eastRoute = transport._buildRoute(transport.outputs[1]);
assert.ok(westRoute.some(point => point.x === stations.get('west-gate').x));
assert.ok(eastRoute.some(point => point.x === stations.get('east-gate').x));
assert.deepStrictEqual(
    transport.getOutputProgress().map(output => output.quota),
    [3, 3]
);

const ore = transport.ores[0];
transport._deliver(ore);
transport._deliver(ore);
assert.strictEqual(gameState.objectives.oreDelivered, 1);
assert.strictEqual(gameState.objectives.deliveriesByOutput['west-output'], 1);
assert.strictEqual(deliveries, 1);

const overQuotaOre = transport.ores[3];
transport.outputs[1].delivered = transport.outputs[1].quota;
assert.throws(() => transport._deliver(overQuotaOre), /output quota exceeded/);

const invalidLevel = {
    ...level,
    outputChutes: level.outputChutes.map(output => ({ ...output, quota: 2 }))
};
assert.throws(() => transport.loadLevel(invalidLevel), RangeError);
console.log('Ore allocation and delivery routing tests passed.');
