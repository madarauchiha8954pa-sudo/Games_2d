const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/engine/PhysicsSystem.js');
require('../js/levels/LevelData.js');
require('../js/game/OreTransportSystem.js');

const gameState = {
    objectives: { connected: false, oreDelivered: 0 },
    resetObjectives(objectives) {
        this.objectives = { ...objectives };
    },
    setObjective(name, value) {
        this.objectives[name] = value;
    }
};
let bridge = null;
let deliveries = 0;
const stations = new Map(CobaltTheodolite.Levels[1].theodolites.map(station => [station.id, station]));
const theodoliteSystem = {
    getBridge: () => bridge,
    getBridges: () => bridge ? [bridge] : [],
    getStation: id => stations.get(id) || null
};
const transport = new CobaltTheodolite.OreTransportSystem(
    new CobaltTheodolite.PhysicsSystem(),
    theodoliteSystem,
    gameState,
    () => deliveries++
);
let tremorActive = false;
transport.setTremorSystem({
    getOreOffset(index) {
        return tremorActive && index === 0 ? { x: 3, y: 2 } : { x: 0, y: 0 };
    },
    isActive: () => tremorActive,
    isSurgeSecured: () => false
});

assert.strictEqual(transport.loadLevel(CobaltTheodolite.Levels[1]), true);
transport.update(1);
assert.strictEqual(gameState.objectives.oreDelivered, 0);

bridge = {
    stationAId: 'station-a',
    stationBId: 'station-b',
    x1: 384,
    y1: 360,
    x2: 672,
    y2: 360
};
for (let frame = 0; frame < 10 && transport.ores[0].segmentIndex < 1; frame++) {
    transport.update(0.1);
}
assert.strictEqual(transport.ores[0].segmentIndex, 1);
tremorActive = true;
transport.update(0.1);
assert.strictEqual(transport.ores[0].tremorOffsetX, 3);
assert.strictEqual(transport.ores[0].tremorOffsetY, 2);
tremorActive = false;
transport.update(0.1);
for (let frame = 0; frame < 200; frame++) transport.update(0.1);
assert.strictEqual(gameState.objectives.oreRequired, 3);
assert.strictEqual(gameState.objectives.oreDelivered, 3);
assert.strictEqual(deliveries, 3);
assert.ok(transport.ores.every(ore => ore.delivered));

transport.update(1);
assert.strictEqual(gameState.objectives.oreDelivered, 3);
console.log('Ore transport and delivery tests passed.');
