/* Cobalt Mine - Main Game Controller & Architecture Orchestrator
 * Integrates Renderer, GameLoop, InputManager, AssetManager, StateManager, and LevelManager.
 * Runs locally in any browser with zero build steps or external dependencies.
 */
(function(window) {
    'use strict';

    window.CobaltMine = window.CobaltMine || {};

    class CobaltMineApp {
        constructor() {
            this.canvas = document.getElementById('gameCanvas');
            if (!this.canvas) {
                throw new Error('CobaltMineApp: Canvas element #gameCanvas not found.');
            }

            // Core Engine Systems
            this.assetManager = new window.CobaltMine.AssetManager();
            this.renderer = new window.CobaltMine.Renderer(this.canvas, 960, 540);
            this.input = new window.CobaltMine.InputManager();
            this.stateManager = new window.CobaltMine.StateManager();

            // Connect input coordinate conversion with renderer virtual resolution
            this.input.setCoordinateConverter((clientX, clientY) => {
                return this.renderer.screenToVirtual(clientX, clientY);
            });

            // Level Manager
            this.levelManager = new window.CobaltMine.LevelManager(this.assetManager, this.renderer);

            // Game Loop
            this.loop = new window.CobaltMine.GameLoop(
                (dt) => this.update(dt),
                (dt) => this.render(dt)
            );

            // Debug & Metrics flags
            this.debugMode = true;

            // DOM UI Elements
            this.ui = {
                fpsDisplay: document.getElementById('fpsValue'),
                stateDisplay: document.getElementById('stateValue'),
                levelNameDisplay: document.getElementById('levelNameValue'),
                depthDisplay: document.getElementById('depthValue'),
                cobaltDisplay: document.getElementById('cobaltValue'),
                menuOverlay: document.getElementById('menuOverlay'),
                pauseOverlay: document.getElementById('pauseOverlay'),
                levelSelectOverlay: document.getElementById('levelSelectOverlay'),
                debugPanel: document.getElementById('debugPanel'),
                btnStart: document.getElementById('btnStart'),
                btnLevelSelect: document.getElementById('btnLevelSelect'),
                btnResume: document.getElementById('btnResume'),
                btnRestart: document.getElementById('btnRestart'),
                btnQuitToMenu: document.getElementById('btnQuitToMenu'),
                btnToggleDebug: document.getElementById('btnToggleDebug'),
                btnFullscreen: document.getElementById('btnFullscreen')
            };

            this.init();
        }

        init() {
            console.log('%c COBALT MINE %c Engine Architecture Initializing...', 'background: #00f0ff; color: #000; font-weight: bold; padding: 2px 4px;', 'color: #00f0ff;');

            // 1. Initialize Asset Pipeline (Procedural textures created immediately)
            this.assetManager.createProceduralSprites();

            // 2. Setup State Machine
            this._setupStates();

            // 3. Setup UI & Event Handlers
            this._setupUIEvents();

            // 4. Center camera on level
            this._centerCameraOnCurrentLevel();

            // 5. Start in MENU state
            this.stateManager.changeState(window.CobaltMine.GameStates.MENU);

            // 6. Start the Game Loop
            this.loop.start();

            console.log('CobaltMineApp: Initialized successfully. Ready for gameplay implementation.');
        }

        _setupStates() {
            const States = window.CobaltMine.GameStates;

            // BOOT STATE
            this.stateManager.registerState(States.BOOT, {
                onEnter: () => {
                    this._updateUIDisplay();
                }
            });

            // MAIN MENU STATE
            this.stateManager.registerState(States.MENU, {
                onEnter: () => {
                    this._showOverlay('menuOverlay');
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('menuOverlay');
                },
                update: (dt) => {
                    // Slowly drift camera across the cavern background for aesthetic showcase
                    this.renderer.camera.targetX = 60 + Math.sin(performance.now() / 2000) * 40;
                    this.renderer.camera.targetY = 20 + Math.cos(performance.now() / 2400) * 20;
                }
            });

            // LEVEL SELECT STATE
            this.stateManager.registerState(States.LEVEL_SELECT, {
                onEnter: () => {
                    this._showOverlay('levelSelectOverlay');
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('levelSelectOverlay');
                }
            });

            // PLAYING STATE (Architecture Staging)
            this.stateManager.registerState(States.PLAYING, {
                onEnter: () => {
                    this._hideAllOverlays();
                    this._centerCameraOnCurrentLevel();
                    this._updateUIDisplay();
                },
                update: (dt) => {
                    // Check Pause hotkey
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.PAUSED);
                        return;
                    }

                    // Check Debug toggle hotkey
                    if (this.input.isActionJustPressed('debug')) {
                        this.toggleDebug();
                    }

                    // Keep camera centered near spawn point
                    const spawn = this.levelManager.getPlayerSpawn();
                    this.renderer.camera.targetX = Math.max(0, spawn.x - this.renderer.virtualWidth / 3);
                    this.renderer.camera.targetY = Math.max(0, spawn.y - this.renderer.virtualHeight / 2);
                }
            });

            // PAUSED STATE
            this.stateManager.registerState(States.PAUSED, {
                onEnter: () => {
                    this._showOverlay('pauseOverlay');
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('pauseOverlay');
                },
                update: (dt) => {
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.PLAYING);
                    }
                }
            });
        }

        _setupUIEvents() {
            // First interaction unlocks Web Audio API
            const unlockAudio = () => {
                this.assetManager.unlockAudio();
                window.removeEventListener('pointerdown', unlockAudio);
                window.removeEventListener('keydown', unlockAudio);
            };
            window.addEventListener('pointerdown', unlockAudio);
            window.addEventListener('keydown', unlockAudio);

            // UI Button Bindings
            if (this.ui.btnStart) {
                this.ui.btnStart.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltMine.GameStates.PLAYING);
                });
            }

            if (this.ui.btnLevelSelect) {
                this.ui.btnLevelSelect.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltMine.GameStates.LEVEL_SELECT);
                });
            }

            if (this.ui.btnResume) {
                this.ui.btnResume.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltMine.GameStates.PLAYING);
                });
            }

            if (this.ui.btnRestart) {
                this.ui.btnRestart.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.levelManager.restartLevel();
                    this._centerCameraOnCurrentLevel();
                    this.stateManager.changeState(window.CobaltMine.GameStates.PLAYING);
                });
            }

            if (this.ui.btnQuitToMenu) {
                this.ui.btnQuitToMenu.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltMine.GameStates.MENU);
                });
            }

            if (this.ui.btnToggleDebug) {
                this.ui.btnToggleDebug.addEventListener('click', () => {
                    this.toggleDebug();
                });
            }

            if (this.ui.btnFullscreen) {
                this.ui.btnFullscreen.addEventListener('click', () => {
                    this.toggleFullscreen();
                });
            }

            // Level Card Selector Clicks
            document.querySelectorAll('.level-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    const levelId = parseInt(card.getAttribute('data-level-id'), 10);
                    if (levelId) {
                        this.assetManager.playSynthesizedSound('level_transition');
                        this.loadLevel(levelId);
                        this.stateManager.changeState(window.CobaltMine.GameStates.PLAYING);
                    }
                });
            });

            // Back to menu from Level Select
            const btnBackMenu = document.getElementById('btnBackToMenu');
            if (btnBackMenu) {
                btnBackMenu.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltMine.GameStates.MENU);
                });
            }
        }

        loadLevel(levelId) {
            const success = this.levelManager.loadLevel(levelId);
            if (success) {
                this._centerCameraOnCurrentLevel();
                this._updateUIDisplay();
                // Trigger subtle screen shake on elevator transition
                this.renderer.triggerShake(4, 0.2);
            }
            return success;
        }

        _centerCameraOnCurrentLevel() {
            const spawn = this.levelManager.getPlayerSpawn();
            this.renderer.camera.x = Math.max(0, spawn.x - this.renderer.virtualWidth / 3);
            this.renderer.camera.y = Math.max(0, spawn.y - this.renderer.virtualHeight / 2);
            this.renderer.camera.targetX = this.renderer.camera.x;
            this.renderer.camera.targetY = this.renderer.camera.y;
        }

        toggleDebug() {
            this.debugMode = !this.debugMode;
            if (this.ui.debugPanel) {
                this.ui.debugPanel.classList.toggle('hidden', !this.debugMode);
            }
            this.assetManager.playSynthesizedSound('ui_click');
        }

        toggleFullscreen() {
            const container = document.getElementById('gameContainer') || document.body;
            if (!document.fullscreenElement) {
                container.requestFullscreen().catch(err => console.warn(err));
            } else {
                document.exitFullscreen().catch(err => console.warn(err));
            }
        }

        _showOverlay(id) {
            this._hideAllOverlays();
            const el = this.ui[id] || document.getElementById(id);
            if (el) el.classList.remove('hidden');
        }

        _hideOverlay(id) {
            const el = this.ui[id] || document.getElementById(id);
            if (el) el.classList.add('hidden');
        }

        _hideAllOverlays() {
            ['menuOverlay', 'pauseOverlay', 'levelSelectOverlay'].forEach(id => {
                this._hideOverlay(id);
            });
        }

        _updateUIDisplay() {
            const currentLevel = this.levelManager.getCurrentLevelData();
            if (this.ui.stateDisplay) {
                this.ui.stateDisplay.textContent = this.stateManager.currentState || 'NONE';
            }
            if (this.ui.levelNameDisplay && currentLevel) {
                this.ui.levelNameDisplay.textContent = `L${currentLevel.id}: ${currentLevel.name}`;
            }
            if (this.ui.depthDisplay && currentLevel) {
                this.ui.depthDisplay.textContent = currentLevel.depth;
            }
            if (this.ui.cobaltDisplay && currentLevel) {
                this.ui.cobaltDisplay.textContent = `${this.levelManager.cobaltCollected}/${currentLevel.stats.totalCobaltNodes} Seams`;
            }

            // Highlight active level card
            document.querySelectorAll('.level-card').forEach(card => {
                const cardLvl = parseInt(card.getAttribute('data-level-id'), 10);
                card.classList.toggle('active', cardLvl === this.levelManager.currentLevelId);
            });
        }

        update(dt) {
            // 1. Update Camera
            this.renderer.updateCamera(dt);

            // 2. Delegate to active state
            this.stateManager.update(dt);

            // 3. Update HUD FPS indicator
            if (this.ui.fpsDisplay) {
                this.ui.fpsDisplay.textContent = this.loop.fps;
            }

            // 4. Clear input frame buffer
            this.input.endFrame();
        }

        render(dt) {
            const renderer = this.renderer;

            // 1. Clear & Prepare Canvas
            renderer.beginFrame();

            // 2. World Space Rendering with Camera Translation
            renderer.beginWorld();

            // Render current level geometry, veins, hazards, and portals
            this.levelManager.render(renderer, dt);

            // Allow active state to inject custom world drawing
            this.stateManager.render(dt);

            renderer.endWorld();

            // 3. Render In-Canvas Screen Space Overlay (e.g. Debug Grid / Info)
            if (this.debugMode) {
                this._renderDebugOverlay(renderer);
            }

            // 4. Conclude Frame
            renderer.endFrame();
        }

        _renderDebugOverlay(renderer) {
            const ctx = renderer.ctx;
            const currentLevel = this.levelManager.getCurrentLevelData();

            ctx.save();
            // Semi-transparent status bar at canvas top
            ctx.fillStyle = 'rgba(5, 10, 20, 0.75)';
            ctx.fillRect(8, 8, 330, 84);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 1;
            ctx.strokeRect(8.5, 8.5, 330, 84);

            renderer.drawText(`ENGINE STATUS: ONLINE`, 16, 14, 'bold 12px monospace', '#00f0ff');
            renderer.drawText(`FPS: ${this.loop.fps} | DT: ${(this.loop.currentDeltaTime * 1000).toFixed(1)}ms`, 16, 30, '11px monospace', '#ffffff');
            renderer.drawText(`STATE: ${this.stateManager.currentState} | LEVEL: ${this.levelManager.currentLevelId}/3`, 16, 46, '11px monospace', '#ffd166');
            renderer.drawText(`MOUSE VIRTUAL: (${Math.round(this.input.mouse.x)}, ${Math.round(this.input.mouse.y)})`, 16, 62, '11px monospace', '#a0c4ff');
            renderer.drawText(`CONTROLS: [Esc] Pause | [F3/B] Toggle Debug`, 16, 76, '10px monospace', '#888888');
            ctx.restore();
        }
    }

    // Expose application to window when DOM is ready
    window.addEventListener('DOMContentLoaded', () => {
        window.CobaltMineGame = new CobaltMineApp();
    });

    window.CobaltMine.CobaltMineApp = CobaltMineApp;
})(window);
