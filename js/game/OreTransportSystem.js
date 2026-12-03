/* Cobalt Theodolite - Ore Transportation
 * Routes quota-allocated ore through connected stations to output chutes.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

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
            this.outputs = [];
            this.multipleOutputs = false;
            this.sourceConveyor = null;
            this.routeCache = new Map();
            this.routeGraph = null;
            this.routeGraphLength = -1;
            this.solids = [];
            this.bounds = { width: 0, height: 0 };
            this.speed = 100;
            this.oreSize = 14;
        }

        setTremorSystem(tremorSystem) {
            if (!tremorSystem || typeof tremorSystem.getOreOffset !== 'function' ||
                typeof tremorSystem.isActive !== 'function' ||
                typeof tremorSystem.isSurgeSecured !== 'function') {
                throw new TypeError('OreTransportSystem: a magnetic tremor system is required.');
            }
            this.tremorSystem = tremorSystem;
        }

        loadLevel(level) {
            this.ores = [];
            this.source = null;
            this.output = null;
            this.outputs = [];
            this.multipleOutputs = false;
            this.sourceConveyor = null;
            this.routeCache.clear();
            this.routeGraph = null;
            this.routeGraphLength = -1;
            this.solids = [];
            if (!level || !level.oreSource) return false;

            const required = level.stats && level.stats.requiredOre;
            const outputDefinitions = Array.isArray(level.outputChutes)
                ? level.outputChutes
                : level.outputChute ? [level.outputChute] : [];
            if (!Number.isInteger(required) || required < 1 ||
                outputDefinitions.length === 0 ||
                ![level.oreSource.x, level.oreSource.y].every(Number.isFinite) ||
                typeof level.oreSource.stationId !== 'string' ||
                !this.theodoliteSystem.getStation(level.oreSource.stationId)) {
                throw new TypeError('OreTransportSystem: level ore route data is invalid.');
            }
            if (!Number.isInteger(level.oreSource.capacity) || level.oreSource.capacity < required) {
                throw new RangeError('OreTransportSystem: ore source capacity must cover the required shipment.');
            }

            this.source = { ...level.oreSource };
            if (this.source.conveyorId) {
                const conveyor = (level.conveyors || []).find(candidate =>
                    candidate.id === this.source.conveyorId
                );
                if (!conveyor || !Number.isFinite(conveyor.speed) || conveyor.speed <= 0 ||
                    !Number.isFinite(conveyor.x) || !Number.isFinite(conveyor.y) ||
                    !Number.isFinite(conveyor.width) || conveyor.width <= 0 ||
                    !Number.isFinite(conveyor.height) || conveyor.height <= 0 ||
                    ![-1, 1].includes(conveyor.dir)) {
                    throw new TypeError('OreTransportSystem: source conveyor data is invalid.');
                }
                this.sourceConveyor = { ...conveyor };
            }
            const outputIds = new Set();
            this.outputs = outputDefinitions.map((output, index) => {
                const id = output && output.id !== undefined ? output.id : `output-${index + 1}`;
                const quota = Array.isArray(level.outputChutes) ? output && output.quota : required;
                if (!output || typeof id !== 'string' || !id || typeof output.stationId !== 'string' ||
                    !Number.isFinite(output.x) || !Number.isFinite(output.y) ||
                    !this.theodoliteSystem.getStation(output.stationId) ||
                    !Number.isInteger(quota) || quota < 1) {
                    throw new TypeError('OreTransportSystem: each output needs a station, position, and positive quota.');
                }
                if (outputIds.has(id)) {
                    throw new Error(`OreTransportSystem: duplicate output ID "${id}".`);
                }
                outputIds.add(id);
                return { ...output, id, quota, delivered: 0 };
            });
            if (this.outputs.reduce((sum, output) => sum + output.quota, 0) !== required) {
                throw new RangeError('OreTransportSystem: output quotas must add up to the required ore amount.');
            }
            this.output = this.outputs[0];
            this.multipleOutputs = Array.isArray(level.outputChutes);
            this.solids = this.physics.getLevelSolids(level);
            this.bounds = {
                width: level.cols * level.tileSize,
                height: level.rows * level.tileSize
            };
            const remainingQuotas = this.outputs.map(output => ({
                id: output.id,
                remaining: output.quota
            }));
            const destinations = [];
            let destinationIndex = 0;
            while (destinations.length < required) {
                const allocation = remainingQuotas[destinationIndex % remainingQuotas.length];
                destinationIndex++;
                if (allocation.remaining > 0) {
                    destinations.push(allocation.id);
                    allocation.remaining--;
                }
            }
            const deliveriesByOutput = {};
            const oreLostByOutput = {};
            const outputQuotas = {};
            this.outputs.forEach(output => {
                deliveriesByOutput[output.id] = 0;
                oreLostByOutput[output.id] = 0;
                outputQuotas[output.id] = output.quota;
            });
            this.ores = Array.from({ length: required }, (_, index) => ({
                id: `ore-${index + 1}`,
                index,
                x: this.source.x - index * 18,
                y: this.source.y,
                delay: index * 1.25,
                destinationId: destinations[index],
                route: null,
                segmentIndex: 0,
                segmentDistance: 0,
                tremorOffsetX: 0,
                tremorOffsetY: 0,
                delivered: false
            }));
            this.gameState.resetObjectives({
                ...this.gameState.objectives,
                oreDelivered: 0,
                oreLost: 0,
                oreRequired: required,
                deliveriesByOutput,
                oreLostByOutput,
                outputQuotas
            });
            return true;
        }

        getOutputProgress() {
            return this.outputs.map(output => ({
                id: output.id,
                label: output.label || output.id,
                delivered: output.delivered,
                quota: output.quota
            }));
        }

        update(dt) {
            const frameTime = Number.isFinite(dt) ? Math.min(Math.max(dt, 0), 0.1) : 0;
            if (frameTime === 0 || !this.source || this.outputs.length === 0) return;

            this.ores.forEach(ore => {
                if (ore.delivered || ore.lost) return;
                if (ore.delay > 0) {
                    ore.delay = Math.max(0, ore.delay - frameTime);
                    return;
                }

                if (!ore.route) {
                    const output = this.outputs.find(candidate => candidate.id === ore.destinationId);
                    if (!output) throw new Error(`OreTransportSystem: missing destination for "${ore.id}".`);
                    ore.route = this._buildRoute(output);
                    if (!ore.route) return;
                }

                const route = ore.route;
                const start = route[ore.segmentIndex];
                const target = route[ore.segmentIndex + 1];
                if (!start || !target) {
                    throw new Error(`OreTransportSystem: invalid route progress for "${ore.id}".`);
                }

                const dx = target.x - start.x;
                const dy = target.y - start.y;
                const length = Math.hypot(dx, dy);
                if (length === 0) {
                    ore.segmentIndex++;
                    if (ore.segmentIndex >= route.length - 1) this._deliver(ore);
                    return;
                }

                const remaining = length - ore.segmentDistance;
                const speed = target.isConveyor && this.sourceConveyor
                    ? Math.max(this.speed, this.sourceConveyor.speed)
                    : this.speed;
                const distance = Math.min(speed * frameTime, remaining);
                const nextOffset = target.isBridge && this.tremorSystem
                    ? this.tremorSystem.getOreOffset(ore.index)
                    : { x: 0, y: 0 };
                if (target.isBridge && this.tremorSystem && this.tremorSystem.isActive() &&
                    !this.tremorSystem.isSurgeSecured() &&
                    Math.hypot(nextOffset.x, nextOffset.y) >= this.oreSize / 2) {
                    this._lose(ore);
                    return;
                }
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
                    target.isBridge ? [] : this.solids,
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

        _buildRoute(output) {
            const stationPath = this._getStationPath(this.source.stationId, output.stationId);
            if (!stationPath) return null;
            const route = [{ x: this.source.x, y: this.source.y, isBridge: false }];
            const firstStation = stationPath[0].station;
            const conveyorFeedsFirstStation = this.sourceConveyor &&
                Math.sign(firstStation.x - this.source.x) === this.sourceConveyor.dir &&
                firstStation.y >= this.sourceConveyor.y &&
                firstStation.y <= this.sourceConveyor.y + this.sourceConveyor.height &&
                Math.min(this.source.x, firstStation.x) >= this.sourceConveyor.x &&
                Math.max(this.source.x, firstStation.x) <= this.sourceConveyor.x + this.sourceConveyor.width;
            stationPath.forEach((entry, index) => {
                route.push({
                    x: entry.station.x,
                    y: entry.station.y,
                    isBridge: index > 0 && Boolean(entry.bridge),
                    isConveyor: index === 0 && Boolean(conveyorFeedsFirstStation)
                });
            });
            route.push({ x: output.x, y: output.y, isBridge: false });
            return route;
        }

        _getStationPath(startId, destinationId) {
            const bridges = this.theodoliteSystem.getBridges();
            if (bridges !== this.routeGraph || bridges.length !== this.routeGraphLength) {
                this.routeCache.clear();
                this.routeGraph = bridges;
                this.routeGraphLength = bridges.length;
            }

            const key = `${startId}\u0000${destinationId}`;
            if (this.routeCache.has(key)) return this.routeCache.get(key);
            const path = this._findStationPath(startId, destinationId, bridges);
            this.routeCache.set(key, path);
            return path;
        }

        _findStationPath(startId, destinationId, bridges) {
            const previousStation = new Map([[startId, null]]);
            const bridgeToStation = new Map();
            const queue = [startId];

            while (queue.length > 0) {
                const currentId = queue.shift();
                if (currentId === destinationId) break;
                bridges.forEach(bridge => {
                    let neighborId = null;
                    if (bridge.stationAId === currentId) neighborId = bridge.stationBId;
                    else if (bridge.stationBId === currentId) neighborId = bridge.stationAId;
                    if (neighborId && !previousStation.has(neighborId)) {
                        previousStation.set(neighborId, currentId);
                        bridgeToStation.set(neighborId, bridge);
                        queue.push(neighborId);
                    }
                });
            }

            if (!previousStation.has(destinationId)) return null;
            const path = [];
            let stationId = destinationId;
            while (stationId !== null) {
                const station = this.theodoliteSystem.getStation(stationId);
                if (!station) return null;
                path.unshift({
                    station,
                    bridge: bridgeToStation.get(stationId) || null
                });
                stationId = previousStation.get(stationId);
            }
            return path;
        }

        render(renderer) {
            if (!this.source || this.outputs.length === 0) return;
            const ctx = renderer.ctx;

            ctx.save();
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
            ctx.lineWidth = 3;
            ctx.setLineDash([5, 7]);
            ctx.beginPath();
            this.outputs.forEach(output => {
                const stationPath = this._getStationPath(this.source.stationId, output.stationId);
                if (!stationPath) return;
                const firstStation = stationPath[0].station;
                const lastStation = stationPath[stationPath.length - 1].station;
                ctx.moveTo(this.source.x, this.source.y);
                ctx.lineTo(firstStation.x, firstStation.y);
                ctx.moveTo(lastStation.x, lastStation.y);
                ctx.lineTo(output.x, output.y);
            });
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

            if (!this.multipleOutputs) {
                const output = this.output;
                const color = output.color || '#ffd166';
                ctx.fillStyle = '#182331';
                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.fillRect(output.x - 19, output.y - 25, 38, 42);
                ctx.strokeRect(output.x - 19, output.y - 25, 38, 42);
                ctx.fillStyle = '#080d14';
                ctx.fillRect(output.x - 11, output.y + 4, 22, 13);
            }
            ctx.restore();

            renderer.drawText('ORE FEED', this.source.x, this.source.y + 28, '10px monospace', '#00f0ff', 'center');
            if (!this.multipleOutputs) {
                renderer.drawText(
                    this.output.label || 'OUTPUT CHUTE',
                    this.output.x,
                    this.output.y - 42,
                    '10px monospace',
                    this.output.color || '#ffd166',
                    'center'
                );
            }

            this.ores.forEach(ore => {
                if (ore.delivered || ore.lost || ore.delay > 0) return;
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
            if (ore.delivered || ore.lost) return;
            const output = this.outputs.find(candidate => candidate.id === ore.destinationId);
            if (!output) throw new Error(`OreTransportSystem: missing delivery output for "${ore.id}".`);
            if (output.delivered >= output.quota) {
                throw new Error(`OreTransportSystem: output quota exceeded for "${output.id}".`);
            }
            ore.delivered = true;
            output.delivered++;
            const delivered = this.gameState.objectives.oreDelivered + 1;
            this.gameState.setObjective('oreDelivered', delivered);
            const deliveriesByOutput = {
                ...this.gameState.objectives.deliveriesByOutput,
                [output.id]: output.delivered
            };
            this.gameState.setObjective('deliveriesByOutput', deliveriesByOutput);
            this.onDelivery(ore);
        }

        _lose(ore) {
            if (ore.delivered || ore.lost) return;
            ore.lost = true;
            ore.tremorOffsetX = 0;
            ore.tremorOffsetY = 0;
            this.gameState.setObjective('oreLost', (this.gameState.objectives.oreLost || 0) + 1);
            const oreLostByOutput = {
                ...this.gameState.objectives.oreLostByOutput,
                [ore.destinationId]: (this.gameState.objectives.oreLostByOutput[ore.destinationId] || 0) + 1
            };
            this.gameState.setObjective('oreLostByOutput', oreLostByOutput);
        }
    }

    window.CobaltTheodolite.OreTransportSystem = OreTransportSystem;
})(window);
