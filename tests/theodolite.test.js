const assert = require('assert');

global.window = global;
global.CobaltMine = {};
require('../js/game/TheodoliteSystem.js');

const input = {
    mouse: { x: 100, y: 80, justClicked: true },
    activeAction: null,
    isActionActive(action) {
        return this.activeAction === action;
    }
};
const renderer = { camera: { x: 20, y: 10 } };
const system = new CobaltMine.TheodoliteSystem(input, renderer);
system.loadStations([
    { id: 'a', x: 120, y: 90 },
    { id: 'b', x: 220, y: 90 }
]);

system.update(0);
assert.strictEqual(system.getSelectedStation().id, 'a');
input.mouse.justClicked = false;
assert.strictEqual(system.areStationsAligned(), false);
input.activeAction = 'aim_left';
system.update(0.1);
assert.strictEqual(system.isAligned('a'), true);
system.selectedStationId = 'b';
input.activeAction = 'aim_right';
system.update(0.1);
assert.strictEqual(system.areStationsAligned(), true);

input.mouse.x = 500;
input.mouse.justClicked = true;
input.activeAction = null;
system.update(0);
assert.strictEqual(system.getSelectedStation(), null);

assert.throws(() => system.loadStations([{ id: 'bad', x: NaN, y: 0 }]), TypeError);
console.log('Theodolite station selection tests passed.');
