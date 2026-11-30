/* Cobalt Mine - Ore Transportation
 * Moves queued ore through the source feed, viaduct, and output chute.
 */
(function(window) {
    'use strict';

    window.CobaltMine = window.CobaltMine || {};

    class OreTransportSystem {
        constructor(physics, theodoliteSystem, gameState, onDelivery = () => {}) {
            this.physics = physics;
            this.theodoliteSystem = theodoliteSystem;
            this.gameState = gameState;
            this.onDelivery = onDelivery;
            this.tremorSystem = null;
            this.ores = [];
            this.source = null;
            this.output = null;
            this.solids = [];
            this.bounds = { width: 0, height: 0 };
            this.speed = 100;
            this.oreSize = 14;
        }

        setTremorSystem(tremorSystem) {
            if (!tremorSystem || typeof tremorSystem.getOreOffset !== 'function') {
                throw new TypeError('OreTransportSystem: a magnetic tremor system is required.');
            }
            this.tremorSystem = tremorSystem;
        }

        loadLevel(level) {
            this.ores = [];
            this.source = null;
            this.output = null;
            this.solids = [];
            if (!level || !level.oreSource || !level.outputChute) return false;

            const required = level.stats && level.stats.requiredOre;
            if (!Number.isInteger(required) || required < 1 ||
                ![level.oreSource.x, level.oreSource.y, level.outputChute.x, level.outputChute.y]
                    .every(Number.isFinite)) {
                throw new TypeError('OreTransportSystem: level ore route data is invalid.');
            }

            this.source = { ...level.oreSource };
            this.output = { ...level.outputChute };
            this.solids = this.physics.getLevelSolids(level);
            this.bounds = {
                width: level.cols * level.tileSize,
                height: level.rows * level.tileSize
            };
            this.ores = Array.from({ length: required }, (_, index) => ({
                id: `ore-${index + 1}`,
                index,
                x: this.source.x - index * 18,
                y: this.source.y,
                delay: index * 1.25,
                segmentIndex: 0,
                segmentDistance: 0,
                tremorOffsetX: 0,
                tremorOffsetY: 0,
                delivered: false
            }));
            this.gameState.resetObjectives({
                ...this.gameState.objectives,
                oreDelivered: 0,
                oreRequired: required
            });
            return true;
        }

        update(dt) {
            const frameTime = Number.isFinite(dt) ? Math.min(Math.max(dt, 0), 0.1) : 0;
            const bridge = this.theodoliteSystem.getBridge();
            if (!bridge || frameTime === 0 || !this.source || !this.output) return;

            this.ores.forEach(ore => {
                if (ore.delivered) return;
                if (ore.delay > 0) {
                    ore.delay = Math.max(0, ore.delay - frameTime);
                    return;
                }

                const route = [
                    this.source,
                    { x: bridge.x1, y: bridge.y1 },
                    { x: bridge.x2, y: bridge.y2 },
                    this.output
                ];
                const start = route[ore.segmentIndex];
                const target = route[ore.segmentIndex + 1];
                if (!start || !target) {
                    this._deliver(ore);
                    return;
                }

                const dx = target.x - start.x;
                const dy = target.y - start.y;
                const length = Math.hypot(dx, dy);
                if (length === 0) {
                    ore.segmentIndex++;
                    return;
                }

                const remaining = length - ore.segmentDistance;
                const distance = Math.min(this.speed * frameTime, remaining);
                const nextOffset = ore.segmentIndex === 1 && this.tremorSystem
                    ? this.tremorSystem.getOreOffset(ore.index)
                    : { x: 0, y: 0 };
                const moveX = dx / length * distance + nextOffset.x - ore.tremorOffsetX;
                const moveY = dy / length * distance + nextOffset.y - ore.tremorOffsetY;
                const body = {
                    x: ore.x - this.oreSize / 2,
                    y: ore.y - this.oreSize / 2,
                    width: this.oreSize,
                    height: this.oreSize
                };
                const collision = this.physics.move(
                    body,
                    moveX,
                    moveY,
                    ore.segmentIndex === 1 ? [] : this.solids,
                    this.bounds
                );
                if (collision.hitX || collision.hitY || collision.hitBoundary) return;
                ore.x = body.x + this.oreSize / 2;
                ore.y = body.y + this.oreSize / 2;
                ore.tremorOffsetX = nextOffset.x;
                ore.tremorOffsetY = nextOffset.y;

                ore.segmentDistance += distance;
                if (ore.segmentDistance >= length) {
                    ore.x = target.x;
                    ore.y = target.y;
                    ore.tremorOffsetX = 0;
                    ore.tremorOffsetY = 0;
                    ore.segmentIndex++;
                    ore.segmentDistance = 0;
                    if (ore.segmentIndex >= route.length - 1) this._deliver(ore);
                }
            });
        }

        render(renderer) {
            if (!this.source || !this.output) return;
            const ctx = renderer.ctx;

            ctx.save();
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
            ctx.lineWidth = 3;
            ctx.setLineDash([5, 7]);
            ctx.beginPath();
            ctx.moveTo(this.source.x, this.source.y);
            const bridge = this.theodoliteSystem.getBridge();
            ctx.lineTo(bridge ? bridge.x1 : this.source.x + 64, bridge ? bridge.y1 : this.source.y);
            if (bridge) {
                ctx.moveTo(bridge.x2, bridge.y2);
                ctx.lineTo(this.output.x, this.output.y);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#102335';
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.source.x, this.source.y, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#00f0ff';
            ctx.beginPath();
            ctx.moveTo(this.source.x, this.source.y - 11);
            ctx.lineTo(this.source.x + 10, this.source.y);
            ctx.lineTo(this.source.x, this.source.y + 11);
            ctx.lineTo(this.source.x - 10, this.source.y);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#182331';
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 3;
            ctx.fillRect(this.output.x - 19, this.output.y - 25, 38, 42);
            ctx.strokeRect(this.output.x - 19, this.output.y - 25, 38, 42);
            ctx.fillStyle = '#080d14';
            ctx.fillRect(this.output.x - 11, this.output.y + 4, 22, 13);
            ctx.restore();

            renderer.drawText('ORE FEED', this.source.x, this.source.y + 28, '10px monospace', '#00f0ff', 'center');
            renderer.drawText(
                this.output.label || 'OUTPUT CHUTE',
                this.output.x,
                this.output.y - 42,
                '10px monospace',
                this.output.color || '#ffd166',
                'center'
            );

            this.ores.forEach(ore => {
                if (ore.delivered || ore.delay > 0) return;
                ctx.save();
                ctx.fillStyle = '#26d9ff';
                ctx.strokeStyle = '#d6fbff';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(ore.x, ore.y - 8);
                ctx.lineTo(ore.x + 7, ore.y - 3);
                ctx.lineTo(ore.x + 5, ore.y + 5);
                ctx.lineTo(ore.x, ore.y + 8);
                ctx.lineTo(ore.x - 7, ore.y + 3);
                ctx.lineTo(ore.x - 5, ore.y - 5);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            });
        }

        _deliver(ore) {
            if (ore.delivered) return;
            ore.delivered = true;
            const delivered = this.gameState.objectives.oreDelivered + 1;
            this.gameState.setObjective('oreDelivered', delivered);
            this.onDelivery(ore);
        }
    }

    window.CobaltMine.OreTransportSystem = OreTransportSystem;
})(window);
