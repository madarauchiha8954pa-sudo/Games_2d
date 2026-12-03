const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/game/TheodoliteSystem.js');

const input = {
    mouse: { x: 100, y: 80, justClicked: true },
    activeAction: null,
    interactPressed: false,
    isActionActive(action) {
        return this.activeAction === action;
    },
    isActionJustPressed(action) {
        return action === 'interact' && this.interactPressed;
    }
};
const renderer = { camera: { x: 20, y: 10 } };
const gameState = { objectives: {}, setObjective(name, value) { this.objectives[name] = value; } };
const system = new CobaltTheodolite.TheodoliteSystem(input, renderer, gameState);
system.loadStations([
    { id: 'a', x: 120, y: 90 },
    { id: 'b', x: 220, y: 90 }
]);

system.update(0);
assert.strictEqual(system.getSelectedStation().id, 'a');
input.mouse.justClicked = false;
assert.strictEqual(system.areStationsAligned(), false);
assert.strictEqual(system.tryBuildConnection(), false);
assert.strictEqual(gameState.objectives.connected, false);
input.activeAction = 'aim_left';
system.update(0.1);
assert.strictEqual(system.isAligned('a'), true);
system.selectedStationId = 'b';
input.activeAction = 'aim_right';
system.update(0.1);
assert.strictEqual(system.areStationsAligned(), true);
input.interactPressed = true;
system.update(0);
assert.strictEqual(system.bridge.stationAId, 'a');
assert.strictEqual(system.getBridge(), system.bridge);
assert.strictEqual(gameState.objectives.connected, true);
const connectedAngle = system.getStation('a').angle;
system.adjustAim(1, 1);
assert.strictEqual(system.getStation('a').angle, connectedAngle);
assert.strictEqual(system.tryBuildConnection(), false);

input.mouse.x = 500;
input.mouse.justClicked = true;
input.activeAction = null;
system.update(0);
assert.strictEqual(system.getSelectedStation(), null);

system.loadStations([
    { id: 'farther', x: 120, y: 90, radius: 30 },
    { id: 'nearest', x: 125, y: 90, radius: 30 }
]);
input.mouse.x = 103;
input.mouse.justClicked = true;
system.update(0);
assert.strictEqual(system.getSelectedStation().id, 'nearest');

assert.throws(() => system.loadStations([{ id: 'bad', x: NaN, y: 0 }]), TypeError);
assert.throws(() => system.loadStations([
    { id: 'duplicate', x: 0, y: 0 },
    { id: 'duplicate', x: 20, y: 0 }
]), /duplicate station ID/);
assert.throws(() => system.loadStations([{ id: 'radius', x: 0, y: 0, radius: 0 }]), RangeError);

const multi = new CobaltTheodolite.TheodoliteSystem(input, renderer, gameState);
multi.loadStations([
    { id: 'west', x: 100, y: 100 },
    { id: 'middle', x: 200, y: 100 },
    { id: 'east', x: 300, y: 100 }
]);
assert.strictEqual(multi.areStationsAligned(), false);
input.interactPressed = false;
input.mouse.x = 80;
input.mouse.y = 90;
input.mouse.justClicked = true;
multi.update(0);
assert.strictEqual(multi.getSelectedStation().id, 'west');
input.mouse.x = 180;
input.mouse.justClicked = true;
multi.update(0);
assert.strictEqual(multi.getConnectionPair().stationBId, 'middle');
input.mouse.x = 80;
input.mouse.justClicked = true;
multi.update(0);
assert.strictEqual(multi.getSelectedStation().id, 'west');
assert.strictEqual(multi.getConnectionPair().stationBId, 'middle');
input.mouse.justClicked = false;
input.activeAction = 'aim_left';
multi.update(0.12);
input.mouse.x = 180;
input.mouse.justClicked = true;
multi.update(0);
assert.strictEqual(multi.getSelectedStation().id, 'middle');
assert.strictEqual(multi.getConnectionPair().stationAId, 'west');
input.mouse.justClicked = false;
input.activeAction = 'aim_right';
multi.update(0.12);
assert.strictEqual(multi.areStationsAligned(), true);
assert.strictEqual(multi.tryBuildConnection(), true);
assert.strictEqual(multi.getBridges().length, 1);
assert.strictEqual(multi.getBridge(), multi.getBridges()[0]);
assert.strictEqual(multi.getConnectionPair(), null);
console.log('Theodolite station selection tests passed.');
