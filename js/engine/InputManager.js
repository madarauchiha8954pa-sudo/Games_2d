/* Cobalt Theodolite - Input Manager
 * Manages keyboard, mouse, and action mapping with coordinate conversion
 * for responsive virtual canvas resolution.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class InputManager {
        constructor() {
            this.gameCanvas = document.getElementById('gameCanvas');
            this.keysDown = new Set();
            this.keysJustPressed = new Set();
            this.keysJustReleased = new Set();

            this.mouse = {
                x: 0,
                y: 0,
                worldX: 0,
                worldY: 0,
                isDown: false,
                justClicked: false,
                rightDown: false
            };

            // Virtual resolution scaler reference
            this.coordinateConverter = null;

            // Standard Action Mappings
            this.actions = {
                move_left: ['ArrowLeft', 'KeyA'],
                move_right: ['ArrowRight', 'KeyD'],
                move_up: ['ArrowUp', 'KeyW'],
                move_down: ['ArrowDown', 'KeyS'],
                aim_left: ['ArrowLeft', 'KeyA'],
                aim_right: ['ArrowRight', 'KeyD'],
                jump: ['Space', 'KeyW', 'ArrowUp'],
                stabilize: ['Space'],
                interact: ['KeyE', 'KeyF'],
                pause: ['Escape', 'KeyP'],
                debug: ['F3', 'KeyB']
            };

            this._initListeners();
        }

        setCoordinateConverter(fn) {
            this.coordinateConverter = fn;
        }

        _initListeners() {
            window.addEventListener('keydown', (e) => {
                // Prevent scrolling on space / arrow keys when focused on game
                if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                    if (document.activeElement === document.body || document.activeElement.tagName === 'CANVAS') {
                        e.preventDefault();
                    }
                }

                if (!this.keysDown.has(e.code)) {
                    this.keysJustPressed.add(e.code);
                }
                this.keysDown.add(e.code);
            });

            window.addEventListener('keyup', (e) => {
                this.keysDown.delete(e.code);
                this.keysJustReleased.add(e.code);
            });

            window.addEventListener('mousemove', (e) => {
                if (this.coordinateConverter) {
                    const virtual = this.coordinateConverter(e.clientX, e.clientY);
                    this.mouse.x = virtual.x;
                    this.mouse.y = virtual.y;
                    this.mouse.worldX = virtual.worldX;
                    this.mouse.worldY = virtual.worldY;
                } else {
                    this.mouse.x = e.clientX;
                    this.mouse.y = e.clientY;
                    this.mouse.worldX = e.clientX;
                    this.mouse.worldY = e.clientY;
                }
            });

            window.addEventListener('mousedown', (e) => {
                if (e.button === 0) {
                    this.mouse.isDown = true;
                    this.mouse.justClicked = e.target === this.gameCanvas;
                } else if (e.button === 2) {
                    this.mouse.rightDown = true;
                }
            });

            window.addEventListener('mouseup', (e) => {
                if (e.button === 0) {
                    this.mouse.isDown = false;
                } else if (e.button === 2) {
                    this.mouse.rightDown = false;
                }
            });

            // Reset keys if window loses focus
            window.addEventListener('blur', () => {
                this.keysDown.clear();
                this.keysJustPressed.clear();
                this.keysJustReleased.clear();
                this.mouse.isDown = false;
            });
        }

        /**
         * Check if key code is actively held
         */
        isKeyDown(code) {
            return this.keysDown.has(code);
        }

        /**
         * Check if key code was pressed this exact frame
         */
        isKeyJustPressed(code) {
            return this.keysJustPressed.has(code);
        }

        /**
         * Check if semantic action is active (e.g., 'move_left')
         */
        isActionActive(actionName) {
            const mapped = this.actions[actionName];
            if (!mapped) return false;
            return mapped.some(code => this.keysDown.has(code));
        }

        /**
         * Check if semantic action was just triggered this frame
         */
        isActionJustPressed(actionName) {
            const mapped = this.actions[actionName];
            if (!mapped) return false;
            return mapped.some(code => this.keysJustPressed.has(code));
        }

        /**
         * Call at the end of each game frame to clear single-frame states
         */
        endFrame() {
            this.keysJustPressed.clear();
            this.keysJustReleased.clear();
            this.mouse.justClicked = false;
        }
    }

    window.CobaltTheodolite.InputManager = InputManager;
})(window);
