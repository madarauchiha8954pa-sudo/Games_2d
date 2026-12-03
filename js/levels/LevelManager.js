/* Cobalt Theodolite - Level Manager
 * Manages loading, level transitions, progression tracking,
 * and integrated subterranean environment rendering across all three shafts.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class LevelManager {
        constructor(assetManager, renderer, gameState = null) {
            this.assetManager = assetManager;
            this.renderer = renderer;
            this.gameState = gameState || new window.CobaltTheodolite.GameState();

            this.currentLevel = null;
            this.worldWidth = 0;
            this.worldHeight = 0;

            // Shared Subterranean Environment Renderer
            this.envRenderer = new window.CobaltTheodolite.EnvironmentRenderer();

            // Level State Tracking
            this.cobaltCollected = 0;
            this.cobaltTotal = 0;
            this.levelCompleted = false;

            // Progression & Level Unlocking System
            this.STORAGE_KEY = 'cobalt_mine_progression_v1';
            this.gameState.setProgression(this._loadSavedProgress());

            // Load initial level metadata
            this.loadLevel(1);
        }

        get currentLevelId() {
            return this.gameState.currentLevelId;
        }

        get maxUnlockedLevel() {
            return this.gameState.progression.highestUnlockedLevel;
        }

        _loadSavedProgress() {
            try {
                const saved = localStorage.getItem(this.STORAGE_KEY);
                if (saved) {
                    const parsed = parseInt(saved, 10);
                    if (!isNaN(parsed) && parsed >= 1 && parsed <= 3) {
                        return parsed;
                    }
                }
            } catch (e) {
                console.warn('LevelManager: localStorage unavailable, defaulting progression to Level 1.', e);
            }
            return 1;
        }

        _saveProgress() {
            try {
                localStorage.setItem(this.STORAGE_KEY, this.maxUnlockedLevel.toString());
            } catch (e) {
                console.warn('LevelManager: Could not save progression to localStorage.', e);
            }
        }

        isLevelUnlocked(levelId) {
            return Number.isInteger(levelId) &&
                levelId >= 1 &&
                levelId <= this.getLevelCount() &&
                levelId <= this.maxUnlockedLevel;
        }

        unlockLevel(levelId) {
            if (levelId > this.maxUnlockedLevel && levelId <= this.getLevelCount()) {
                this.gameState.setProgression(levelId);
                this._saveProgress();
                console.log(`LevelManager: Unlocked Level ${levelId}!`);
                return true;
            }
            return false;
        }

        completeCurrentLevel() {
            if (this.levelCompleted) return false;
            this.levelCompleted = true;
            this.gameState.completeCurrentLevel(this.getLevelCount());
            this._saveProgress();
            const nextLevelId = this.currentLevelId + 1;
            if (nextLevelId <= this.getLevelCount()) {
                this.unlockLevel(nextLevelId);
            }
            return true;
        }

        resetProgress() {
            this.gameState.resetProgress();
            this._saveProgress();
            this.loadLevel(1);
            console.log('LevelManager: Progression reset to Level 1.');
        }

        unlockAllLevels() {
            this.gameState.setProgression(this.getLevelCount());
            this._saveProgress();
            console.log('LevelManager: All levels unlocked for testing.');
        }

        getHighestUnlockedLevel() {
            return this.maxUnlockedLevel;
        }

        loadLevel(levelId) {
            const levelDef = window.CobaltTheodolite.Levels[levelId];
            if (!levelDef) {
                console.error(`LevelManager: Invalid level ID ${levelId}`);
                return false;
            }

            this.gameState.setCurrentLevel(levelId);
            this.currentLevel = levelDef;
            this.worldWidth = levelDef.cols * levelDef.tileSize;
            this.worldHeight = levelDef.rows * levelDef.tileSize;

            this.cobaltCollected = 0;
            this.cobaltTotal = levelDef.stats.totalCobaltNodes;
            this.levelCompleted = false;
            this.gameState.resetObjectives({
                connected: false,
                oreDelivered: 0,
                oreRequired: levelDef.stats.requiredOre || 0
            });

            console.log(`LevelManager: Loaded Level ${levelId} - "${levelDef.name}" (${levelDef.depth})`);
            return true;
        }

        nextLevel() {
            const nextId = this.currentLevelId + 1;
            if (window.CobaltTheodolite.Levels[nextId]) {
                return this.loadLevel(nextId);
            }
            return false;
        }

        restartLevel() {
            return this.loadLevel(this.currentLevelId);
        }

        getLevelCount() {
            return Object.keys(window.CobaltTheodolite.Levels).length;
        }

        getCurrentLevelData() {
            return this.currentLevel;
        }

        getPlayerSpawn() {
            return this.currentLevel ? { ...this.currentLevel.playerSpawn } : { x: 64, y: 64 };
        }

        getExitPoint() {
            return this.currentLevel ? { ...this.currentLevel.exitPoint } : { x: 100, y: 100 };
        }

        update(dt) {
            // Update environment animations, particles, conveyors, and machinery
            if (this.envRenderer) {
                this.envRenderer.update(dt);
            }
        }

        /**
         * Render the rich shared subterranean environment
         */
        render(renderer, dt) {
            if (!this.currentLevel) return;

            const ctx = renderer.ctx;
            const lvl = this.currentLevel;
            const tileSize = lvl.tileSize;
            const env = this.envRenderer;

            const rockImg = this.assetManager.getImage('rock_tile');
            const hazardImg = this.assetManager.getImage('hazard_crystal');
            const portalImg = this.assetManager.getImage('exit_portal');

            // 1. Draw Layered Parallax Rocky Cavern Background
            env.drawRockyBackground(ctx, renderer.camera, this.worldWidth, this.worldHeight, lvl.theme);

            // 2. Draw Bottomless Chasms & Geothermal Abyss Pits
            if (lvl.chasms) {
                lvl.chasms.forEach(chasm => {
                    env.drawChasm(ctx, chasm.x, chasm.y, chasm.width, chasm.height, {
                        isGeothermal: chasm.isGeothermal,
                        theme: lvl.theme,
                        hasBarrier: chasm.hasBarrier
                    });
                });
            }

            // 3. Draw Solid Cavern Rock Strata
            for (let r = 0; r < lvl.rows; r++) {
                for (let c = 0; c < lvl.cols; c++) {
                    const tileType = lvl.map[r][c];
                    const x = c * tileSize;
                    const y = r * tileSize;

                    if (tileType === 1) { // Solid Rock Wall
                        if (rockImg) {
                            renderer.drawSprite(rockImg, x, y, tileSize, tileSize);
                        } else {
                            renderer.drawRect(x, y, tileSize, tileSize, lvl.theme.rockColor, lvl.theme.rockDark, 1);
                        }
                    }
                }
            }

            // 4. Draw Mining Structures (Bulkhead Arches, Pipe Conduits, Lamps, Towers)
            if (lvl.structures) {
                lvl.structures.forEach(struct => {
                    env.drawMiningStructure(ctx, struct.x, struct.y, struct.type, struct);
                });
            }

            // 5. Draw Heavy Industrial Grated Platforms & Catwalks
            if (lvl.platforms) {
                lvl.platforms.forEach(plat => {
                    env.drawIndustrialPlatform(ctx, plat.x, plat.y, plat.width, plat.height, plat);
                });
            }

            // 6. Draw Animated Conveyor Belts Carrying Ore Chunks
            if (lvl.conveyors) {
                lvl.conveyors.forEach(conv => {
                    env.drawConveyorBelt(ctx, conv.x, conv.y, conv.width, conv.height, conv);
                });
            }

            // 7. Draw Industrial Machinery (Drills, Crushers, Reactors, Turbines)
            if (lvl.machinery) {
                lvl.machinery.forEach(mach => {
                    env.drawMachinery(ctx, mach.x, mach.y, mach.type, mach);
                });
            }

            // 8. Draw Glowing Blue Cobalt Deposits & Monoliths
            if (lvl.cobaltNodes) {
                lvl.cobaltNodes.forEach(node => {
                    env.drawCobaltDeposit(ctx, node.x, node.y, node.size || 32, {
                        isMonolith: node.isMonolith,
                        purity: node.purity
                    });
                });
            }

            // 9. Draw Hazardous Crystal Spikes & Vents
            if (lvl.hazards) {
                lvl.hazards.forEach(hazard => {
                    if (hazardImg) {
                        renderer.drawSprite(hazardImg, hazard.x, hazard.y, tileSize, tileSize);
                    } else {
                        renderer.drawRect(hazard.x, hazard.y, tileSize, tileSize, '#ff2a6d');
                    }
                });
            }

            if (lvl.outputChutes) {
                lvl.outputChutes.forEach(chute => {
                    if (lvl.outputChute && chute.x === lvl.outputChute.x && chute.y === lvl.outputChute.y) {
                        return;
                    }
                    const color = chute.color || '#ffd166';
                    ctx.save();
                    ctx.fillStyle = '#182331';
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 3;
                    ctx.fillRect(chute.x - 20, chute.y - 24, 40, 42);
                    ctx.strokeRect(chute.x - 20, chute.y - 24, 40, 42);
                    ctx.fillStyle = '#080d14';
                    ctx.fillRect(chute.x - 12, chute.y + 4, 24, 12);
                    ctx.restore();
                    renderer.drawText(
                        chute.label || 'OUTPUT CHUTE',
                        chute.x,
                        chute.y - 36,
                        '10px monospace',
                        color,
                        'center'
                    );
                });
            }

            // 10. Draw Shaft Elevator / Exit Portal
            if (lvl.exitPoint) {
                if (portalImg) {
                    renderer.drawSprite(portalImg, lvl.exitPoint.x - 8, lvl.exitPoint.y - 16, 48, 48);
                } else {
                    renderer.drawRect(lvl.exitPoint.x, lvl.exitPoint.y, 32, 48, '#00f0ff');
                }
            }

            // 11. Draw Player Spawn Point Indicator Marker
            if (lvl.playerSpawn) {
                const spawn = lvl.playerSpawn;
                const minerImg = this.assetManager.getImage('miner');
                if (minerImg) {
                    ctx.save();
                    ctx.globalAlpha = 0.85;
                    renderer.drawSprite(minerImg, spawn.x, spawn.y, tileSize, tileSize);
                    ctx.restore();
                }

                // Spawn point beacon ring
                ctx.save();
                ctx.strokeStyle = 'rgba(255, 209, 102, 0.4)';
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]);
                ctx.strokeRect(spawn.x - 4, spawn.y - 4, tileSize + 8, tileSize + 8);
                ctx.restore();
            }

            // 12. Draw Atmospheric Drifting Particles & Cobalt Spores
            env.drawAtmosphericParticles(ctx, renderer.camera, renderer.virtualWidth, renderer.virtualHeight);
        }
    }

    window.CobaltTheodolite.LevelManager = LevelManager;
})(window);
