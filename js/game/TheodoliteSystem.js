/* Cobalt Theodolite - Theodolite Stations
 * Selectable survey nodes with visual state and connection ports.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class TheodoliteSystem {
        constructor(input, renderer, gameState = null) {
            this.input = input;
            this.renderer = renderer;
            this.gameState = gameState;
            this.stations = [];
            this.selectedStationId = null;
            this.connectionPair = null;
            this.bridges = [];
            this.bridge = null;
            this.message = '';
            this.messageTimer = 0;
            this.aimSpeed = Math.PI / 3;
            this.alignmentTolerance = Math.PI / 90;
        }

        loadStations(stations) {
            if (!Array.isArray(stations)) {
                throw new TypeError('TheodoliteSystem: stations must be an array.');
            }
            const stationIds = new Set();
            this.stations = stations.map(station => {
                if (!station || typeof station.id !== 'string' || !station.id ||
                    !Number.isFinite(station.x) || !Number.isFinite(station.y)) {
                    throw new TypeError('TheodoliteSystem: each station needs an ID and finite coordinates.');
                }
                if (stationIds.has(station.id)) {
                    throw new Error(`TheodoliteSystem: duplicate station ID "${station.id}".`);
                }
                if (station.radius !== undefined && (!Number.isFinite(station.radius) || station.radius <= 0)) {
                    throw new RangeError(`TheodoliteSystem: station "${station.id}" has an invalid selection radius.`);
                }
                stationIds.add(station.id);
                return { ...station, angle: 0, connected: false };
            });
            this.stations.forEach(station => {
                station.angle = 0;
            });
            this.selectedStationId = null;
            this.connectionPair = this.stations.length === 2 ? {
                stationAId: this.stations[0].id,
                stationBId: this.stations[1].id
            } : null;
            if (this.connectionPair) this._aimPairAtEachOther();
            this.bridges = [];
            this.bridge = null;
            if (this.gameState) this.gameState.setObjective('connected', false);
        }

        getSelectedStation() {
            return this.stations.find(station => station.id === this.selectedStationId) || null;
        }

        getStation(id) {
            return this.stations.find(station => station.id === id) || null;
        }

        getBridge() {
            return this.bridge;
        }

        getBridges() {
            return this.bridges;
        }

        getConnectionPair() {
            return this.connectionPair ? { ...this.connectionPair } : null;
        }

        getTargetStation(id) {
            if (!this.connectionPair) return null;
            if (id === this.connectionPair.stationAId && this.connectionPair.stationBId) {
                return this.getStation(this.connectionPair.stationBId);
            }
            if (id === this.connectionPair.stationBId) {
                return this.getStation(this.connectionPair.stationAId);
            }
            return null;
        }

        alignmentError(id) {
            const station = this.getStation(id);
            const target = station && this.getTargetStation(id);
            if (!station || !target) return null;
            const difference = station.angle - this._targetAngle(station, target);
            return Math.atan2(Math.sin(difference), Math.cos(difference));
        }

        isAligned(id) {
            const error = this.alignmentError(id);
            return error !== null && Math.abs(error) <= this.alignmentTolerance;
        }

        areStationsAligned() {
            const pair = this.connectionPair;
            return Boolean(pair && pair.stationAId && pair.stationBId &&
                this.isAligned(pair.stationAId) && this.isAligned(pair.stationBId));
        }

        adjustAim(direction, dt) {
            const station = this.getSelectedStation();
            const target = station && this.getTargetStation(station.id);
            if (!station || !target || this._hasBridgeBetween(station.id, target.id) ||
                !Number.isFinite(direction) || !Number.isFinite(dt)) return;
            station.angle = Math.atan2(
                Math.sin(station.angle + direction * this.aimSpeed * dt),
                Math.cos(station.angle + direction * this.aimSpeed * dt)
            );
        }

        tryBuildConnection() {
            const pair = this.connectionPair;
            if (!pair || !pair.stationAId || !pair.stationBId) {
                this._showMessage('SELECT TWO STATIONS FIRST');
                return false;
            }
            if (this._hasBridgeBetween(pair.stationAId, pair.stationBId)) {
                this._showMessage('VIADUCT ALREADY ONLINE');
                return false;
            }
            if (!this.areStationsAligned()) {
                this._showMessage('ALIGN THE SELECTED STATIONS FIRST');
                return false;
            }

            const stationA = this.getStation(pair.stationAId);
            const stationB = this.getStation(pair.stationBId);
            const bridge = {
                stationAId: stationA.id,
                stationBId: stationB.id,
                x1: stationA.x,
                y1: stationA.y,
                x2: stationB.x,
                y2: stationB.y,
                length: Math.hypot(stationB.x - stationA.x, stationB.y - stationA.y)
            };
            this.bridges.push(bridge);
            if (!this.bridge) this.bridge = bridge;
            stationA.connected = true;
            stationB.connected = true;
            if (this.gameState) this.gameState.setObjective('connected', this.bridges.length > 0);
            if (this.stations.length > 2) {
                this.connectionPair = null;
                this.selectedStationId = null;
            }
            this._showMessage('LASER VIADUCT ONLINE');
            return true;
        }

        update(dt) {
            const frameTime = Number.isFinite(dt) ? Math.min(Math.max(dt, 0), 0.1) : 0;
            this.messageTimer = Math.max(0, this.messageTimer - frameTime);
            if (this.messageTimer === 0) this.message = '';

            if (this.input.mouse.justClicked) {
                const worldX = this.input.mouse.x + this.renderer.camera.x;
                const worldY = this.input.mouse.y + this.renderer.camera.y;
                let selectedStation = null;
                let nearestDistance = Infinity;
                this.stations.forEach(candidate => {
                    const distance = Math.hypot(candidate.x - worldX, candidate.y - worldY);
                    const radius = candidate.radius || 22;
                    if (distance <= radius && distance < nearestDistance) {
                        selectedStation = candidate;
                        nearestDistance = distance;
                    }
                });
                this.selectedStationId = selectedStation ? selectedStation.id : null;
                if (selectedStation && this.stations.length > 2) {
                    if (!this.connectionPair) {
                        this.connectionPair = { stationAId: selectedStation.id, stationBId: null };
                    } else if (!this.connectionPair.stationBId &&
                        this.connectionPair.stationAId !== selectedStation.id) {
                        this.connectionPair.stationBId = selectedStation.id;
                        this._aimPairAtEachOther();
                    } else if (this.connectionPair.stationBId &&
                        selectedStation.id !== this.connectionPair.stationAId &&
                        selectedStation.id !== this.connectionPair.stationBId) {
                        this.connectionPair = { stationAId: selectedStation.id, stationBId: null };
                    }
                }
            }

            if (this.getSelectedStation()) {
                const direction = Number(this.input.isActionActive('aim_right')) -
                    Number(this.input.isActionActive('aim_left'));
                this.adjustAim(direction, frameTime);
            }

            if (this.input.isActionJustPressed('interact')) {
                this.tryBuildConnection();
            }
        }

        render(renderer) {
            const ctx = renderer.ctx;
            this.bridges.forEach(bridge => {
                ctx.save();
                ctx.lineCap = 'round';
                ctx.strokeStyle = 'rgba(0, 240, 255, 0.28)';
                ctx.lineWidth = 18;
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 18;
                ctx.beginPath();
                ctx.moveTo(bridge.x1, bridge.y1);
                ctx.lineTo(bridge.x2, bridge.y2);
                ctx.stroke();
                ctx.shadowBlur = 0;
                ctx.strokeStyle = '#00f0ff';
                ctx.lineWidth = 7;
                ctx.beginPath();
                ctx.moveTo(bridge.x1, bridge.y1);
                ctx.lineTo(bridge.x2, bridge.y2);
                ctx.stroke();
                ctx.strokeStyle = '#e6fdff';
                ctx.lineWidth = 2;
                ctx.setLineDash([8, 8]);
                ctx.beginPath();
                ctx.moveTo(bridge.x1, bridge.y1);
                ctx.lineTo(bridge.x2, bridge.y2);
                ctx.stroke();
                ctx.restore();
            });

            this.stations.forEach(station => {
                const selected = station.id === this.selectedStationId;
                const aligned = this.isAligned(station.id);
                const active = this.bridges.some(bridge =>
                    bridge.stationAId === station.id || bridge.stationBId === station.id
                ) || aligned;
                const color = active ? '#57f287' : selected ? '#ffd166' : '#00f0ff';

                ctx.save();
                ctx.globalAlpha = 0.18;
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(station.x, station.y, selected ? 30 : 24, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
                ctx.strokeStyle = color;
                ctx.lineWidth = selected ? 3 : 2;
                ctx.beginPath();
                ctx.arc(station.x, station.y, 17, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = '#101925';
                ctx.fillRect(station.x - 12, station.y - 7, 24, 14);
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.strokeRect(station.x - 12, station.y - 7, 24, 14);

                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(station.x, station.y, 4, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(station.x - 12, station.y + 11);
                ctx.lineTo(station.x - 17, station.y + 18);
                ctx.moveTo(station.x + 12, station.y + 11);
                ctx.lineTo(station.x + 17, station.y + 18);
                ctx.stroke();
                ctx.restore();

                ctx.save();
                ctx.strokeStyle = color;
                ctx.globalAlpha = selected ? 0.8 : 0.4;
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 5]);
                ctx.beginPath();
                ctx.moveTo(station.x, station.y);
                ctx.lineTo(
                    station.x + Math.cos(station.angle) * 112,
                    station.y + Math.sin(station.angle) * 112
                );
                ctx.stroke();
                ctx.restore();

                const error = this.alignmentError(station.id);
                const waitingForTarget = this.stations.length > 2 && this.connectionPair &&
                    !this.connectionPair.stationBId && this.connectionPair.stationAId === station.id;
                const alignment = waitingForTarget ? 'SELECT SECOND NODE' :
                    error === null ? 'NO LINK TARGET' :
                    aligned ? 'ALIGNED' :
                        `${(Math.abs(error) * 180 / Math.PI).toFixed(1)} deg OFF - TURN ${error > 0 ? 'LEFT' : 'RIGHT'}`;
                renderer.drawText(
                    `${station.label || station.id.toUpperCase()}${selected ? '  SELECTED' : ''}`,
                    station.x,
                    station.y - 38,
                    'bold 12px monospace',
                    color,
                    'center'
                );
                renderer.drawText(
                    alignment,
                    station.x,
                    station.y + 25,
                    '10px monospace',
                    color,
                    'center'
                );
            });

            if (this.messageTimer > 0) {
                renderer.drawText(this.message, 480, 28, 'bold 14px monospace', '#ffd166', 'center');
            }
        }

        _targetAngle(station, target) {
            return Math.atan2(target.y - station.y, target.x - station.x);
        }

        _aimPairAtEachOther() {
            const stationA = this.getStation(this.connectionPair.stationAId);
            const stationB = this.getStation(this.connectionPair.stationBId);
            if (!stationA || !stationB) return;
            stationA.angle = this._targetAngle(stationA, stationB) + 0.12;
            stationB.angle = this._targetAngle(stationB, stationA) - 0.12;
        }

        _hasBridgeBetween(stationAId, stationBId) {
            return this.bridges.some(bridge =>
                (bridge.stationAId === stationAId && bridge.stationBId === stationBId) ||
                (bridge.stationAId === stationBId && bridge.stationBId === stationAId)
            );
        }

        _showMessage(message) {
            this.message = message;
            this.messageTimer = 2;
        }
    }

    window.CobaltTheodolite.TheodoliteSystem = TheodoliteSystem;
})(window);
