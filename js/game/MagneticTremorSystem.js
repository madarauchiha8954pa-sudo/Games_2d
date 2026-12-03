/* Cobalt Theodolite - Magnetic Tremor Cycle
 * Gives active magnetic surges a visible warning window before affecting ore.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class MagneticTremorSystem {
        constructor() {
            this.enabled = false;
            this.phase = 'idle';
            this.timer = 0;
            this.activeElapsed = 0;
            this.interval = 14;
            this.warningDuration = 3;
            this.activeDuration = 1.5;
            this.oreDisplacement = 4;
            this.nextSurgeSecured = false;
            this.activeSurgeSecured = false;
        }

        loadLevel(level) {
            const config = level && level.magneticTremorSettings ?
                level.magneticTremorSettings : {};
            this.enabled = Boolean(level && level.magneticTremors);
            this.interval = config.interval === undefined ? 14 : config.interval;
            this.warningDuration = config.warningDuration === undefined ? 3 : config.warningDuration;
            this.activeDuration = config.activeDuration === undefined ? 1.5 : config.activeDuration;
            this.oreDisplacement = config.oreDisplacement === undefined ? 4 : config.oreDisplacement;
            if (![this.interval, this.warningDuration, this.activeDuration, this.oreDisplacement]
                .every(Number.isFinite) || this.interval <= 0 || this.warningDuration <= 0 ||
                this.activeDuration <= 0 || this.oreDisplacement < 0) {
                throw new RangeError('MagneticTremorSystem: tremor timing and displacement must be valid.');
            }
            this.phase = 'idle';
            this.timer = this.interval;
            this.activeElapsed = 0;
            this.nextSurgeSecured = false;
            this.activeSurgeSecured = false;
        }

        update(dt) {
            if (!this.enabled || !Number.isFinite(dt) || dt <= 0) return false;
            const frameTime = Math.min(dt, 0.1);
            if (this.phase === 'active') this.activeElapsed += frameTime;
            this.timer = Math.max(0, this.timer - frameTime);
            if (this.timer > 0) return false;

            if (this.phase === 'idle') {
                this.phase = 'warning';
                this.timer = this.warningDuration;
                return false;
            }
            if (this.phase === 'warning') {
                this.phase = 'active';
                this.timer = this.activeDuration;
                this.activeElapsed = 0;
                this.activeSurgeSecured = this.nextSurgeSecured;
                this.nextSurgeSecured = false;
                return true;
            }

            this.phase = 'idle';
            this.timer = this.interval;
            this.activeElapsed = 0;
            this.activeSurgeSecured = false;
            return false;
        }

        secureNextSurge() {
            if (!this.enabled || this.phase !== 'warning' || this.nextSurgeSecured) return false;
            this.nextSurgeSecured = true;
            return true;
        }

        isActive() {
            return this.enabled && this.phase === 'active';
        }

        isSurgeSecured() {
            return this.isActive() && this.activeSurgeSecured;
        }

        getOreOffset(oreIndex) {
            if (!this.isActive() || this.activeSurgeSecured) return { x: 0, y: 0 };
            const seed = Number.isFinite(oreIndex) ? oreIndex * 0.73 : 0;
            return {
                x: Math.sin(this.activeElapsed * 9 + seed) * this.oreDisplacement,
                y: Math.cos(this.activeElapsed * 7 + seed) * this.oreDisplacement
            };
        }

        getStatus() {
            if (!this.enabled) return '';
            if (this.phase === 'warning') {
                return this.nextSurgeSecured
                    ? `FEED SECURED - SURGE IN ${this.timer.toFixed(1)}s`
                    : `MAGNETIC SURGE IN ${this.timer.toFixed(1)}s - PRESS SPACE TO SECURE FEED`;
            }
            if (this.phase === 'active') {
                return this.activeSurgeSecured
                    ? 'MAGNETIC SURGE ACTIVE - FEED SECURED'
                    : 'MAGNETIC SURGE ACTIVE - FEED AT RISK';
            }
            return `NEXT MAGNETIC SURGE IN ${Math.ceil(this.timer)}s`;
        }
    }

    window.CobaltTheodolite.MagneticTremorSystem = MagneticTremorSystem;
})(window);
