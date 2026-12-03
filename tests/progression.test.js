const assert = require('assert');

global.window = global;
global.CobaltTheodolite = {};
global.localStorage = { getItem: () => '1', setItem: () => {} };
require('../js/engine/GameState.js');
require('../js/engine/EnvironmentRenderer.js');
require('../js/levels/LevelData.js');
require('../js/levels/LevelManager.js');

const gameState = new CobaltTheodolite.GameState();
gameState.resetObjectives({ connected: false, oreDelivered: 0, oreRequired: 3 });
assert.strictEqual(gameState.areObjectivesComplete(), false);
gameState.setObjective('connected', true);
gameState.setObjective('oreDelivered', 2);
assert.strictEqual(gameState.areObjectivesComplete(), false);
gameState.setObjective('oreDelivered', 3);
assert.strictEqual(gameState.areObjectivesComplete(), true);

const levelManager = new CobaltTheodolite.LevelManager({}, {}, gameState);
assert.strictEqual(levelManager.completeCurrentLevel(), true);
assert.strictEqual(levelManager.maxUnlockedLevel, 2);
assert.deepStrictEqual(gameState.progression.completedLevels, [1]);
assert.strictEqual(levelManager.completeCurrentLevel(), false);
assert.deepStrictEqual(gameState.progression.completedLevels, [1]);
console.log('Objective gating and progression tests passed.');
