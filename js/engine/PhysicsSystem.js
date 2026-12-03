/* Cobalt Theodolite - Lightweight AABB Physics
 * Axis-separated movement for small moving bodies such as transported ore.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class PhysicsSystem {
        static overlaps(a, b) {
            return a.x < b.x + b.width &&
                a.x + a.width > b.x &&
                a.y < b.y + b.height &&
                a.y + a.height > b.y;
        }

        getLevelSolids(level) {
            if (!level || !Array.isArray(level.map) || !Number.isFinite(level.tileSize)) {
                throw new TypeError('PhysicsSystem: a level map and tile size are required.');
            }

            const solids = [];
            for (let row = 0; row < level.map.length; row++) {
                for (let col = 0; col < level.map[row].length; col++) {
                    if (level.map[row][col] === 1) {
                        solids.push({
                            x: col * level.tileSize,
                            y: row * level.tileSize,
                            width: level.tileSize,
                            height: level.tileSize
                        });
                    }
                }
            }

            (level.platforms || []).forEach(platform => {
                solids.push({
                    x: platform.x,
                    y: platform.y,
                    width: platform.width,
                    height: platform.height
                });
            });
            return solids;
        }

        move(body, velocityX, velocityY, solids, bounds) {
            if (!body || ![body.x, body.y, body.width, body.height, velocityX, velocityY].every(Number.isFinite) ||
                body.width <= 0 || body.height <= 0 || !Array.isArray(solids)) {
                throw new TypeError('PhysicsSystem: body, velocities, and solids must be valid.');
            }
            if (!bounds || !Number.isFinite(bounds.width) || !Number.isFinite(bounds.height)) {
                throw new TypeError('PhysicsSystem: world bounds must have finite dimensions.');
            }

            const result = { hitX: false, hitY: false, hitBoundary: false };
            const startX = body.x;
            const startY = body.y;

            body.x = this._moveAxis(body, velocityX, solids, 'x');
            result.hitX = body.x !== startX + velocityX;
            body.y = this._moveAxis(body, velocityY, solids, 'y');
            result.hitY = body.y !== startY + velocityY;

            const boundedX = Math.max(0, Math.min(body.x, Math.max(0, bounds.width - body.width)));
            const boundedY = Math.max(0, Math.min(body.y, Math.max(0, bounds.height - body.height)));
            result.hitBoundary = boundedX !== body.x || boundedY !== body.y;
            result.hitX = result.hitX || boundedX !== body.x;
            result.hitY = result.hitY || boundedY !== body.y;
            body.x = boundedX;
            body.y = boundedY;

            return result;
        }

        _moveAxis(body, distance, solids, axis) {
            if (distance === 0) return body[axis];
            const otherAxis = axis === 'x' ? 'y' : 'x';
            const otherSize = axis === 'x' ? 'height' : 'width';
            const size = axis === 'x' ? 'width' : 'height';
            const start = body[axis];
            let target = start + distance;

            solids.forEach(solid => {
                if (body[otherAxis] + body[otherSize] <= solid[otherAxis] ||
                    body[otherAxis] >= solid[otherAxis] + solid[otherSize]) {
                    return;
                }

                if (distance > 0 && start + body[size] <= solid[axis] &&
                    target + body[size] > solid[axis]) {
                    target = Math.min(target, solid[axis] - body[size]);
                } else if (distance < 0 && start >= solid[axis] + solid[size] &&
                    target < solid[axis] + solid[size]) {
                    target = Math.max(target, solid[axis] + solid[size]);
                }
            });
            return target;
        }
    }

    window.CobaltTheodolite.PhysicsSystem = PhysicsSystem;
})(window);
