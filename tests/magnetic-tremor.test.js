const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/game/MagneticTremorSystem.js');

const tremors = new CobaltTheodolite.MagneticTremorSystem();
tremors.loadLevel({
    magneticTremors: true,
    magneticTremorSettings: {
        interval: 1,
        warningDuration: 0.5,
        activeDuration: 0.5,
        oreDisplacement: 4
    }
});

let steps = 0;
while (tremors.phase === 'idle' && steps++ < 20) tremors.update(0.1);
assert.strictEqual(tremors.phase, 'warning');
assert.ok(/PRESS SPACE TO SECURE FEED/.test(tremors.getStatus()));

let surgeStarted = false;
while (tremors.phase === 'warning' && steps++ < 30) {
    surgeStarted = tremors.update(0.1) || surgeStarted;
}
assert.strictEqual(surgeStarted, true);
assert.strictEqual(tremors.isActive(), true);
const offsetAtStart = tremors.getOreOffset(0);
tremors.update(0.1);
assert.notDeepStrictEqual(tremors.getOreOffset(0), offsetAtStart);

const settings = {
    interval: 1,
    warningDuration: 0.5,
    activeDuration: 0.5,
    oreDisplacement: 4
};
tremors.loadLevel({ magneticTremors: true, magneticTremorSettings: settings });
steps = 0;
while (tremors.phase === 'idle' && steps++ < 20) tremors.update(0.1);
assert.strictEqual(tremors.secureNextSurge(), true);
while (tremors.phase === 'warning' && steps++ < 30) tremors.update(0.1);
assert.strictEqual(tremors.isSurgeSecured(), true);
assert.deepStrictEqual(tremors.getOreOffset(0), { x: 0, y: 0 });

tremors.loadLevel({ magneticTremors: false });
assert.strictEqual(tremors.getStatus(), '');
assert.strictEqual(tremors.isActive(), false);
assert.throws(() => tremors.loadLevel({
    magneticTremors: true,
    magneticTremorSettings: { interval: 0 }
}), RangeError);
console.log('Magnetic tremor timing tests passed.');
