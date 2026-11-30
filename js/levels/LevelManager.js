/* Cobalt Mine - Level Manager
 * Manages loading, level transitions, level queries,
 * and environment rendering for all three mine depths.
 */
(function(window) {
    'use strict';

    window.CobaltMine = window.CobaltMine || {};

    class LevelManager {
        constructor(assetManager, renderer) {
            this.assetManager = assetManager;
            this.renderer = renderer;

            this.currentLevelId = 1;
            this.currentLevel = null;
            this.worldWidth = 0;
            this.worldHeight = 0;

            // Level State Tracking (Architecture for future gameplay)
            this.cobaltCollected = 0;
            this.cobaltTotal = 0;
            this.levelCompleted = false;

            // Progression & Level Unlocking System
            this.STORAGE_KEY = 'cobalt_mine_progression_v1';
            this.maxUnlockedLevel = this._loadSavedProgress();

            // Load initial level metadata (default to highest unlocked level or level 1)
            this.loadLevel(1);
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
            return levelId <= this.maxUnlockedLevel;
        }

        unlockLevel(levelId) {
            if (levelId > this.maxUnlockedLevel && levelId <= this.getLevelCount()) {
                this.maxUnlockedLevel = levelId;
                this._saveProgress();
                console.log(`LevelManager: Unlocked Level ${levelId}!`);
                return true;
            }
            return false;
        }

        completeCurrentLevel() {
            this.levelCompleted = true;
            const nextLevelId = this.currentLevelId + 1;
            if (nextLevelId <= this.getLevelCount()) {
                this.unlockLevel(nextLevelId);
            }
        }

        resetProgress() {
            this.maxUnlockedLevel = 1;
            this._saveProgress();
            this.loadLevel(1);
            console.log('LevelManager: Progression reset to Level 1.');
        }

        unlockAllLevels() {
            this.maxUnlockedLevel = this.getLevelCount();
            this._saveProgress();
            console.log('LevelManager: All levels unlocked for testing.');
        }

        getHighestUnlockedLevel() {
            return this.maxUnlockedLevel;
        }

        loadLevel(levelId) {
            const levelDef = window.CobaltMine.Levels[levelId];
            if (!levelDef) {
                console.error(`LevelManager: Invalid level ID ${levelId}`);
                return false;
            }

            this.currentLevelId = levelId;
            this.currentLevel = levelDef;
            this.worldWidth = levelDef.cols * levelDef.tileSize;
            this.worldHeight = levelDef.rows * levelDef.tileSize;

            this.cobaltCollected = 0;
            this.cobaltTotal = levelDef.stats.totalCobaltNodes;
            this.levelCompleted = false;

            console.log(`LevelManager: Loaded Level ${levelId} - "${levelDef.name}" (${levelDef.depth})`);
            return true;
        }

        nextLevel() {
            const nextId = this.currentLevelId + 1;
            if (window.CobaltMine.Levels[nextId]) {
                return this.loadLevel(nextId);
            }
            return false;
        }

        restartLevel() {
            return this.loadLevel(this.currentLevelId);
        }

        getLevelCount() {
            return Object.keys(window.CobaltMine.Levels).length;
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

        /**
         * Render the static and decorative level geometry
         */
        render(renderer, dt) {
            if (!this.currentLevel) return;

            const ctx = renderer.ctx;
            const lvl = this.currentLevel;
            const tileSize = lvl.tileSize;

            const rockImg = this.assetManager.getImage('rock_tile');
            const dirtImg = this.assetManager.getImage('dirt_tile');
            const oreImg = this.assetManager.getImage('cobalt_ore');
            const hazardImg = this.assetManager.getImage('hazard_crystal');
            const portalImg = this.assetManager.getImage('exit_portal');

            // 1. Draw Background Cavern Dirt
            for (let r = 0; r < lvl.rows; r++) {
                for (let c = 0; c < lvl.cols; c++) {
                    const x = c * tileSize;
                    const y = r * tileSize;
                    if (dirtImg) {
                        renderer.drawSprite(dirtImg, x, y, tileSize, tileSize);
                    } else {
                        renderer.drawRect(x, y, tileSize, tileSize, lvl.theme.dirtColor);
                    }
                }
            }

            // 2. Draw Solid Rock Architecture
            for (let r = 0; r < lvl.rows; r++) {
                for (let c = 0; c < lvl.cols; c++) {
                    const tileType = lvl.map[r][c];
                    const x = c * tileSize;
                    const y = r * tileSize;

                    if (tileType === 1) { // Rock Wall
                        if (rockImg) {
                            renderer.drawSprite(rockImg, x, y, tileSize, tileSize);
                        } else {
                            renderer.drawRect(x, y, tileSize, tileSize, lvl.theme.rockColor, lvl.theme.rockDark, 1);
                        }
                    }
                }
            }

            // 3. Draw Cobalt Ore Veins
            if (lvl.cobaltNodes) {
                lvl.cobaltNodes.forEach(node => {
                    if (oreImg) {
                        renderer.drawSprite(oreImg, node.x, node.y, tileSize, tileSize);
                    } else {
                        renderer.drawRect(node.x, node.y, tileSize, tileSize, '#00f0ff');
                    }

                    // Pulsing ambient glow
                    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 300 + node.x);
                    ctx.save();
                    ctx.fillStyle = lvl.theme.glowColor;
                    ctx.beginPath();
                    ctx.arc(node.x + tileSize / 2, node.y + tileSize / 2, tileSize * (0.8 + 0.2 * pulse), 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                });
            }

            // 4. Draw Hazards
            if (lvl.hazards) {
                lvl.hazards.forEach(hazard => {
                    if (hazardImg) {
                        renderer.drawSprite(hazardImg, hazard.x, hazard.y, tileSize, tileSize);
                    } else {
                        renderer.drawRect(hazard.x, hazard.y, tileSize, tileSize, '#ff2a6d');
                    }
                });
            }

            // 5. Draw Shaft Elevator / Exit Portal
            if (lvl.exitPoint) {
                if (portalImg) {
                    renderer.drawSprite(portalImg, lvl.exitPoint.x - 8, lvl.exitPoint.y - 16, 48, 48);
                } else {
                    renderer.drawRect(lvl.exitPoint.x, lvl.exitPoint.y, 32, 48, '#00f0ff');
                }
            }

            // 6. Draw Player Spawn Point Indicator Marker (Architecture Staging)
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
        }
    }

    window.CobaltMine.LevelManager = LevelManager;
})(window);
