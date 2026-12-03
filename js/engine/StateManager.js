/* Cobalt Theodolite - State Manager
 * Finite State Machine managing high-level application states
 * (BOOT, MENU, LEVEL_SELECT, PLAYING, PAUSED, LEVEL_COMPLETE, LEVEL_FAILED)
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    const GameStates = {
        BOOT: 'BOOT',
        MENU: 'MENU',
        LEVEL_SELECT: 'LEVEL_SELECT',
        INSTRUCTIONS: 'INSTRUCTIONS',
        SETTINGS: 'SETTINGS',
        CREDITS: 'CREDITS',
        PLAYING: 'PLAYING',
        PAUSED: 'PAUSED',
        LEVEL_COMPLETE: 'LEVEL_COMPLETE',
        LEVEL_FAILED: 'LEVEL_FAILED',
        GAME_OVER: 'GAME_OVER'
    };

    class StateManager {
        constructor(gameState = null) {
            this.gameState = gameState;
            this.states = new Map();
            this.currentState = null;
            this.previousState = null;
            this.stateData = {};
        }

        /**
         * Register state handlers
         * @param {string} stateName
         * @param {Object} handlers { onEnter, onExit, update, render }
         */
        registerState(stateName, handlers = {}) {
            this.states.set(stateName, {
                onEnter: handlers.onEnter || (() => {}),
                onExit: handlers.onExit || (() => {}),
                update: handlers.update || (() => {}),
                render: handlers.render || (() => {})
            });
        }

        /**
         * Transition to new state
         */
        changeState(newStateName, transitionData = {}) {
            if (!this.states.has(newStateName)) {
                console.error(`StateManager: State "${newStateName}" does not exist.`);
                return false;
            }

            if (this.currentState === newStateName) {
                return true;
            }

            if (this.currentState) {
                const currentHandler = this.states.get(this.currentState);
                if (currentHandler && currentHandler.onExit) {
                    currentHandler.onExit(newStateName);
                }
            }

            this.previousState = this.currentState;
            this.currentState = newStateName;
            this.stateData = transitionData;
            if (this.gameState) {
                this.gameState.setStatus(newStateName);
            }

            const nextHandler = this.states.get(this.currentState);
            if (nextHandler && nextHandler.onEnter) {
                nextHandler.onEnter(this.previousState, transitionData);
            }
            return true;
        }

        is(stateName) {
            return this.currentState === stateName;
        }

        update(dt) {
            if (!this.currentState) return;
            const handler = this.states.get(this.currentState);
            if (handler && handler.update) {
                handler.update(dt, this.stateData);
            }
        }

        render(dt) {
            if (!this.currentState) return;
            const handler = this.states.get(this.currentState);
            if (handler && handler.render) {
                handler.render(dt, this.stateData);
            }
        }
    }

    window.CobaltTheodolite.GameStates = GameStates;
    window.CobaltTheodolite.StateManager = StateManager;
})(window);
