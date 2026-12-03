const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/engine/PhysicsSystem.js');

const physics = new CobaltTheodolite.PhysicsSystem();
const wall = { x: 20, y: 0, width: 10, height: 30 };

const horizontalBody = { x: 0, y: 5, width: 10, height: 10 };
const wallCollision = physics.move(horizontalBody, 30, 0, [wall], { width: 100, height: 100 });
assert.deepStrictEqual(horizontalBody, { x: 10, y: 5, width: 10, height: 10 });
assert.strictEqual(wallCollision.hitX, true);

const verticalBody = { x: 5, y: 0, width: 10, height: 10 };
physics.move(verticalBody, 0, 30, [{ x: 0, y: 20, width: 50, height: 10 }], { width: 100, height: 100 });
assert.strictEqual(verticalBody.y, 10);

const edgeBody = { x: 0, y: 85, width: 10, height: 10 };
const boundaryCollision = physics.move(edgeBody, -20, 20, [], { width: 100, height: 100 });
assert.deepStrictEqual(edgeBody, { x: 0, y: 90, width: 10, height: 10 });
assert.strictEqual(boundaryCollision.hitBoundary, true);

const solids = physics.getLevelSolids({
    tileSize: 16,
    map: [[1, 0], [0, 1]],
    platforms: [{ x: 32, y: 16, width: 24, height: 4 }]
});
assert.strictEqual(solids.length, 3);

console.log('Physics collision and boundary tests passed.');
