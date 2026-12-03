const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
require('../js/game/TutorialSystem.js');

const gameState = { objectives: { connected: false, oreDelivered: 0, oreRequired: 3 } };
const survey = {
    selected: null,
    aligned: false,
    getSelectedStation() { return this.selected; },
    areStationsAligned() { return this.aligned; }
};
const tutorial = new CobaltTheodolite.TutorialSystem(gameState, survey);
tutorial.loadLevel({ id: 1, tutorial: true });
assert.strictEqual(tutorial.getCurrentStep(), 'Click a glowing theodolite to select its transit scope.');

survey.selected = { id: 'station-a' };
tutorial.update();
assert.strictEqual(tutorial.getStepLabel(), 'FIELD TRAINING 2/4');

survey.aligned = true;
tutorial.update();
assert.strictEqual(tutorial.getStepLabel(), 'FIELD TRAINING 3/4');

gameState.objectives.connected = true;
tutorial.update();
assert.strictEqual(tutorial.getStepLabel(), 'FIELD TRAINING 4/4');

gameState.objectives.oreDelivered = 3;
tutorial.update();
assert.strictEqual(tutorial.isActive(), false);

tutorial.loadLevel({ id: 1, tutorial: true });
tutorial.dismiss();
assert.strictEqual(tutorial.isActive(), false);
tutorial.loadLevel({ id: 2, tutorial: false });
assert.strictEqual(tutorial.isActive(), false);
console.log('Level 1 tutorial progression tests passed.');
