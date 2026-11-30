const assert = require('assert');

global.window = global;
global.CobaltMine = {};
require('../js/game/TheodoliteSystem.js');

const input = { mouse: { x: 100, y: 80, justClicked: true } };
const renderer = { camera: { x: 20, y: 10 } };
const system = new CobaltMine.TheodoliteSystem(input, renderer);
system.loadStations([
    { id: 'a', x: 120, y: 90 },
    { id: 'b', x: 220, y: 90 }
]);

system.update();
assert.strictEqual(system.getSelectedStation().id, 'a');

input.mouse.x = 500;
input.mouse.justClicked = true;
system.update();
assert.strictEqual(system.getSelectedStation(), null);

assert.throws(() => system.loadStations([{ id: 'bad', x: NaN, y: 0 }]), TypeError);
console.log('Theodolite station selection tests passed.');
