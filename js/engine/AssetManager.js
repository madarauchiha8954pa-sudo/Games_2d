/* Cobalt Theodolite - Asset Manager
 * Handles loading images, audio, JSON, and creates procedural placeholder
 * fallback sprites and procedural synthesized sound effects so the game
 * runs immediately out of the box with zero external asset dependencies or CORS issues.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class AssetManager {
        constructor() {
            this.images = new Map();
            this.audioBuffers = new Map();
            this.jsonData = new Map();
            this.loadingQueue = [];
            this.loadedCount = 0;
            this.totalCount = 0;
            this.audioContext = null;
            this.isAudioUnlocked = false;

            // Audio volume settings
            this.sfxVolume = 0.8;
            this.ambientVolume = 0.5;
            this.ambientOscillator = null;
            this.ambientGain = null;
        }

        /**
         * Initialize web audio context on first user interaction
         */
        initAudio() {
            if (this.audioContext) return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.audioContext = new AudioCtx();
                this.isAudioUnlocked = this.audioContext.state === 'running';
            }
        }

        unlockAudio() {
            this.initAudio();
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume().then(() => {
                    this.isAudioUnlocked = true;
                }).catch(err => console.warn('Could not resume audio:', err));
            } else if (this.audioContext) {
                this.isAudioUnlocked = true;
            }
        }

        /**
         * Generate procedural pixel-art style fallback sprites
         * Creates canvas images so the game is visually rich even before external PNGs are added.
         */
        createProceduralSprites() {
            // 1. Miner Player Placeholder (32x32)
            this.images.set('miner', this._createMinerCanvas());

            // 2. Cobalt Ore Node (32x32)
            this.images.set('cobalt_ore', this._createOreCanvas('#00ffff', '#0055ff'));

            // 3. Mine Wall / Rock Tile (32x32)
            this.images.set('rock_tile', this._createRockTileCanvas('#2b3240', '#1c212b'));

            // 4. Cave Background Tile (32x32)
            this.images.set('dirt_tile', this._createDirtTileCanvas('#151821', '#0e1017'));

            // 5. Crystal Vein / Deep Core Hazard (32x32)
            this.images.set('hazard_crystal', this._createHazardCanvas('#ff2a6d'));

            // 6. Minecart / Machinery (48x32)
            this.images.set('minecart', this._createMinecartCanvas());

            // 7. Shaft Elevator / Exit Portal (48x48)
            this.images.set('exit_portal', this._createPortalCanvas());
        }

        _createMinerCanvas() {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');

            // Hardhat / Helmet
            ctx.fillStyle = '#ffb703';
            ctx.fillRect(8, 4, 16, 8);
            // Headlamp
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(20, 6, 6, 4);
            ctx.fillStyle = '#00f0ff';
            ctx.fillRect(24, 7, 3, 2);

            // Face
            ctx.fillStyle = '#ffd166';
            ctx.fillRect(9, 11, 14, 6);
            ctx.fillStyle = '#222';
            ctx.fillRect(17, 13, 2, 2); // Eye

            // High-vis Vest / Torso
            ctx.fillStyle = '#fb8500';
            ctx.fillRect(8, 17, 16, 9);
            ctx.fillStyle = '#ffff3f';
            ctx.fillRect(11, 17, 3, 9);
            ctx.fillRect(18, 17, 3, 9);

            // Legs / Boots
            ctx.fillStyle = '#023047';
            ctx.fillRect(8, 26, 6, 6);
            ctx.fillRect(18, 26, 6, 6);

            return canvas;
        }

        _createOreCanvas(primaryGlow, deepColor) {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');

            // Rough Rock Matrix
            ctx.fillStyle = '#3a4050';
            ctx.beginPath();
            ctx.arc(16, 16, 12, 0, Math.PI * 2);
            ctx.fill();

            // Crystalline cobalt facets
            ctx.fillStyle = deepColor;
            ctx.beginPath();
            ctx.moveTo(16, 6);
            ctx.lineTo(24, 14);
            ctx.lineTo(19, 24);
            ctx.lineTo(9, 21);
            ctx.lineTo(8, 12);
            ctx.closePath();
            ctx.fill();

            // Inner vibrant neon glow
            ctx.fillStyle = primaryGlow;
            ctx.beginPath();
            ctx.moveTo(16, 9);
            ctx.lineTo(21, 14);
            ctx.lineTo(17, 20);
            ctx.lineTo(12, 18);
            ctx.closePath();
            ctx.fill();

            // Specular glint
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(14, 11, 3, 3);

            return canvas;
        }

        _createRockTileCanvas(lightRock, darkRock) {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = darkRock;
            ctx.fillRect(0, 0, 32, 32);

            ctx.fillStyle = lightRock;
            ctx.fillRect(2, 2, 28, 28);

            // Cracks and stone texture
            ctx.fillStyle = darkRock;
            ctx.fillRect(6, 10, 8, 2);
            ctx.fillRect(12, 12, 2, 8);
            ctx.fillRect(18, 6, 2, 6);
            ctx.fillRect(20, 18, 7, 2);
            ctx.fillRect(8, 24, 12, 2);

            // Subtle border shading
            ctx.strokeStyle = '#10141c';
            ctx.lineWidth = 1;
            ctx.strokeRect(0.5, 0.5, 31, 31);

            return canvas;
        }

        _createDirtTileCanvas(baseColor, accentColor) {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = baseColor;
            ctx.fillRect(0, 0, 32, 32);

            ctx.fillStyle = accentColor;
            ctx.fillRect(4, 8, 4, 3);
            ctx.fillRect(16, 4, 3, 3);
            ctx.fillRect(22, 18, 5, 4);
            ctx.fillRect(10, 22, 6, 3);

            return canvas;
        }

        _createHazardCanvas(dangerColor) {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');

            // Jagged spire
            ctx.fillStyle = '#501525';
            ctx.beginPath();
            ctx.moveTo(16, 2);
            ctx.lineTo(28, 30);
            ctx.lineTo(4, 30);
            ctx.closePath();
            ctx.fill();

            // Inner glowing crystal
            ctx.fillStyle = dangerColor;
            ctx.beginPath();
            ctx.moveTo(16, 6);
            ctx.lineTo(24, 28);
            ctx.lineTo(8, 28);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(15, 10, 2, 8);

            return canvas;
        }

        _createMinecartCanvas() {
            const canvas = document.createElement('canvas');
            canvas.width = 48;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');

            // Iron Tub
            ctx.fillStyle = '#495057';
            ctx.fillRect(6, 8, 36, 16);
            ctx.fillStyle = '#6c757d';
            ctx.fillRect(8, 10, 32, 12);

            // Cobalt ore lumps in cart
            ctx.fillStyle = '#00f0ff';
            ctx.beginPath();
            ctx.arc(16, 8, 5, 0, Math.PI * 2);
            ctx.arc(24, 6, 6, 0, Math.PI * 2);
            ctx.arc(32, 8, 5, 0, Math.PI * 2);
            ctx.fill();

            // Wheels
            ctx.fillStyle = '#212529';
            ctx.beginPath();
            ctx.arc(14, 26, 5, 0, Math.PI * 2);
            ctx.arc(34, 26, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#adb5bd';
            ctx.fillRect(13, 25, 2, 2);
            ctx.fillRect(33, 25, 2, 2);

            return canvas;
        }

        _createPortalCanvas() {
            const canvas = document.createElement('canvas');
            canvas.width = 48;
            canvas.height = 48;
            const ctx = canvas.getContext('2d');

            // Mine Shaft Elevator Support Frame
            ctx.fillStyle = '#343a40';
            ctx.fillRect(4, 2, 8, 44);
            ctx.fillRect(36, 2, 8, 44);
            ctx.fillRect(4, 2, 40, 6);

            // Shimmering Blue Energy Field
            const grad = ctx.createLinearGradient(12, 8, 36, 44);
            grad.addColorStop(0, 'rgba(0, 240, 255, 0.8)');
            grad.addColorStop(0.5, 'rgba(0, 100, 255, 0.4)');
            grad.addColorStop(1, 'rgba(0, 240, 255, 0.9)');
            ctx.fillStyle = grad;
            ctx.fillRect(12, 8, 24, 38);

            // Indicator Beacon
            ctx.fillStyle = '#39ff14';
            ctx.fillRect(21, 0, 6, 4);

            return canvas;
        }

        setSfxVolume(vol) {
            this.sfxVolume = Math.max(0, Math.min(1, vol));
        }

        setAmbientVolume(vol) {
            this.ambientVolume = Math.max(0, Math.min(1, vol));
            if (this.ambientGain && this.audioContext) {
                this.ambientGain.gain.setValueAtTime(this.ambientVolume * 0.12, this.audioContext.currentTime);
            }
        }

        startSubterraneanAmbience() {
            if (!this.audioContext || !this.isAudioUnlocked || this.ambientOscillator) return;
            try {
                const now = this.audioContext.currentTime;
                this.ambientOscillator = this.audioContext.createOscillator();
                this.ambientGain = this.audioContext.createGain();

                this.ambientOscillator.type = 'sawtooth';
                this.ambientOscillator.frequency.setValueAtTime(55, now); // Low 55Hz subterranean rumble

                // Lowpass filter for deep cave resonance
                const filter = this.audioContext.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(160, now);

                this.ambientOscillator.connect(filter);
                filter.connect(this.ambientGain);
                this.ambientGain.connect(this.audioContext.destination);

                this.ambientGain.gain.setValueAtTime(this.ambientVolume * 0.08, now);
                this.ambientOscillator.start();
            } catch (e) {
                // Ignore if audio permissions not yet granted
            }
        }

        /**
         * Synthesize procedural sound effects using Web Audio API
         */
        playSynthesizedSound(type) {
            if (!this.audioContext || !this.isAudioUnlocked || this.sfxVolume <= 0) return;

            try {
                const now = this.audioContext.currentTime;
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();

                osc.connect(gain);
                gain.connect(this.audioContext.destination);

                const baseGain = this.sfxVolume;

                switch(type) {
                    case 'ui_hover':
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(880, now);
                        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.02);
                        gain.gain.setValueAtTime(baseGain * 0.04, now);
                        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
                        osc.start(now);
                        osc.stop(now + 0.03);
                        break;
                    case 'ui_click':
                        osc.type = 'square';
                        osc.frequency.setValueAtTime(420, now);
                        osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
                        gain.gain.setValueAtTime(baseGain * 0.15, now);
                        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
                        osc.start(now);
                        osc.stop(now + 0.08);
                        break;
                    case 'ui_denied':
                        osc.type = 'sawtooth';
                        osc.frequency.setValueAtTime(130, now);
                        osc.frequency.setValueAtTime(110, now + 0.08);
                        gain.gain.setValueAtTime(baseGain * 0.22, now);
                        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                        osc.start(now);
                        osc.stop(now + 0.21);
                        break;
                    case 'ui_back':
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(480, now);
                        osc.frequency.exponentialRampToValueAtTime(240, now + 0.1);
                        gain.gain.setValueAtTime(baseGain * 0.15, now);
                        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                        osc.start(now);
                        osc.stop(now + 0.11);
                        break;
                    case 'mine_strike':
                        osc.type = 'triangle';
                        osc.frequency.setValueAtTime(320, now);
                        osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
                        gain.gain.setValueAtTime(baseGain * 0.3, now);
                        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
                        osc.start(now);
                        osc.stop(now + 0.13);
                        break;
                    case 'cobalt_collect':
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(520, now);
                        osc.frequency.exponentialRampToValueAtTime(1040, now + 0.18);
                        gain.gain.setValueAtTime(baseGain * 0.25, now);
                        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                        osc.start(now);
                        osc.stop(now + 0.21);
                        break;
                    case 'level_transition':
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(440, now);
                        osc.frequency.setValueAtTime(660, now + 0.1);
                        osc.frequency.setValueAtTime(880, now + 0.2);
                        gain.gain.setValueAtTime(baseGain * 0.2, now);
                        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
                        osc.start(now);
                        osc.stop(now + 0.45);
                        break;
                }
            } catch(e) {
                // Audio might fail if user hasn't interacted yet
            }
        }

        getImage(key) {
            return this.images.get(key) || null;
        }

        /**
         * Load external assets if provided
         */
        loadImage(key, src) {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = () => {
                    this.images.set(key, img);
                    this.loadedCount++;
                    resolve(img);
                };
                img.onerror = () => {
                    console.warn(`AssetManager: Failed to load external image "${key}" from ${src}. Retaining procedural fallback.`);
                    resolve(null);
                };
                img.src = src;
            });
        }
    }

    window.CobaltTheodolite.AssetManager = AssetManager;
})(window);
