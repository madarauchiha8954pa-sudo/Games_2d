const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/engine/PhysicsSystem.js');
require('../js/engine/GameState.js');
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

function createTransport(secured) {
    const gameState = new CobaltTheodolite.GameState();
    const transport = new CobaltTheodolite.OreTransportSystem(
        new CobaltTheodolite.PhysicsSystem(),
        theodoliteSystem,
        gameState
    );
    transport.setTremorSystem({
        getOreOffset: () => secured ? { x: 0, y: 0 } : { x: 0, y: 8 },
        isActive: () => true,
        isSurgeSecured: () => secured
    });
    transport.loadLevel(level);
    const ore = transport.ores[3];
    ore.delay = 0;
    ore.route = transport._buildRoute(transport.outputs[1]);
    ore.segmentIndex = 1;
    ore.x = ore.route[1].x;
    ore.y = ore.route[1].y;
    return { gameState, transport, ore };
}

const exposed = createTransport(false);
exposed.transport.update(0.1);
assert.strictEqual(exposed.ore.lost, true);
assert.strictEqual(exposed.gameState.objectives.oreLost, 1);
assert.strictEqual(exposed.gameState.objectives.oreLostByOutput['east-output'], 1);
assert.strictEqual(exposed.gameState.areObjectivesFailed(), true);
exposed.transport.update(0.1);
exposed.transport._deliver(exposed.ore);
assert.strictEqual(exposed.gameState.objectives.oreDelivered, 0);
assert.strictEqual(exposed.transport.getOutputProgress()[1].delivered, 0);

const secured = createTransport(true);
secured.transport.update(0.1);
assert.notStrictEqual(secured.ore.lost, true);
assert.strictEqual(secured.gameState.objectives.oreLost, 0);
console.log('Ore loss and feed stabilization tests passed.');
