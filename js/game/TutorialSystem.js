/* Cobalt Theodolite - Level Tutorial
 * Short, mechanic-driven instructions for the introductory connection level.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class TutorialSystem {
        constructor(gameState, theodoliteSystem) {
            this.gameState = gameState;
            this.theodoliteSystem = theodoliteSystem;
            this.steps = [
                'Click a glowing theodolite to select its transit scope.',
                'Hold A/D or the arrow keys until both scopes read ALIGNED.',
                'With both scopes aligned, press E/F to build the straight viaduct.',
                'Ore now travels automatically. Deliver all three chunks to the output chute.'
            ];
            this.enabled = false;
            this.stepIndex = 0;
            this.dismissed = false;
        }

        loadLevel(level) {
            this.enabled = Boolean(level && level.id === 1 && level.tutorial);
            this.stepIndex = 0;
            this.dismissed = false;
        }

        update() {
            if (!this.enabled || this.dismissed) return;

            const objectives = this.gameState.objectives;
            if (this.stepIndex === 0 && this.theodoliteSystem.getSelectedStation()) {
                this.stepIndex = 1;
            } else if (this.stepIndex === 1 && this.theodoliteSystem.areStationsAligned()) {
                this.stepIndex = 2;
            } else if (this.stepIndex === 2 && objectives.connected) {
                this.stepIndex = 3;
            } else if (this.stepIndex === 3 &&
                objectives.oreDelivered >= objectives.oreRequired) {
                this.stepIndex = this.steps.length;
            }
        }

        isActive() {
            return this.enabled && !this.dismissed && this.stepIndex < this.steps.length;
        }

        getCurrentStep() {
            return this.isActive() ? this.steps[this.stepIndex] : '';
        }

        getStepLabel() {
            return this.isActive() ? `FIELD TRAINING ${this.stepIndex + 1}/${this.steps.length}` : '';
        }

        dismiss() {
            this.dismissed = true;
        }
    }

    window.CobaltTheodolite.TutorialSystem = TutorialSystem;
})(window);
