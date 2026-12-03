/* Cobalt Theodolite - Renderer
 * Manages virtual canvas resolution, high-DPI crisp rendering,
 * responsive scaling/letterboxing, camera viewport, and 2D drawing routines.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class Renderer {
        constructor(canvas, virtualWidth = 960, virtualHeight = 540) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.virtualWidth = virtualWidth;
            this.virtualHeight = virtualHeight;

            this.scale = 1;
            this.offsetX = 0;
            this.offsetY = 0;
            this.dpr = window.devicePixelRatio || 1;

            // Camera Viewport
            this.camera = {
                x: 0,
                y: 0,
                targetX: 0,
                targetY: 0,
                zoom: 1,
                lerpSpeed: 0.1,
                shakeMagnitude: 0,
                shakeDuration: 0,
                shakeTimer: 0
            };

            this.showDebugGrid = false;
            this.setupResponsiveCanvas();
            window.addEventListener('resize', () => this.resize());
        }

        setupResponsiveCanvas() {
            this.resize();
        }

        resize() {
            const container = this.canvas.parentElement || document.body;
            const containerWidth = container.clientWidth || window.innerWidth;
            const containerHeight = container.clientHeight || window.innerHeight;

            // Calculate uniform aspect-ratio scale
            const scaleX = containerWidth / this.virtualWidth;
            const scaleY = containerHeight / this.virtualHeight;
            this.scale = Math.min(scaleX, scaleY);

            // Center offsets within container
            this.displayWidth = Math.floor(this.virtualWidth * this.scale);
            this.displayHeight = Math.floor(this.virtualHeight * this.scale);
            this.offsetX = Math.floor((containerWidth - this.displayWidth) / 2);
            this.offsetY = Math.floor((containerHeight - this.displayHeight) / 2);

            // High DPI internal buffer sizing
            this.dpr = window.devicePixelRatio || 1;
            this.canvas.width = Math.floor(this.virtualWidth * this.dpr);
            this.canvas.height = Math.floor(this.virtualHeight * this.dpr);

            // Display CSS dimensions
            this.canvas.style.width = `${this.displayWidth}px`;
            this.canvas.style.height = `${this.displayHeight}px`;

            // Reset context transform to virtual space
            this.ctx.resetTransform();
            this.ctx.scale(this.dpr, this.dpr);

            // Maintain crisp pixel rendering
            this.ctx.imageSmoothingEnabled = false;
        }

        /**
         * Convert screen clientX, clientY into virtual canvas coordinates
         */
        screenToVirtual(clientX, clientY) {
            const rect = this.canvas.getBoundingClientRect();
            const px = clientX - rect.left;
            const py = clientY - rect.top;

            const vx = (px / this.displayWidth) * this.virtualWidth;
            const vy = (py / this.displayHeight) * this.virtualHeight;

            return {
                x: Math.max(0, Math.min(this.virtualWidth, vx)),
                y: Math.max(0, Math.min(this.virtualHeight, vy)),
                worldX: vx + this.camera.x,
                worldY: vy + this.camera.y
            };
        }

        updateCamera(dt) {
            // Smooth lerp to target
            this.camera.x += (this.camera.targetX - this.camera.x) * this.camera.lerpSpeed;
            this.camera.y += (this.camera.targetY - this.camera.y) * this.camera.lerpSpeed;

            // Screen shake update
            if (this.camera.shakeTimer > 0) {
                this.camera.shakeTimer -= dt;
                if (this.camera.shakeTimer <= 0) {
                    this.camera.shakeMagnitude = 0;
                }
            }
        }

        triggerShake(magnitude = 6, duration = 0.25) {
            this.camera.shakeMagnitude = magnitude;
            this.camera.shakeDuration = duration;
            this.camera.shakeTimer = duration;
        }

        beginFrame() {
            this.ctx.save();
            this.ctx.clearRect(0, 0, this.virtualWidth, this.virtualHeight);

            // Background Deep Cave color
            this.ctx.fillStyle = '#0a0d14';
            this.ctx.fillRect(0, 0, this.virtualWidth, this.virtualHeight);
        }

        /**
         * Applies camera translation and screenshake for world-space rendering
         */
        beginWorld() {
            this.ctx.save();

            let shakeX = 0;
            let shakeY = 0;
            if (this.camera.shakeTimer > 0) {
                const intensity = (this.camera.shakeTimer / this.camera.shakeDuration) * this.camera.shakeMagnitude;
                shakeX = (Math.random() - 0.5) * 2 * intensity;
                shakeY = (Math.random() - 0.5) * 2 * intensity;
            }

            this.ctx.translate(
                Math.floor(-this.camera.x + shakeX),
                Math.floor(-this.camera.y + shakeY)
            );
        }

        endWorld() {
            this.ctx.restore();
        }

        endFrame() {
            this.ctx.restore();
        }

        // Draw Helper Methods
        drawSprite(image, x, y, width, height) {
            if (!image) return;
            this.ctx.drawImage(image, Math.floor(x), Math.floor(y), width, height);
        }

        drawRect(x, y, w, h, fillStyle, strokeStyle = null, lineWidth = 1) {
            this.ctx.fillStyle = fillStyle;
            this.ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
            if (strokeStyle) {
                this.ctx.strokeStyle = strokeStyle;
                this.ctx.lineWidth = lineWidth;
                this.ctx.strokeRect(Math.floor(x) + 0.5, Math.floor(y) + 0.5, w - 1, h - 1);
            }
        }

        drawText(text, x, y, font = '16px monospace', color = '#ffffff', align = 'left', shadow = true) {
            this.ctx.font = font;
            this.ctx.textAlign = align;
            this.ctx.textBaseline = 'top';

            if (shadow) {
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
                this.ctx.fillText(text, Math.floor(x) + 2, Math.floor(y) + 2);
            }

            this.ctx.fillStyle = color;
            this.ctx.fillText(text, Math.floor(x), Math.floor(y));
        }

        drawGrid(gridWidth, gridHeight, tileSize, color = 'rgba(0, 240, 255, 0.08)') {
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();

            for (let x = 0; x <= gridWidth; x += tileSize) {
                this.ctx.moveTo(x + 0.5, 0);
                this.ctx.lineTo(x + 0.5, gridHeight);
            }
            for (let y = 0; y <= gridHeight; y += tileSize) {
                this.ctx.moveTo(0, y + 0.5);
                this.ctx.lineTo(gridWidth, y + 0.5);
            }
            this.ctx.stroke();
        }
    }

    window.CobaltTheodolite.Renderer = Renderer;
})(window);
