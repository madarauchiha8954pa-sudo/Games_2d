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
                return { ...station, connected: false };
            });
            this.selectedStationId = null;
        }

        getSelectedStation() {
            return this.stations.find(station => station.id === this.selectedStationId) || null;
        }

        getStation(id) {
            return this.stations.find(station => station.id === id) || null;
        }

        update() {
            if (!this.input.mouse.justClicked) return;

            const worldX = this.input.mouse.x + this.renderer.camera.x;
            const worldY = this.input.mouse.y + this.renderer.camera.y;
            const station = this.stations.find(candidate =>
                Math.hypot(candidate.x - worldX, candidate.y - worldY) <= (candidate.radius || 22)
            );
            this.selectedStationId = station ? station.id : null;
        }

        render(renderer) {
            const ctx = renderer.ctx;
            this.stations.forEach(station => {
                const selected = station.id === this.selectedStationId;
                const active = station.connected;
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

                renderer.drawText(
                    `${station.label || station.id.toUpperCase()}${selected ? '  SELECTED' : ''}`,
                    station.x,
                    station.y - 38,
                    'bold 12px monospace',
                    color,
                    'center'
                );
            });
        }
    }

    window.CobaltMine.TheodoliteSystem = TheodoliteSystem;
})(window);
