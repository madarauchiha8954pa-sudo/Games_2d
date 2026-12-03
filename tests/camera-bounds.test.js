const assert = require('assert');

global.window = global;
global.addEventListener = () => {};
global.CobaltTheodolite = {};
require('../game.js');

const app = Object.assign(Object.create(CobaltTheodolite.CobaltTheodoliteApp.prototype), {
    renderer: {
        virtualWidth: 960,
        virtualHeight: 540,
        camera: { x: 0, y: 0, targetX: 0, targetY: 0 }
    },
    cameraPanOffsetX: 0,
    input: { isKeyDown: () => false },
    levelManager: {
        getCurrentLevelData: () => ({ cols: 38, rows: 19, tileSize: 32 }),
        getPlayerSpawn: () => ({ x: 96, y: 480 })
    }
});

const cameraTarget = CobaltTheodolite.CobaltTheodoliteApp.prototype._getCameraTargetForCurrentLevel.call(app);
assert.deepStrictEqual(cameraTarget, { x: 0, y: 68 });

CobaltTheodolite.CobaltTheodoliteApp.prototype._centerCameraOnCurrentLevel.call(app);
assert.deepStrictEqual(app.renderer.camera, { x: 0, y: 68, targetX: 0, targetY: 68 });

app.levelManager.getCurrentLevelData = () => ({ cols: 30, rows: 17, tileSize: 32 });
app.levelManager.getPlayerSpawn = () => ({ x: 800, y: 480 });
assert.deepStrictEqual(
    CobaltTheodolite.CobaltTheodoliteApp.prototype._getCameraTargetForCurrentLevel.call(app),
    { x: 0, y: 4 }
);

app.levelManager.getCurrentLevelData = () => ({ cols: 38, rows: 19, tileSize: 32 });
app.levelManager.getPlayerSpawn = () => ({ x: 96, y: 480 });
app.input.isKeyDown = code => code === 'BracketRight';
app._updateCameraPan(1);
assert.deepStrictEqual(
    CobaltTheodolite.CobaltTheodoliteApp.prototype._getCameraTargetForCurrentLevel.call(app),
    { x: 256, y: 68 }
);
app.input.isKeyDown = () => false;
app._updateCameraPan(1);
assert.strictEqual(app.cameraPanOffsetX, 256);
app.input.isKeyDown = code => code === 'BracketLeft';
app._updateCameraPan(1);
assert.deepStrictEqual(
    CobaltTheodolite.CobaltTheodoliteApp.prototype._getCameraTargetForCurrentLevel.call(app),
    { x: 0, y: 68 }
);
console.log('Camera level-bound tests passed.');
