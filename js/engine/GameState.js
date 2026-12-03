/* Cobalt Theodolite - Central Game State
 * Shared campaign, objective, and application status data.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class GameState {
        constructor() {
            this.status = 'BOOT';
            this.currentLevelId = 1;
            this.progression = {
                highestUnlockedLevel: 1,
                completedLevels: []
            };
            this.objectives = {};
        }

        setStatus(status) {
            if (typeof status !== 'string' || !status) {
                throw new TypeError('GameState: status must be a non-empty string.');
            }
            this.status = status;
        }

        setCurrentLevel(levelId) {
            if (!Number.isInteger(levelId) || levelId < 1) {
                throw new RangeError('GameState: level ID must be a positive integer.');
            }
            this.currentLevelId = levelId;
        }

        setProgression(highestUnlockedLevel, completedLevels = this.progression.completedLevels) {
            if (!Number.isInteger(highestUnlockedLevel) || highestUnlockedLevel < 1) {
                throw new RangeError('GameState: highest unlocked level must be a positive integer.');
            }
            this.progression = {
                highestUnlockedLevel,
                completedLevels: [...new Set(completedLevels.filter(Number.isInteger))]
            };
        }

        resetObjectives(objectives = {}) {
            this.objectives = { ...objectives };
        }

        setObjective(name, value) {
            if (typeof name !== 'string' || !name) {
                throw new TypeError('GameState: objective name must be a non-empty string.');
            }
            this.objectives[name] = value;
        }

        areObjectivesComplete() {
            const required = this.objectives.oreRequired;
            const delivered = this.objectives.oreDelivered;
            const outputQuotas = this.objectives.outputQuotas;
            const deliveriesByOutput = this.objectives.deliveriesByOutput || {};
            const outputQuotasMet = !outputQuotas || Object.keys(outputQuotas).every(outputId =>
                Number.isInteger(outputQuotas[outputId]) &&
                Number.isInteger(deliveriesByOutput[outputId]) &&
                deliveriesByOutput[outputId] >= outputQuotas[outputId]
            );
            return this.objectives.connected === true &&
                Number.isInteger(required) &&
                required > 0 &&
                Number.isInteger(delivered) &&
                delivered >= required &&
                outputQuotasMet &&
                (this.objectives.oreLost || 0) === 0;
        }

        areObjectivesFailed() {
            const required = this.objectives.oreRequired;
            const delivered = this.objectives.oreDelivered;
            const lost = this.objectives.oreLost;
            if (!Number.isInteger(required) || required < 1 ||
                !Number.isInteger(delivered) || !Number.isInteger(lost) || lost < 1) {
                return false;
            }
            const remainingOre = Math.max(0, required - delivered - lost);
            return delivered + remainingOre < required;
        }

        completeCurrentLevel(maxLevel) {
            if (!this.progression.completedLevels.includes(this.currentLevelId)) {
                this.progression.completedLevels.push(this.currentLevelId);
            }
            this.progression.highestUnlockedLevel = Math.max(
                this.progression.highestUnlockedLevel,
                Math.min(this.currentLevelId + 1, maxLevel)
            );
        }

        resetProgress() {
            this.progression = {
                highestUnlockedLevel: 1,
                completedLevels: []
            };
            this.currentLevelId = 1;
            this.resetObjectives();
        }

        snapshot() {
            return {
                status: this.status,
                currentLevelId: this.currentLevelId,
                progression: {
                    highestUnlockedLevel: this.progression.highestUnlockedLevel,
                    completedLevels: [...this.progression.completedLevels]
                },
                objectives: { ...this.objectives }
            };
        }
    }

    window.CobaltTheodolite.GameState = GameState;
})(window);
