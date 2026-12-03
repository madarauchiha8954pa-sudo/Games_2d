/* Cobalt Theodolite - Main Game Controller & Architecture Orchestrator
 * Comprehensive multi-screen state transitions, level locking & prerequisites,
 * industrial underground UI controls, settings persistence, and WebAudio integration.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class CobaltTheodoliteApp {
        constructor() {
            this.canvas = document.getElementById('gameCanvas');
            if (!this.canvas) {
                throw new Error('CobaltTheodoliteApp: Canvas element #gameCanvas not found.');
            }

            // Core Engine Systems
            this.assetManager = new window.CobaltTheodolite.AssetManager();
            this.renderer = new window.CobaltTheodolite.Renderer(this.canvas, 960, 540);
            this.cameraPanOffsetX = 0;
            this.input = new window.CobaltTheodolite.InputManager();
            this.gameState = new window.CobaltTheodolite.GameState();
            this.stateManager = new window.CobaltTheodolite.StateManager(this.gameState);
            this.physics = new window.CobaltTheodolite.PhysicsSystem();

            // Connect input coordinate conversion with renderer virtual resolution
            this.input.setCoordinateConverter((clientX, clientY) => {
                return this.renderer.screenToVirtual(clientX, clientY);
            });

            // Level Manager with Progression System
            this.levelManager = new window.CobaltTheodolite.LevelManager(this.assetManager, this.renderer, this.gameState);
            this.theodoliteSystem = new window.CobaltTheodolite.TheodoliteSystem(
                this.input,
                this.renderer,
                this.gameState
            );
            this.theodoliteSystem.loadStations(this.levelManager.getCurrentLevelData().theodolites || []);
            this.magneticTremorSystem = new window.CobaltTheodolite.MagneticTremorSystem();
            this.magneticTremorSystem.loadLevel(this.levelManager.getCurrentLevelData());
            this.oreTransportSystem = new window.CobaltTheodolite.OreTransportSystem(
                this.physics,
                this.theodoliteSystem,
                this.gameState,
                () => {
                    this.levelManager.cobaltCollected++;
                    this._updateUIDisplay();
                }
            );
            this.oreTransportSystem.setTremorSystem(this.magneticTremorSystem);
            this.oreTransportSystem.loadLevel(this.levelManager.getCurrentLevelData());
            this.tutorialSystem = new window.CobaltTheodolite.TutorialSystem(
                this.gameState,
                this.theodoliteSystem
            );
            this.tutorialSystem.loadLevel(this.levelManager.getCurrentLevelData());

            // Settings & Configuration state
            this.settings = {
                sfxVolume: 0.8,
                ambientVolume: 0.5,
                screenShake: true,
                scanlines: false
            };
            this._loadSettings();

            // Game Loop
            this.loop = new window.CobaltTheodolite.GameLoop(
                (dt) => this.update(dt),
                (dt) => this.render(dt)
            );

            // Debug & Metrics flags
            this.debugMode = false;

            // DOM UI Elements
            this.ui = {
                // Top HUD
                fpsDisplay: document.getElementById('fpsValue'),
                stateDisplay: document.getElementById('stateValue'),
                levelNameDisplay: document.getElementById('levelNameValue'),
                depthDisplay: document.getElementById('depthValue'),
                cobaltDisplay: document.getElementById('cobaltValue'),
                cobaltLabel: document.getElementById('cobaltLabel'),
                scanlineFilter: document.getElementById('scanlineFilter'),
                gameplayHud: document.getElementById('gameplayHud'),
                gameplayHudHeading: document.querySelector('.gameplay-hud-heading'),
                connectionObjective: document.getElementById('connectionObjective'),
                deliveryObjective: document.getElementById('deliveryObjective'),
                oreProgress: document.getElementById('oreProgress'),
                stationStatus: document.getElementById('stationStatus'),
                gameplayFeedback: document.getElementById('gameplayFeedback'),
                tremorStatus: document.getElementById('tremorStatus'),
                tutorialPanel: document.getElementById('tutorialPanel'),
                tutorialStep: document.getElementById('tutorialStep'),
                tutorialText: document.getElementById('tutorialText'),
                btnDismissTutorial: document.getElementById('btnDismissTutorial'),

                // Overlays
                menuOverlay: document.getElementById('menuOverlay'),
                levelSelectOverlay: document.getElementById('levelSelectOverlay'),
                instructionsOverlay: document.getElementById('instructionsOverlay'),
                settingsOverlay: document.getElementById('settingsOverlay'),
                creditsOverlay: document.getElementById('creditsOverlay'),
                pauseOverlay: document.getElementById('pauseOverlay'),
                debugPanel: document.getElementById('debugPanel'),
                debugClearanceVal: document.getElementById('debugClearanceVal'),
                levelFailedOverlay: document.getElementById('levelFailedOverlay'),
                failureBadge: document.getElementById('failureBadge'),
                failureDescription: document.getElementById('failureDescription'),
                failureStats: document.getElementById('failureStats'),
                btnRetryAfterFailure: document.getElementById('btnRetryAfterFailure'),
                btnFailureToMenu: document.getElementById('btnFailureToMenu'),

                // Main Menu Action Buttons
                btnPlay: document.getElementById('btnPlay'),
                btnLevelSelect: document.getElementById('btnLevelSelect'),
                btnInstructions: document.getElementById('btnInstructions'),
                btnSettings: document.getElementById('btnSettings'),
                btnCredits: document.getElementById('btnCredits'),
                playLevelSubtitle: document.getElementById('playLevelSubtitle'),
                menuClearanceTag: document.getElementById('menuClearanceTag'),

                // Level Select Screen
                clearanceText: document.getElementById('clearanceText'),
                btnBackFromLevelSelect: document.getElementById('btnBackFromLevelSelect'),
                btnCheatUnlockAll: document.getElementById('btnCheatUnlockAll'),
                btnCheatResetProgress: document.getElementById('btnCheatResetProgress'),

                // Instructions Screen
                btnBackFromInstructions: document.getElementById('btnBackFromInstructions'),

                // Settings Screen
                sliderSfxVolume: document.getElementById('sliderSfxVolume'),
                sfxVolLabel: document.getElementById('sfxVolLabel'),
                sliderAmbientVolume: document.getElementById('sliderAmbientVolume'),
                ambientVolLabel: document.getElementById('ambientVolLabel'),
                toggleScreenShake: document.getElementById('toggleScreenShake'),
                toggleScanlines: document.getElementById('toggleScanlines'),
                btnResetSaveData: document.getElementById('btnResetSaveData'),
                btnSettingsUnlockAll: document.getElementById('btnSettingsUnlockAll'),
                btnBackFromSettings: document.getElementById('btnBackFromSettings'),

                // Credits Screen
                btnBackFromCredits: document.getElementById('btnBackFromCredits'),

                // Pause Screen
                btnResume: document.getElementById('btnResume'),
                btnPauseLevelSelect: document.getElementById('btnPauseLevelSelect'),
                btnRestart: document.getElementById('btnRestart'),
                btnQuitToMenu: document.getElementById('btnQuitToMenu'),
                levelCompleteOverlay: document.getElementById('levelCompleteOverlay'),
                completionBadge: document.getElementById('completionBadge'),
                completionTitle: document.getElementById('completionTitle'),
                completionDescription: document.getElementById('completionDescription'),
                completionStats: document.getElementById('completionStats'),
                btnContinueAfterLevel: document.getElementById('btnContinueAfterLevel'),
                btnCompletionToMenu: document.getElementById('btnCompletionToMenu'),

                // HUD Bar Actions
                btnToggleDebug: document.getElementById('btnToggleDebug'),
                btnFullscreen: document.getElementById('btnFullscreen')
            };

            this.init();
        }

        init() {
            console.log('%c COBALT THEODOLITE %c Underground Industrial Engine Initializing...', 'background: #00f0ff; color: #000; font-weight: bold; padding: 2px 4px;', 'color: #00f0ff;');

            // 1. Initialize Asset Pipeline (Procedural textures created immediately)
            this.assetManager.createProceduralSprites();
            this.assetManager.setSfxVolume(this.settings.sfxVolume);
            this.assetManager.setAmbientVolume(this.settings.ambientVolume);

            // 2. Setup State Machine
            this._setupStates();

            // 3. Setup UI & Event Handlers
            this._setupUIEvents();

            // 4. Center camera on level
            this._centerCameraOnCurrentLevel();

            // 5. Apply loaded visual settings
            this._applySettingsToUI();

            // 6. Start in MENU state
            this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);

            // 7. Start the Game Loop
            this.loop.start();

            console.log('CobaltTheodoliteApp: Initialized successfully with complete multi-screen navigation.');
        }

        _loadSettings() {
            try {
                const saved = localStorage.getItem('cobalt_mine_settings_v1');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    this.settings = Object.assign(this.settings, parsed);
                }
            } catch (e) {
                console.warn('CobaltTheodoliteApp: Could not load saved settings.', e);
            }
        }

        _saveSettings() {
            try {
                localStorage.setItem('cobalt_mine_settings_v1', JSON.stringify(this.settings));
            } catch (e) {
                console.warn('CobaltTheodoliteApp: Could not save settings.', e);
            }
        }

        _applySettingsToUI() {
            if (this.ui.sliderSfxVolume) {
                this.ui.sliderSfxVolume.value = Math.round(this.settings.sfxVolume * 100);
            }
            if (this.ui.sfxVolLabel) {
                this.ui.sfxVolLabel.textContent = `${Math.round(this.settings.sfxVolume * 100)}%`;
            }
            if (this.ui.sliderAmbientVolume) {
                this.ui.sliderAmbientVolume.value = Math.round(this.settings.ambientVolume * 100);
            }
            if (this.ui.ambientVolLabel) {
                this.ui.ambientVolLabel.textContent = `${Math.round(this.settings.ambientVolume * 100)}%`;
            }
            if (this.ui.toggleScreenShake) {
                this.ui.toggleScreenShake.checked = this.settings.screenShake;
            }
            if (this.ui.toggleScanlines) {
                this.ui.toggleScanlines.checked = this.settings.scanlines;
            }
            if (this.ui.scanlineFilter) {
                this.ui.scanlineFilter.classList.toggle('hidden', !this.settings.scanlines);
            }
        }

        _setupStates() {
            const States = window.CobaltTheodolite.GameStates;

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
                    // Slowly drift camera across cavern background for atmospheric showcase
                    this.renderer.camera.targetX = 60 + Math.sin(performance.now() / 2000) * 40;
                    this.renderer.camera.targetY = 20 + Math.cos(performance.now() / 2400) * 20;
                }
            });

            // LEVEL SELECTION STATE
            this.stateManager.registerState(States.LEVEL_SELECT, {
                onEnter: () => {
                    this._showOverlay('levelSelectOverlay');
                    this._refreshLevelSelectUI();
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('levelSelectOverlay');
                },
                update: (dt) => {
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.MENU);
                    }
                }
            });

            // INSTRUCTIONS & FIELD MANUAL STATE
            this.stateManager.registerState(States.INSTRUCTIONS, {
                onEnter: () => {
                    this._showOverlay('instructionsOverlay');
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('instructionsOverlay');
                },
                update: (dt) => {
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.MENU);
                    }
                }
            });

            // SETTINGS & CONFIGURATION STATE
            this.stateManager.registerState(States.SETTINGS, {
                onEnter: () => {
                    this._showOverlay('settingsOverlay');
                    this._applySettingsToUI();
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('settingsOverlay');
                },
                update: (dt) => {
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.MENU);
                    }
                }
            });

            // CREDITS STATE
            this.stateManager.registerState(States.CREDITS, {
                onEnter: () => {
                    this._showOverlay('creditsOverlay');
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('creditsOverlay');
                },
                update: (dt) => {
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.MENU);
                    }
                }
            });

            // PLAYING STATE (Architecture Staging)
            this.stateManager.registerState(States.PLAYING, {
                onEnter: () => {
                    this.input.mouse.justClicked = false;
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

                    if (this.input.isActionJustPressed('stabilize')) {
                        this.magneticTremorSystem.secureNextSurge();
                    }
                    const tremorStarted = this.magneticTremorSystem.update(dt);
                    if (tremorStarted && this.settings.screenShake) {
                        this.renderer.triggerShake(4, 0.3);
                    }
                    this.theodoliteSystem.update(dt);
                    this.oreTransportSystem.update(dt);
                    this.tutorialSystem.update(dt);
                    if (this.gameState.areObjectivesFailed()) {
                        this.stateManager.changeState(States.LEVEL_FAILED);
                        return;
                    }
                    if (this.gameState.areObjectivesComplete()) {
                        this.levelManager.completeCurrentLevel();
                        this.stateManager.changeState(States.LEVEL_COMPLETE);
                        return;
                    }

                    this._updateCameraPan(dt);
                    const cameraTarget = this._getCameraTargetForCurrentLevel();
                    this.renderer.camera.targetX = cameraTarget.x;
                    this.renderer.camera.targetY = cameraTarget.y;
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

            this.stateManager.registerState(States.LEVEL_COMPLETE, {
                onEnter: () => {
                    this._showOverlay('levelCompleteOverlay');
                    this._refreshLevelSelectUI();
                    this._updateUIDisplay();
                    const level = this.levelManager.getCurrentLevelData();
                    if (this.ui.completionBadge) {
                        this.ui.completionBadge.textContent =
                            `SHAFT ${String(level.id).padStart(2, '0')} SECURED`;
                    }
                    if (this.ui.completionTitle) {
                        this.ui.completionTitle.textContent = level.id === 3
                            ? 'THREE-CHUTE EXTRACTION SECURED'
                            : level.id === 2 ? 'SUPPLY NETWORK STABLE' : 'CONNECTION COMPLETE';
                    }
                    if (this.ui.completionDescription) {
                        this.ui.completionDescription.textContent = level.id === 3
                            ? 'All three destination quotas are filled. The deep supply network is secured.'
                            : level.id === 2
                                ? 'Both cobalt output quotas are filled and the extraction network is online.'
                                : 'The laser viaduct is stable and the cobalt shipment reached the output chute.';
                    }
                    if (this.ui.completionStats) {
                        const objectives = this.gameState.objectives;
                        const outputProgress = this.oreTransportSystem.getOutputProgress();
                        const outputSummary = outputProgress.length > 1
                            ? outputProgress.map(output =>
                                `${output.label} ${output.delivered}/${output.quota}`
                            ).join(' · ')
                            : `${objectives.oreDelivered}/${objectives.oreRequired} cobalt delivered`;
                        this.ui.completionStats.textContent = `Viaduct online · ${outputSummary}`;
                    }
                },
                onExit: () => {
                    this._hideOverlay('levelCompleteOverlay');
                },
                update: () => {
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.MENU);
                    }
                }
            });

            this.stateManager.registerState(States.LEVEL_FAILED, {
                onEnter: () => {
                    this._showOverlay('levelFailedOverlay');
                    const level = this.levelManager.getCurrentLevelData();
                    if (this.ui.failureBadge) {
                        this.ui.failureBadge.textContent =
                            `SHAFT ${String(level.id).padStart(2, '0')} LOST`;
                    }
                    if (this.ui.failureDescription) {
                        this.ui.failureDescription.textContent =
                            'An unprotected magnetic surge knocked cobalt from a viaduct. Secure the feed with Space during the next warning.';
                    }
                    if (this.ui.failureStats) {
                        const lost = this.gameState.objectives.oreLost || 0;
                        this.ui.failureStats.textContent =
                            `${lost} cobalt chunk${lost === 1 ? '' : 's'} lost. The output quotas cannot be met.`;
                    }
                    this._updateUIDisplay();
                },
                onExit: () => {
                    this._hideOverlay('levelFailedOverlay');
                },
                update: () => {
                    if (this.input.isActionJustPressed('pause')) {
                        this.stateManager.changeState(States.MENU);
                    }
                }
            });
        }

        _setupUIEvents() {
            // First interaction unlocks Web Audio API and starts subterranean hum
            const unlockAudio = () => {
                this.assetManager.unlockAudio();
                if (this.settings.ambientVolume > 0) {
                    this.assetManager.startSubterraneanAmbience();
                }
                window.removeEventListener('pointerdown', unlockAudio);
                window.removeEventListener('keydown', unlockAudio);
            };
            window.addEventListener('pointerdown', unlockAudio);
            window.addEventListener('keydown', unlockAudio);

            // Add audio hover feedback to all buttons
            document.querySelectorAll('button, .level-card').forEach(btn => {
                btn.addEventListener('mouseenter', () => {
                    if (!btn.disabled && !btn.classList.contains('locked')) {
                        this.assetManager.playSynthesizedSound('ui_hover');
                    }
                });
            });

            // 1. MAIN MENU BUTTONS
            if (this.ui.btnPlay) {
                this.ui.btnPlay.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    // Launch current selected or highest unlocked level
                    const targetLevel = this.levelManager.currentLevelId || 1;
                    this.loadLevel(targetLevel);
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.PLAYING);
                });
            }

            if (this.ui.btnLevelSelect) {
                this.ui.btnLevelSelect.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.LEVEL_SELECT);
                });
            }

            if (this.ui.btnInstructions) {
                this.ui.btnInstructions.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.INSTRUCTIONS);
                });
            }

            if (this.ui.btnSettings) {
                this.ui.btnSettings.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.SETTINGS);
                });
            }

            if (this.ui.btnCredits) {
                this.ui.btnCredits.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.CREDITS);
                });
            }

            // 2. LEVEL SELECTION SCREEN EVENTS
            if (this.ui.btnBackFromLevelSelect) {
                this.ui.btnBackFromLevelSelect.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_back');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);
                });
            }

            // Level Card Clicks (Shafts 1, 2, 3)
            document.querySelectorAll('.level-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    const levelId = parseInt(card.getAttribute('data-level-id'), 10);
                    if (!levelId) return;

                    if (!this.levelManager.isLevelUnlocked(levelId)) {
                        // Denied feedback for locked shaft
                        this.assetManager.playSynthesizedSound('ui_denied');
                        card.style.animation = 'none';
                        card.offsetHeight; // Trigger reflow
                        card.style.animation = 'modalPop 0.2s ease-in-out';
                        return;
                    }

                    this.assetManager.playSynthesizedSound('level_transition');
                    this.loadLevel(levelId);
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.PLAYING);
                });
            });

            // Developer cheat buttons for rapid testing
            if (this.ui.btnCheatUnlockAll) {
                this.ui.btnCheatUnlockAll.addEventListener('click', () => {
                    this.levelManager.unlockAllLevels();
                    this.assetManager.playSynthesizedSound('level_transition');
                    this._refreshLevelSelectUI();
                    this._updateUIDisplay();
                });
            }

            if (this.ui.btnCheatResetProgress) {
                this.ui.btnCheatResetProgress.addEventListener('click', () => {
                    this.levelManager.resetProgress();
                    this.loadLevel(1);
                    this.assetManager.playSynthesizedSound('ui_click');
                    this._refreshLevelSelectUI();
                    this._updateUIDisplay();
                });
            }

            // 3. INSTRUCTIONS BACK BUTTON
            if (this.ui.btnBackFromInstructions) {
                this.ui.btnBackFromInstructions.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_back');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);
                });
            }

            // 4. SETTINGS CONTROLS & LISTENERS
            if (this.ui.sliderSfxVolume) {
                this.ui.sliderSfxVolume.addEventListener('input', (e) => {
                    const val = parseInt(e.target.value, 10) / 100;
                    this.settings.sfxVolume = val;
                    this.assetManager.setSfxVolume(val);
                    if (this.ui.sfxVolLabel) this.ui.sfxVolLabel.textContent = `${Math.round(val * 100)}%`;
                    this._saveSettings();
                });
                this.ui.sliderSfxVolume.addEventListener('change', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                });
            }

            if (this.ui.sliderAmbientVolume) {
                this.ui.sliderAmbientVolume.addEventListener('input', (e) => {
                    const val = parseInt(e.target.value, 10) / 100;
                    this.settings.ambientVolume = val;
                    this.assetManager.setAmbientVolume(val);
                    if (this.ui.ambientVolLabel) this.ui.ambientVolLabel.textContent = `${Math.round(val * 100)}%`;
                    this._saveSettings();
                });
            }

            if (this.ui.toggleScreenShake) {
                this.ui.toggleScreenShake.addEventListener('change', (e) => {
                    this.settings.screenShake = e.target.checked;
                    this.assetManager.playSynthesizedSound('ui_click');
                    this._saveSettings();
                });
            }

            if (this.ui.toggleScanlines) {
                this.ui.toggleScanlines.addEventListener('change', (e) => {
                    this.settings.scanlines = e.target.checked;
                    if (this.ui.scanlineFilter) {
                        this.ui.scanlineFilter.classList.toggle('hidden', !this.settings.scanlines);
                    }
                    this.assetManager.playSynthesizedSound('ui_click');
                    this._saveSettings();
                });
            }

            if (this.ui.btnResetSaveData) {
                this.ui.btnResetSaveData.addEventListener('click', () => {
                    this.levelManager.resetProgress();
                    this.loadLevel(1);
                    this.assetManager.playSynthesizedSound('ui_denied');
                    alert('Cobalt Theodolite: Local campaign clearance reset to Shaft 1.');
                    this._refreshLevelSelectUI();
                    this._updateUIDisplay();
                });
            }

            if (this.ui.btnSettingsUnlockAll) {
                this.ui.btnSettingsUnlockAll.addEventListener('click', () => {
                    this.levelManager.unlockAllLevels();
                    this.assetManager.playSynthesizedSound('level_transition');
                    alert('Cobalt Theodolite: All 3 extraction shafts unlocked.');
                    this._refreshLevelSelectUI();
                    this._updateUIDisplay();
                });
            }

            if (this.ui.btnBackFromSettings) {
                this.ui.btnBackFromSettings.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_back');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);
                });
            }

            // 5. CREDITS BACK BUTTON
            if (this.ui.btnBackFromCredits) {
                this.ui.btnBackFromCredits.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_back');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);
                });
            }

            // 6. PAUSE OVERLAY BUTTONS
            if (this.ui.btnResume) {
                this.ui.btnResume.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.PLAYING);
                });
            }

            if (this.ui.btnDismissTutorial) {
                this.ui.btnDismissTutorial.addEventListener('click', () => {
                    this.tutorialSystem.dismiss();
                    this.assetManager.playSynthesizedSound('ui_click');
                    this._updateGameplayHud();
                });
            }

            if (this.ui.btnPauseLevelSelect) {
                this.ui.btnPauseLevelSelect.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.LEVEL_SELECT);
                });
            }

            if (this.ui.btnRestart) {
                this.ui.btnRestart.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.loadLevel(this.levelManager.currentLevelId);
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.PLAYING);
                });
            }

            if (this.ui.btnQuitToMenu) {
                this.ui.btnQuitToMenu.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_back');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);
                });
            }

            if (this.ui.btnContinueAfterLevel) {
                this.ui.btnContinueAfterLevel.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('level_transition');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.LEVEL_SELECT);
                });
            }

            if (this.ui.btnCompletionToMenu) {
                this.ui.btnCompletionToMenu.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_back');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);
                });
            }

            if (this.ui.btnRetryAfterFailure) {
                this.ui.btnRetryAfterFailure.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_click');
                    this.loadLevel(this.levelManager.currentLevelId);
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.PLAYING);
                });
            }

            if (this.ui.btnFailureToMenu) {
                this.ui.btnFailureToMenu.addEventListener('click', () => {
                    this.assetManager.playSynthesizedSound('ui_back');
                    this.stateManager.changeState(window.CobaltTheodolite.GameStates.MENU);
                });
            }

            // 7. HEADER HUD BUTTONS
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
        }

        _refreshLevelSelectUI() {
            const maxUnlocked = this.levelManager.getHighestUnlockedLevel();
            const currentLevelId = this.levelManager.currentLevelId;

            for (let id = 1; id <= 3; id++) {
                const card = document.getElementById(`cardLevel${id}`);
                const btn = document.getElementById(`btnLaunchLevel${id}`);
                if (!card || !btn) continue;

                const isUnlocked = this.levelManager.isLevelUnlocked(id);
                card.classList.toggle('locked', !isUnlocked);
                card.classList.toggle('active', isUnlocked && id === currentLevelId);

                const badge = card.querySelector('.card-status-badge');
                if (badge) {
                    if (isUnlocked) {
                        badge.className = 'card-status-badge status-unlocked';
                        badge.innerHTML = '<span class="badge-icon">✔</span> UNLOCKED';
                        btn.disabled = false;
                        btn.textContent = `DESCEND TO SHAFT ${id}`;
                    } else {
                        badge.className = 'card-status-badge status-locked';
                        badge.innerHTML = '<span class="badge-icon">🔒</span> LOCKED';
                        btn.disabled = true;
                        btn.textContent = `LOCKED - SHAFT ${id - 1} REQUIRED`;
                    }
                }
            }

            if (this.ui.clearanceText) {
                this.ui.clearanceText.textContent = `LEVEL ${maxUnlocked} OF 3 AUTHORIZED`;
            }
        }

        loadLevel(levelId) {
            const success = this.levelManager.loadLevel(levelId);
            if (success) {
                this.theodoliteSystem.loadStations(this.levelManager.getCurrentLevelData().theodolites || []);
                this.oreTransportSystem.loadLevel(this.levelManager.getCurrentLevelData());
                this.tutorialSystem.loadLevel(this.levelManager.getCurrentLevelData());
                this.magneticTremorSystem.loadLevel(this.levelManager.getCurrentLevelData());
                this._centerCameraOnCurrentLevel();
                this._updateUIDisplay();
                // Trigger seismic tremor if enabled in settings
                if (this.settings.screenShake) {
                    this.renderer.triggerShake(5, 0.25);
                }
            }
            return success;
        }

        _centerCameraOnCurrentLevel() {
            this.cameraPanOffsetX = 0;
            const cameraTarget = this._getCameraTargetForCurrentLevel();
            this.renderer.camera.x = cameraTarget.x;
            this.renderer.camera.y = cameraTarget.y;
            this.renderer.camera.targetX = this.renderer.camera.x;
            this.renderer.camera.targetY = this.renderer.camera.y;
        }

        _updateCameraPan(dt) {
            const direction = Number(this.input.isKeyDown('BracketRight')) -
                Number(this.input.isKeyDown('BracketLeft'));
            if (!direction) return;

            const level = this.levelManager.getCurrentLevelData();
            const spawn = this.levelManager.getPlayerSpawn();
            const maxCameraX = Math.max(0, level.cols * level.tileSize - this.renderer.virtualWidth);
            const baseCameraX = Math.min(maxCameraX, Math.max(0, spawn.x - this.renderer.virtualWidth / 3));
            const minOffsetX = -baseCameraX;
            const maxOffsetX = maxCameraX - baseCameraX;
            this.cameraPanOffsetX = Math.max(
                minOffsetX,
                Math.min(maxOffsetX, this.cameraPanOffsetX + direction * 360 * dt)
            );
        }

        _getCameraTargetForCurrentLevel() {
            const level = this.levelManager.getCurrentLevelData();
            const spawn = this.levelManager.getPlayerSpawn();
            const maxCameraX = Math.max(0, level.cols * level.tileSize - this.renderer.virtualWidth);
            const maxCameraY = Math.max(0, level.rows * level.tileSize - this.renderer.virtualHeight);
            const baseCameraX = Math.min(
                maxCameraX,
                Math.max(0, spawn.x - this.renderer.virtualWidth / 3)
            );
            return {
                x: Math.min(maxCameraX, Math.max(0, baseCameraX + this.cameraPanOffsetX)),
                y: Math.min(maxCameraY, Math.max(0, spawn.y - this.renderer.virtualHeight / 2))
            };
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
            [
                'menuOverlay',
                'levelSelectOverlay',
                'instructionsOverlay',
                'settingsOverlay',
                'creditsOverlay',
                'pauseOverlay',
                'levelCompleteOverlay',
                'levelFailedOverlay'
            ].forEach(id => {
                this._hideOverlay(id);
            });
        }

        _updateUIDisplay() {
            const currentLevel = this.levelManager.getCurrentLevelData();
            const maxUnlocked = this.levelManager.getHighestUnlockedLevel();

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
                const objectives = this.gameState.objectives;
                const oreRequired = objectives.oreRequired;
                const oreDelivered = objectives.oreDelivered;
                const hasOreObjective = Number.isInteger(oreRequired) && oreRequired > 0;
                if (this.ui.cobaltLabel) this.ui.cobaltLabel.textContent = hasOreObjective ? 'ORE:' : 'SEAMS:';
                this.ui.cobaltDisplay.textContent = hasOreObjective
                    ? `${oreDelivered || 0}/${oreRequired}`
                    : `${this.levelManager.cobaltCollected}/${currentLevel.stats.totalCobaltNodes}`;
            }
            if (this.ui.playLevelSubtitle && currentLevel) {
                this.ui.playLevelSubtitle.textContent = `Target: Shaft 0${currentLevel.id} - ${currentLevel.name}`;
            }
            if (this.ui.menuClearanceTag) {
                this.ui.menuClearanceTag.textContent = `${maxUnlocked}/3 UNLOCKED`;
            }
            if (this.ui.debugClearanceVal) {
                this.ui.debugClearanceVal.textContent = `Shaft ${maxUnlocked} Max Unlocked`;
            }
            this._updateGameplayHud();
        }

        _updateGameplayHud() {
            if (!this.ui.gameplayHud) return;
            const isPlaying = this.stateManager.is(window.CobaltTheodolite.GameStates.PLAYING);
            this.ui.gameplayHud.classList.toggle('hidden', !isPlaying);
            if (!isPlaying) return;

            const objectives = this.gameState.objectives;
            const level = this.levelManager.getCurrentLevelData();
            const multipleStations = level.theodolites && level.theodolites.length > 2;
            const bridges = this.theodoliteSystem.getBridges();
            const outputProgress = this.oreTransportSystem.getOutputProgress();
            const required = Number.isInteger(objectives.oreRequired) ? objectives.oreRequired : 0;
            const delivered = Number.isInteger(objectives.oreDelivered) ? objectives.oreDelivered : 0;
            const connected = Boolean(objectives.connected);

            if (this.ui.gameplayHudHeading && level) {
                this.ui.gameplayHudHeading.textContent = `SHAFT 0${level.id} OBJECTIVES`;
            }
            if (this.ui.connectionObjective) {
                this.ui.connectionObjective.textContent = multipleStations
                    ? `1. Viaduct links: ${bridges.length} built`
                    : `1. Viaduct: ${connected ? 'ONLINE' : 'NOT BUILT'}`;
            }
            if (this.ui.deliveryObjective) {
                this.ui.deliveryObjective.textContent = outputProgress.length > 1
                    ? `2. Chutes: ${outputProgress.map(output =>
                        `${output.label} ${output.delivered}/${output.quota}`
                    ).join(' | ')}`
                    : `2. Cobalt delivered: ${delivered}/${required}`;
            }
            if (this.ui.oreProgress) {
                this.ui.oreProgress.max = Math.max(required, 1);
                this.ui.oreProgress.value = Math.min(delivered, required);
            }
            if (this.ui.stationStatus) {
                if (multipleStations) {
                    const pair = this.theodoliteSystem.getConnectionPair();
                    if (this.theodoliteSystem.areStationsAligned()) {
                        this.ui.stationStatus.textContent = 'Both scopes aligned. Press E/F to build.';
                    } else if (pair && !pair.stationBId) {
                        this.ui.stationStatus.textContent = 'Select a second relay to set the link target.';
                    } else if (pair) {
                        this.ui.stationStatus.textContent = 'Aim each selected relay until both read ALIGNED.';
                    } else {
                        this.ui.stationStatus.textContent = `Links online: ${bridges.length}. Select two relays to connect.`;
                    }
                } else if (connected) {
                    this.ui.stationStatus.textContent = 'Viaduct online. Ore transport is automatic.';
                } else if (this.theodoliteSystem.areStationsAligned()) {
                    this.ui.stationStatus.textContent = 'Both scopes aligned. Press E/F to build.';
                } else if (this.theodoliteSystem.getSelectedStation()) {
                    this.ui.stationStatus.textContent = 'Aim the selected scope toward the other station.';
                } else {
                    this.ui.stationStatus.textContent = 'Select a glowing station to begin.';
                }
            }
            if (this.ui.gameplayFeedback) {
                this.ui.gameplayFeedback.textContent = this.theodoliteSystem.message;
            }
            if (this.ui.tremorStatus) {
                this.ui.tremorStatus.textContent = this.magneticTremorSystem.getStatus();
            }
            if (this.ui.tutorialPanel) {
                this.ui.tutorialPanel.classList.toggle('hidden', !this.tutorialSystem.isActive());
            }
            if (this.ui.tutorialStep) {
                this.ui.tutorialStep.textContent = this.tutorialSystem.getStepLabel();
            }
            if (this.ui.tutorialText) {
                this.ui.tutorialText.textContent = this.tutorialSystem.getCurrentStep();
            }
        }

        update(dt) {
            // 1. Update Camera
            this.renderer.updateCamera(dt);

            // 2. Update Shared Environment Animations (Machinery, Conveyors, Particles)
            this.levelManager.update(dt);

            // 3. Delegate to active state
            this.stateManager.update(dt);

            // 4. Update HUD FPS indicator
            if (this.ui.fpsDisplay) {
                this.ui.fpsDisplay.textContent = this.loop.fps;
            }
            this._updateGameplayHud();

            // 5. Clear input frame buffer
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
            if (this.stateManager.is(window.CobaltTheodolite.GameStates.PLAYING)) {
                this.theodoliteSystem.render(renderer);
                this.oreTransportSystem.render(renderer);
            }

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
            const maxUnlocked = this.levelManager.getHighestUnlockedLevel();

            ctx.save();
            // Semi-transparent status bar at canvas top
            ctx.fillStyle = 'rgba(5, 10, 20, 0.75)';
            ctx.fillRect(8, 8, 360, 84);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 1;
            ctx.strokeRect(8.5, 8.5, 360, 84);

            renderer.drawText(`ENGINE STATUS: ONLINE | CLEARANCE: L${maxUnlocked}`, 16, 14, 'bold 12px monospace', '#00f0ff');
            renderer.drawText(`FPS: ${this.loop.fps} | DT: ${(this.loop.currentDeltaTime * 1000).toFixed(1)}ms`, 16, 30, '11px monospace', '#ffffff');
            renderer.drawText(`STATE: ${this.stateManager.currentState} | SHAFT: ${this.levelManager.currentLevelId}/3 ("${currentLevel ? currentLevel.name : ''}")`, 16, 46, '11px monospace', '#ffd166');
            renderer.drawText(`MOUSE VIRTUAL: (${Math.round(this.input.mouse.x)}, ${Math.round(this.input.mouse.y)})`, 16, 62, '11px monospace', '#a0c4ff');
            renderer.drawText(`CONTROLS: [Esc] Menu | [F3/B] Toggle Diagnostics`, 16, 76, '10px monospace', '#888888');
            ctx.restore();
        }
    }

    // Expose application to window when DOM is ready
    window.addEventListener('DOMContentLoaded', () => {
        window.CobaltTheodoliteGame = new CobaltTheodoliteApp();
    });

    window.CobaltTheodolite.CobaltTheodoliteApp = CobaltTheodoliteApp;
})(window);
