/* Cobalt Theodolite - Game Loop
 * Robust requestAnimationFrame loop with delta-time clamping,
 * FPS tracking, and decoupled update / render lifecycle steps.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class GameLoop {
        constructor(updateFn, renderFn) {
            this.updateFn = updateFn || (() => {});
            this.renderFn = renderFn || (() => {});

            this.isRunning = false;
            this.isPaused = false;
            this.lastTimestamp = 0;
            this.rafId = null;

            // Clamping delta time to 100ms prevents large physics jumps on tab suspension
            this.maxDeltaTime = 0.1;

            // FPS and Performance Metrics
            this.fps = 60;
            this.frameCount = 0;
            this.fpsTimer = 0;
            this.currentDeltaTime = 0;

            this._boundLoop = this._loop.bind(this);
        }

        start() {
            if (this.isRunning) return;
            this.isRunning = true;
            this.isPaused = false;
            this.lastTimestamp = performance.now();
            this.fpsTimer = performance.now();
            this.frameCount = 0;
            this.rafId = requestAnimationFrame(this._boundLoop);
        }

        stop() {
            if (!this.isRunning) return;
            this.isRunning = false;
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
        }

        pause() {
            this.isPaused = true;
        }

        resume() {
            if (!this.isRunning) {
                this.start();
                return;
            }
            this.isPaused = false;
            this.lastTimestamp = performance.now();
        }

        togglePause() {
            if (this.isPaused) {
                this.resume();
            } else {
                this.pause();
            }
            return this.isPaused;
        }

        _loop(timestamp) {
            if (!this.isRunning) return;

            // Compute elapsed seconds
            let dt = (timestamp - this.lastTimestamp) / 1000;
            this.lastTimestamp = timestamp;

            // Clamp abnormal frame spikes
            if (dt > this.maxDeltaTime) {
                dt = this.maxDeltaTime;
            }
            this.currentDeltaTime = dt;

            // Update FPS tracker
            this.frameCount++;
            if (timestamp - this.fpsTimer >= 500) {
                this.fps = Math.round((this.frameCount * 1000) / (timestamp - this.fpsTimer));
                this.frameCount = 0;
                this.fpsTimer = timestamp;
            }

            // Execute game update cycle unless paused
            if (!this.isPaused) {
                this.updateFn(dt);
            }

            // Always execute render cycle (allows paused overlay animation or crisp pause frame)
            this.renderFn(dt);

            this.rafId = requestAnimationFrame(this._boundLoop);
        }
    }

    window.CobaltTheodolite.GameLoop = GameLoop;
})(window);
