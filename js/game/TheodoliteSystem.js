/* Cobalt Mine - Theodolite Stations
 * Selectable survey nodes with visual state and connection ports.
 */
(function(window) {
    'use strict';

    window.CobaltMine = window.CobaltMine || {};

    class TheodoliteSystem {
        constructor(input, renderer) {
            this.input = input;
            this.renderer = renderer;
            this.stations = [];
            this.selectedStationId = null;
            this.aimSpeed = Math.PI / 3;
            this.alignmentTolerance = Math.PI / 90;
        }

        loadStations(stations) {
            if (!Array.isArray(stations)) {
                throw new TypeError('TheodoliteSystem: stations must be an array.');
            }
            this.stations = stations.map(station => {
                if (!station || typeof station.id !== 'string' ||
                    !Number.isFinite(station.x) || !Number.isFinite(station.y)) {
                    throw new TypeError('TheodoliteSystem: each station needs an ID and finite coordinates.');
                }
                return { ...station, angle: 0, connected: false };
            });
            this.stations.forEach((station, index) => {
                const target = this.getTargetStation(station.id);
                if (target) {
                    station.angle = this._targetAngle(station, target) + (index === 0 ? 0.12 : -0.12);
                }
            });
            this.selectedStationId = null;
        }

        getSelectedStation() {
            return this.stations.find(station => station.id === this.selectedStationId) || null;
        }

        getStation(id) {
            return this.stations.find(station => station.id === id) || null;
        }

        getTargetStation(id) {
            if (this.stations.length !== 2) return null;
            return this.stations.find(station => station.id !== id) || null;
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
            return this.stations.length === 2 && this.stations.every(station => this.isAligned(station.id));
        }

        adjustAim(direction, dt) {
            const station = this.getSelectedStation();
            if (!station || !Number.isFinite(direction) || !Number.isFinite(dt)) return;
            station.angle = Math.atan2(
                Math.sin(station.angle + direction * this.aimSpeed * dt),
                Math.cos(station.angle + direction * this.aimSpeed * dt)
            );
        }

        update(dt) {
            if (this.input.mouse.justClicked) {
                const worldX = this.input.mouse.x + this.renderer.camera.x;
                const worldY = this.input.mouse.y + this.renderer.camera.y;
                const station = this.stations.find(candidate =>
                    Math.hypot(candidate.x - worldX, candidate.y - worldY) <= (candidate.radius || 22)
                );
                this.selectedStationId = station ? station.id : null;
            }

            if (this.getSelectedStation()) {
                const direction = Number(this.input.isActionActive('aim_right')) -
                    Number(this.input.isActionActive('aim_left'));
                this.adjustAim(direction, Math.min(Math.max(dt, 0), 0.1));
            }
        }

        render(renderer) {
            const ctx = renderer.ctx;
            this.stations.forEach(station => {
                const selected = station.id === this.selectedStationId;
                const aligned = this.isAligned(station.id);
                const active = station.connected || aligned;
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
                const alignment = error === null ? 'NO TARGET' :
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
        }

        _targetAngle(station, target) {
            return Math.atan2(target.y - station.y, target.x - station.x);
        }
    }

    window.CobaltMine.TheodoliteSystem = TheodoliteSystem;
})(window);
