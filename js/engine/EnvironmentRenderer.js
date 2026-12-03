/* Cobalt Theodolite - Environment Renderer
 * Shared visual environment engine for dark deep-crust subterranean mining.
 * Provides reusable procedural drawing routines for:
 *  - Parallax rocky cavern backgrounds & strata
 *  - Bioluminescent glowing cobalt crystal clusters & monoliths
 *  - Heavy industrial steel grid platforms, railings & girder trestles
 *  - Dark abyssal chasms, bottomless drop-offs & fog plumes
 *  - Industrial machinery (drills, ore crushers, reactors, ventilation turbines)
 *  - Animated conveyor belts with moving ore chunks
 *  - Mining structures (bulkheads, headframes, pipes, conduits, caged lamps)
 *  - Atmospheric dust motes, sparks, steam & dynamic lighting glows
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    class EnvironmentRenderer {
        constructor() {
            // Particle pools for performance
            this.dustMotes = this._initDustMotes(45);
            this.sparks = [];
            this.steamPuffs = [];
            this.animTime = 0;
        }

        _initDustMotes(count) {
            const motes = [];
            for (let i = 0; i < count; i++) {
                motes.push({
                    x: Math.random() * 1600,
                    y: Math.random() * 900,
                    size: 1 + Math.random() * 2,
                    speedX: (Math.random() - 0.5) * 12,
                    speedY: -4 - Math.random() * 10,
                    phase: Math.random() * Math.PI * 2,
                    alpha: 0.2 + Math.random() * 0.5,
                    isCobalt: Math.random() > 0.4
                });
            }
            return motes;
        }

        update(dt) {
            this.animTime += dt;

            // Update dust motes
            for (let i = 0; i < this.dustMotes.length; i++) {
                const m = this.dustMotes[i];
                m.x += m.speedX * dt;
                m.y += m.speedY * dt;
                m.phase += dt * 1.5;

                // Wrap around bounds
                if (m.y < 0) m.y = 800;
                if (m.x < 0) m.x = 1500;
                if (m.x > 1500) m.x = 0;
            }

            // Spawn intermittent sparks near machinery or rich cobalt
            if (Math.random() < 0.25 && this.sparks.length < 30) {
                this.sparks.push({
                    x: 0, // Will be set by emitters
                    y: 0,
                    vx: (Math.random() - 0.5) * 40,
                    vy: -15 - Math.random() * 30,
                    life: 0.4 + Math.random() * 0.4,
                    maxLife: 0.8,
                    color: Math.random() > 0.3 ? '#00f0ff' : '#ffffff'
                });
            }

            for (let i = this.sparks.length - 1; i >= 0; i--) {
                const s = this.sparks[i];
                s.life -= dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;
                s.vy += 45 * dt; // gravity
                if (s.life <= 0) {
                    this.sparks.splice(i, 1);
                }
            }
        }

        /* =========================================================================
           1. PARALLAX ROCKY CAVERN BACKGROUND & STRATA
           ========================================================================= */

        /**
         * Renders layered rocky cave walls with parallax depth and jagged strata
         */
        drawRockyBackground(ctx, camera, worldWidth, worldHeight, theme) {
            const time = this.animTime;

            // 1. Base Deep Void Gradient
            const bgGrad = ctx.createLinearGradient(0, 0, 0, worldHeight);
            bgGrad.addColorStop(0, '#04060a');
            bgGrad.addColorStop(0.5, '#070a12');
            bgGrad.addColorStop(1, theme.ambientColor || '#0a0d16');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, worldWidth, worldHeight);

            // 2. Far Background Layer (Distant Rock Strata & Giant Fissures)
            ctx.save();
            const farParallaxX = camera.x * 0.3;
            const farParallaxY = camera.y * 0.3;

            ctx.fillStyle = 'rgba(8, 12, 20, 0.9)';
            ctx.beginPath();
            ctx.moveTo(0, 0);

            // Jagged mountain silhouette inside cavern ceiling/walls
            for (let x = 0; x <= worldWidth + 200; x += 120) {
                const offset = Math.sin((x + farParallaxX) * 0.008) * 60 + Math.cos((x + farParallaxX) * 0.02) * 30;
                ctx.lineTo(x, 100 + offset);
            }
            ctx.lineTo(worldWidth + 200, 0);
            ctx.closePath();
            ctx.fill();

            // Distant bottom cavern floor rise
            ctx.fillStyle = 'rgba(10, 15, 24, 0.85)';
            ctx.beginPath();
            ctx.moveTo(0, worldHeight);
            for (let x = 0; x <= worldWidth + 200; x += 100) {
                const offset = Math.cos((x + farParallaxX) * 0.01) * 70 + Math.sin((x + farParallaxX) * 0.025) * 35;
                ctx.lineTo(x, worldHeight - 120 + offset);
            }
            ctx.lineTo(worldWidth + 200, worldHeight);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // 3. Midground Rock Crags & Strata Veins
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
            ctx.lineWidth = 1.5;
            for (let y = 80; y < worldHeight; y += 140) {
                ctx.beginPath();
                for (let x = 0; x < worldWidth; x += 60) {
                    const py = y + Math.sin(x * 0.02 + y) * 16 + Math.cos(x * 0.005) * 20;
                    if (x === 0) ctx.moveTo(x, py);
                    else ctx.lineTo(x, py);
                }
                ctx.stroke();
            }

            // Embedded faint mineral glints in rock
            ctx.fillStyle = 'rgba(0, 240, 255, 0.25)';
            for (let i = 0; i < 30; i++) {
                const gx = (i * 137) % worldWidth;
                const gy = (i * 97) % worldHeight;
                const glintPulse = 0.5 + 0.5 * Math.sin(time * 2 + i);
                ctx.fillRect(gx, gy, 2, 2);
                if (glintPulse > 0.8) {
                    ctx.fillRect(gx - 1, gy, 4, 1);
                    ctx.fillRect(gx, gy - 1, 1, 4);
                }
            }
            ctx.restore();
        }

        /* =========================================================================
           2. CHASMS & BOTTOMLESS DROP-OFFS
           ========================================================================= */

        /**
         * Draws an abyssal chasm pit with broken rocky edges, depth gradient, and caution railings
         */
        drawChasm(ctx, x, y, width, height, options = {}) {
            const time = this.animTime;
            const theme = options.theme || {};
            const isGeothermal = options.isGeothermal || false;

            ctx.save();

            // 1. Deep Chasm Void Gradient
            const chasmGrad = ctx.createLinearGradient(0, y, 0, y + height);
            chasmGrad.addColorStop(0, '#020306');
            if (isGeothermal) {
                // Magma/geothermal mantle core glow for Level 3
                chasmGrad.addColorStop(0.65, '#120408');
                chasmGrad.addColorStop(0.9, '#3d0a14');
                chasmGrad.addColorStop(1, '#ff3311');
            } else {
                chasmGrad.addColorStop(0.7, '#010204');
                chasmGrad.addColorStop(1, '#000000');
            }

            ctx.fillStyle = chasmGrad;
            ctx.fillRect(x, y, width, height);

            // 2. Jagged Broken Rock Edges on Left and Right borders
            ctx.fillStyle = '#11151f';
            // Left Cliff Face
            ctx.beginPath();
            ctx.moveTo(x, y);
            for (let cy = y; cy <= y + height; cy += 24) {
                const jagged = Math.sin(cy * 0.15) * 8 + Math.cos(cy * 0.05) * 4;
                ctx.lineTo(x + 12 + jagged, cy);
            }
            ctx.lineTo(x, y + height);
            ctx.closePath();
            ctx.fill();

            // Right Cliff Face
            ctx.beginPath();
            ctx.moveTo(x + width, y);
            for (let cy = y; cy <= y + height; cy += 24) {
                const jagged = Math.cos(cy * 0.14) * 8 + Math.sin(cy * 0.06) * 5;
                ctx.lineTo(x + width - 12 - jagged, cy);
            }
            ctx.lineTo(x + width, y + height);
            ctx.closePath();
            ctx.fill();

            // 3. Billowing Subterranean Fog/Haze from Chasm Depth
            const fogGrad = ctx.createRadialGradient(
                x + width / 2, y + height - 20, 10,
                x + width / 2, y + height / 2, width * 0.7
            );
            if (isGeothermal) {
                fogGrad.addColorStop(0, 'rgba(255, 60, 20, 0.35)');
                fogGrad.addColorStop(0.5, 'rgba(120, 20, 50, 0.15)');
                fogGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            } else {
                fogGrad.addColorStop(0, 'rgba(0, 240, 255, 0.12)');
                fogGrad.addColorStop(0.6, 'rgba(10, 25, 45, 0.1)');
                fogGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            }
            ctx.fillStyle = fogGrad;
            ctx.fillRect(x, y, width, height);

            // 4. Industrial Warning Barriers / Safety Railings on Chasm Ledges
            if (options.hasBarrier !== false) {
                this._drawChasmWarningLedge(ctx, x, y, options.leftBarrier !== false, true);
                this._drawChasmWarningLedge(ctx, x + width, y, true, false);
            }

            ctx.restore();
        }

        _drawChasmWarningLedge(ctx, px, py, hasRail, isLeft) {
            const time = this.animTime;
            const signX = isLeft ? px - 18 : px + 6;

            // Stanchion post
            ctx.fillStyle = '#343e4f';
            ctx.fillRect(signX + 4, py - 20, 4, 20);

            // Flashing Caution Beacon Light on edge post
            const pulse = 0.5 + 0.5 * Math.sin(time * 4 + px);
            const beaconColor = pulse > 0.6 ? '#ffb703' : '#4a3505';

            ctx.fillStyle = beaconColor;
            ctx.fillRect(signX + 3, py - 24, 6, 4);

            // Beacon aura
            if (pulse > 0.6) {
                ctx.save();
                ctx.fillStyle = 'rgba(255, 183, 3, 0.25)';
                ctx.beginPath();
                ctx.arc(signX + 6, py - 22, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Hazard striped caution barrier plate
            const plateX = isLeft ? px - 32 : px;
            const plateGrad = ctx.createLinearGradient(plateX, py - 14, plateX + 28, py - 14);
            plateGrad.addColorStop(0, '#f7b731');
            plateGrad.addColorStop(0.5, '#1e1a06');
            plateGrad.addColorStop(1, '#f7b731');
            ctx.fillStyle = plateGrad;
            ctx.fillRect(plateX, py - 14, 28, 6);
        }

        /* =========================================================================
           3. GLOWING BLUE COBALT DEPOSITS & MONOLITHS
           ========================================================================= */

        /**
         * Renders multi-faceted glowing cobalt crystal clusters with radiant auras
         */
        drawCobaltDeposit(ctx, x, y, size = 32, options = {}) {
            const time = this.animTime;
            const pulse = 0.6 + 0.4 * Math.sin(time * 3 + x * 0.1);
            const isMonolith = options.isMonolith || false;
            const crystalCount = isMonolith ? 7 : 4;

            ctx.save();

            // 1. Ambient Bioluminescent Aura Glow
            const auraRadius = (size * 1.5) * (0.85 + 0.15 * pulse);
            const glowGrad = ctx.createRadialGradient(
                x + size / 2, y + size / 2, 2,
                x + size / 2, y + size / 2, auraRadius
            );
            glowGrad.addColorStop(0, 'rgba(0, 240, 255, 0.55)');
            glowGrad.addColorStop(0.4, 'rgba(0, 150, 255, 0.25)');
            glowGrad.addColorStop(0.8, 'rgba(0, 80, 200, 0.08)');
            glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(x + size / 2, y + size / 2, auraRadius, 0, Math.PI * 2);
            ctx.fill();

            // 2. Host Rock Socket / Mineral Crust
            ctx.fillStyle = '#1c222e';
            ctx.beginPath();
            ctx.arc(x + size / 2, y + size / 2, size * 0.45, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#2d384c';
            ctx.lineWidth = 2;
            ctx.stroke();

            // 3. Faceted Radiant Crystals
            const cx = x + size / 2;
            const cy = y + size / 2;

            // Draw angled crystalline spires
            for (let i = 0; i < crystalCount; i++) {
                const angle = (i / crystalCount) * Math.PI * 2 + (isMonolith ? 0.3 : 0.6);
                const len = (size * 0.42) * (0.9 + 0.1 * Math.sin(time * 4 + i));
                const tipX = cx + Math.cos(angle) * len;
                const tipY = cy + Math.sin(angle) * len;
                const baseLeftX = cx + Math.cos(angle - 0.4) * (size * 0.18);
                const baseLeftY = cy + Math.sin(angle - 0.4) * (size * 0.18);
                const baseRightX = cx + Math.cos(angle + 0.4) * (size * 0.18);
                const baseRightY = cy + Math.sin(angle + 0.4) * (size * 0.18);

                // Crystal facet dark side
                ctx.fillStyle = '#0055aa';
                ctx.beginPath();
                ctx.moveTo(tipX, tipY);
                ctx.lineTo(baseLeftX, baseLeftY);
                ctx.lineTo(cx, cy);
                ctx.closePath();
                ctx.fill();

                // Crystal facet bright side
                ctx.fillStyle = '#00c3ff';
                ctx.beginPath();
                ctx.moveTo(tipX, tipY);
                ctx.lineTo(baseRightX, baseRightY);
                ctx.lineTo(cx, cy);
                ctx.closePath();
                ctx.fill();

                // Electric cyan crystal edge line
                ctx.strokeStyle = '#80f0ff';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(tipX, tipY);
                ctx.stroke();
            }

            // 4. White-Hot Energy Core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.12 * (0.8 + 0.2 * pulse), 0, Math.PI * 2);
            ctx.fill();

            // 5. Specular Star Glint
            if (pulse > 0.75) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(cx - 5, cy);
                ctx.lineTo(cx + 5, cy);
                ctx.moveTo(cx, cy - 5);
                ctx.lineTo(cx, cy + 5);
                ctx.stroke();
            }

            ctx.restore();
        }

        /* =========================================================================
           4. INDUSTRIAL PLATFORMS, SCAFFOLDING & GIRDERS
           ========================================================================= */

        /**
         * Renders heavy grated steel industrial platforms with girder supports,
         * rivets, caution hazard trim, and optional safety railings.
         */
        drawIndustrialPlatform(ctx, x, y, width, height = 16, options = {}) {
            const hasRail = options.hasRail !== false;
            const hasGirders = options.hasGirders !== false;
            const hazardTrim = options.hazardTrim !== false;
            const girderDepth = options.girderDepth || 48;

            ctx.save();

            // 1. Heavy Structural Girder Legs / Truss Underneath
            if (hasGirders) {
                ctx.strokeStyle = '#1a2332';
                ctx.lineWidth = 3;

                // Vertical posts
                const postStep = 64;
                for (let px = x + 16; px <= x + width - 16; px += postStep) {
                    ctx.beginPath();
                    ctx.moveTo(px, y + height);
                    ctx.lineTo(px, y + height + girderDepth);
                    ctx.stroke();

                    // Cross lattice diagonal trusses
                    if (px + postStep <= x + width) {
                        ctx.beginPath();
                        ctx.moveTo(px, y + height);
                        ctx.lineTo(px + postStep, y + height + girderDepth);
                        ctx.moveTo(px + postStep, y + height);
                        ctx.lineTo(px, y + height + girderDepth);
                        ctx.stroke();
                    }
                }
            }

            // 2. Main Platform Plate (Dark Galvanized Steel)
            const platGrad = ctx.createLinearGradient(x, y, x, y + height);
            platGrad.addColorStop(0, '#354358');
            platGrad.addColorStop(0.2, '#253041');
            platGrad.addColorStop(0.8, '#18202d');
            platGrad.addColorStop(1, '#0e141d');
            ctx.fillStyle = platGrad;
            ctx.fillRect(x, y, width, height);

            // 3. Grated Floor Texture (Perforated drainage slits)
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            for (let px = x + 4; px < x + width - 4; px += 8) {
                ctx.fillRect(px, y + 2, 4, 3);
            }

            // 4. Yellow/Black Industrial Hazard Caution Striping
            if (hazardTrim) {
                const stripeHeight = 4;
                const sy = y + height - stripeHeight;
                ctx.save();
                ctx.beginPath();
                ctx.rect(x, sy, width, stripeHeight);
                ctx.clip();

                for (let sx = x - 20; sx < x + width + 20; sx += 12) {
                    ctx.fillStyle = '#f7b731';
                    ctx.beginPath();
                    ctx.moveTo(sx, sy + stripeHeight);
                    ctx.lineTo(sx + 6, sy);
                    ctx.lineTo(sx + 12, sy);
                    ctx.lineTo(sx + 6, sy + stripeHeight);
                    ctx.closePath();
                    ctx.fill();

                    ctx.fillStyle = '#111111';
                    ctx.beginPath();
                    ctx.moveTo(sx + 6, sy + stripeHeight);
                    ctx.lineTo(sx + 12, sy);
                    ctx.lineTo(sx + 18, sy);
                    ctx.lineTo(sx + 12, sy + stripeHeight);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();
            }

            // 5. Metallic Rivet Studs along platform edge
            ctx.fillStyle = '#5b6f8a';
            for (let px = x + 8; px < x + width; px += 24) {
                ctx.beginPath();
                ctx.arc(px, y + 9, 1.5, 0, Math.PI * 2);
                ctx.fill();
            }

            // 6. Safety Handrails (Stanchions + Top Rail + Mid Rail)
            if (hasRail) {
                const railHeight = 18;
                ctx.strokeStyle = '#4a5b73';
                ctx.lineWidth = 1.5;

                // Top handrail bar
                ctx.beginPath();
                ctx.moveTo(x, y - railHeight);
                ctx.lineTo(x + width, y - railHeight);
                // Mid safety rail
                ctx.moveTo(x, y - railHeight * 0.5);
                ctx.lineTo(x + width, y - railHeight * 0.5);
                ctx.stroke();

                // Vertical posts
                ctx.lineWidth = 2;
                for (let px = x; px <= x + width; px += 32) {
                    ctx.beginPath();
                    ctx.moveTo(px, y);
                    ctx.lineTo(px, y - railHeight);
                    ctx.stroke();

                    // Tiny yellow reflector on top rail
                    ctx.fillStyle = '#ffb703';
                    ctx.fillRect(px - 1.5, y - railHeight - 2, 3, 2);
                }
            }

            ctx.restore();
        }

        /* =========================================================================
           5. ANIMATED CONVEYOR BELTS WITH ORE CHUNKS
           ========================================================================= */

        /**
         * Renders an automated industrial conveyor belt transporting mined cobalt chunks
         */
        drawConveyorBelt(ctx, x, y, width, height = 18, options = {}) {
            const time = this.animTime;
            const speed = options.speed || 48; // pixels per second
            const dir = options.dir || 1; // 1 = right, -1 = left
            const offset = (time * speed * dir) % 16;

            ctx.save();

            // 1. Under-Mount Brackets & Legs
            ctx.fillStyle = '#161c26';
            for (let bx = x + 8; bx < x + width; bx += 40) {
                ctx.fillRect(bx, y + height, 6, 12);
            }

            // 2. Main Conveyor Track Channel
            ctx.fillStyle = '#1e2634';
            ctx.fillRect(x, y, width, height);

            // 3. Moving Tread Track (Ribbed Rubber/Steel Links)
            ctx.save();
            ctx.beginPath();
            ctx.rect(x + 2, y + 2, width - 4, 6);
            ctx.clip();

            ctx.fillStyle = '#10141b';
            ctx.fillRect(x, y + 2, width, 6);

            ctx.strokeStyle = '#38465c';
            ctx.lineWidth = 1.5;
            for (let tx = x - 16; tx <= x + width + 16; tx += 10) {
                const curX = tx + offset;
                ctx.beginPath();
                ctx.moveTo(curX, y + 2);
                ctx.lineTo(curX + 2, y + 8);
                ctx.stroke();
            }
            ctx.restore();

            // 4. Rotating End & Intermediate Rollers / Cogs
            ctx.fillStyle = '#49586e';
            for (let rx = x + 6; rx <= x + width - 6; rx += 28) {
                ctx.beginPath();
                ctx.arc(rx, y + 12, 4, 0, Math.PI * 2);
                ctx.fill();

                // Spoke indicator showing rotation
                const rot = (time * 8 * dir) % (Math.PI * 2);
                ctx.strokeStyle = '#12161f';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(rx, y + 12);
                ctx.lineTo(rx + Math.cos(rot) * 3.5, y + 12 + Math.sin(rot) * 3.5);
                ctx.stroke();
            }

            // 5. Moving Ore Chunks Traveling on Belt
            const oreSpacing = 44;
            for (let ox = x + 10; ox < x + width - 10; ox += oreSpacing) {
                const chunkX = ox + ((time * speed * dir) % (width - 20));
                if (chunkX >= x + 4 && chunkX <= x + width - 12) {
                    const seed = Math.floor(ox);
                    const isCobalt = seed % 2 === 0;

                    if (isCobalt) {
                        // Glowing Cobalt Ore Lump
                        ctx.fillStyle = '#00f0ff';
                        ctx.beginPath();
                        ctx.arc(chunkX, y, 4, 0, Math.PI * 2);
                        ctx.fill();

                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(chunkX - 1, y - 2, 2, 2);
                    } else {
                        // Dull host rock slag
                        ctx.fillStyle = '#525f75';
                        ctx.beginPath();
                        ctx.arc(chunkX, y + 1, 3.5, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }

            // 6. Yellow/Black Hazard Side Skirt Guard
            ctx.fillStyle = '#f7b731';
            ctx.fillRect(x, y + height - 3, width, 3);

            ctx.restore();
        }

        /* =========================================================================
           6. INDUSTRIAL MACHINERY (DRILLS, ORE CRUSHERS, REACTORS, TURBINES)
           ========================================================================= */

        /**
         * Renders animated subterranean mining machinery
         */
        drawMachinery(ctx, x, y, type = 'drill', options = {}) {
            const time = this.animTime;
            ctx.save();

            switch(type) {
                case 'drill':
                    this._drawPistonDrill(ctx, x, y, time);
                    break;
                case 'crusher':
                    this._drawOreCrusher(ctx, x, y, time);
                    break;
                case 'reactor':
                    this._drawCobaltReactor(ctx, x, y, time);
                    break;
                case 'vent':
                case 'turbine':
                    this._drawVentilationTurbine(ctx, x, y, time);
                    break;
                default:
                    this._drawPistonDrill(ctx, x, y, time);
            }

            ctx.restore();
        }

        _drawPistonDrill(ctx, x, y, time) {
            // Heavy vertical drill base
            ctx.fillStyle = '#222b3a';
            ctx.fillRect(x, y, 40, 52);
            ctx.strokeStyle = '#394860';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, 38, 50);

            // Hydraulic gauge dial
            ctx.fillStyle = '#0f141d';
            ctx.beginPath();
            ctx.arc(x + 20, y + 16, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Needle twitch
            const needleAngle = -0.5 + Math.sin(time * 8) * 0.8;
            ctx.strokeStyle = '#ffb703';
            ctx.beginPath();
            ctx.moveTo(x + 20, y + 16);
            ctx.lineTo(x + 20 + Math.cos(needleAngle) * 6, y + 16 + Math.sin(needleAngle) * 6);
            ctx.stroke();

            // Reciprocating Drill Shaft / Piston
            const stroke = Math.sin(time * 12) * 8;
            ctx.fillStyle = '#7a8ba3';
            ctx.fillRect(x + 16, y + 52, 8, 20 + stroke);

            // Diamond/Tungsten drill head
            ctx.fillStyle = '#00f0ff';
            ctx.beginPath();
            ctx.moveTo(x + 14, y + 72 + stroke);
            ctx.lineTo(x + 26, y + 72 + stroke);
            ctx.lineTo(x + 20, y + 84 + stroke);
            ctx.closePath();
            ctx.fill();

            // Spark effects at drill point
            if (Math.abs(stroke) > 4) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x + 18 + (Math.random() - 0.5) * 6, y + 82 + stroke, 2, 2);
            }
        }

        _drawOreCrusher(ctx, x, y, time) {
            // Heavy Iron Hopper Funnel
            ctx.fillStyle = '#2b3648';
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 56, y);
            ctx.lineTo(x + 44, y + 28);
            ctx.lineTo(x + 12, y + 28);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#3f4f68';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Crusher Gear Housing
            ctx.fillStyle = '#19202c';
            ctx.fillRect(x + 10, y + 28, 36, 32);

            // Rotating Toothed Steel Cogs
            const rotA = time * 4;
            const rotB = -time * 4;
            this._drawGear(ctx, x + 20, y + 44, 10, rotA, '#5c6f8a');
            this._drawGear(ctx, x + 36, y + 44, 10, rotB, '#5c6f8a');

            // Discharge Chute at Bottom
            ctx.fillStyle = '#121720';
            ctx.fillRect(x + 18, y + 60, 20, 14);

            // Crushed cobalt sparks
            ctx.fillStyle = '#00f0ff';
            ctx.fillRect(x + 24 + Math.sin(time * 10) * 4, y + 68, 3, 3);
        }

        _drawGear(ctx, cx, cy, radius, angle, color) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);
            ctx.fillStyle = color;

            const teeth = 6;
            for (let i = 0; i < teeth; i++) {
                ctx.rotate((Math.PI * 2) / teeth);
                ctx.fillRect(-radius - 2, -2, (radius + 2) * 2, 4);
            }

            ctx.beginPath();
            ctx.arc(0, 0, radius - 2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0f141d';
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        _drawCobaltReactor(ctx, x, y, time) {
            // Main Cylindrical Containment Vessel
            ctx.fillStyle = '#1b2330';
            ctx.fillRect(x, y, 52, 64);
            ctx.strokeStyle = '#2f3d54';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, 52, 64);

            // Cooling radiator ribs
            ctx.fillStyle = '#2f3d54';
            for (let ry = y + 8; ry <= y + 54; ry += 8) {
                ctx.fillRect(x - 4, ry, 60, 2);
            }

            // Pulsing Electromagnetic Reactor Core
            const corePulse = 0.5 + 0.5 * Math.sin(time * 5);
            const coreGrad = ctx.createRadialGradient(x + 26, y + 32, 2, x + 26, y + 32, 18);
            coreGrad.addColorStop(0, '#ffffff');
            coreGrad.addColorStop(0.3, 'rgba(0, 240, 255, 0.9)');
            coreGrad.addColorStop(0.8, 'rgba(0, 100, 255, 0.4)');
            coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = coreGrad;
            ctx.beginPath();
            ctx.arc(x + 26, y + 32, 16 + corePulse * 3, 0, Math.PI * 2);
            ctx.fill();

            // Status LED bank
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = (Math.floor(time * 3) + i) % 2 === 0 ? '#39ff14' : '#00f0ff';
                ctx.fillRect(x + 12 + i * 10, y + 56, 4, 3);
            }
        }

        _drawVentilationTurbine(ctx, x, y, time) {
            const rot = time * 14;

            // Outer Circular Exhaust Cowling
            ctx.fillStyle = '#252f3f';
            ctx.beginPath();
            ctx.arc(x + 24, y + 24, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#3e4e68';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Fan Blades
            ctx.save();
            ctx.translate(x + 24, y + 24);
            ctx.rotate(rot);
            ctx.fillStyle = '#8295b0';
            for (let i = 0; i < 4; i++) {
                ctx.rotate(Math.PI / 2);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-4, -18);
                ctx.lineTo(4, -18);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();

            // Protective Wire Grille
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + 4, y + 24);
            ctx.lineTo(x + 44, y + 24);
            ctx.moveTo(x + 24, y + 4);
            ctx.lineTo(x + 24, y + 44);
            ctx.stroke();

            // Airflow drift particles
            ctx.fillStyle = 'rgba(200, 230, 255, 0.15)';
            ctx.beginPath();
            ctx.arc(x + 24 + Math.sin(time * 8) * 12, y + 48, 6, 0, Math.PI * 2);
            ctx.fill();
        }

        /* =========================================================================
           7. MINING STRUCTURES (BULKHEADS, ELEVATOR HEADFRAMES, CONDUITS, LAMPS)
           ========================================================================= */

        /**
         * Renders reinforced mining structures
         */
        drawMiningStructure(ctx, x, y, type = 'bulkhead', options = {}) {
            const time = this.animTime;
            ctx.save();

            switch(type) {
                case 'bulkhead':
                    this._drawBulkheadArch(ctx, x, y, options.width || 120, options.height || 100);
                    break;
                case 'headframe':
                    this._drawElevatorHeadframe(ctx, x, y, time);
                    break;
                case 'conduit':
                    this._drawCobaltPipeConduit(ctx, x, y, options.length || 160, options.vertical || false, time);
                    break;
                case 'lamp':
                    this._drawCagedWorkLamp(ctx, x, y, options.color || '#ffb703', time);
                    break;
                default:
                    this._drawBulkheadArch(ctx, x, y, 100, 90);
            }

            ctx.restore();
        }

        _drawBulkheadArch(ctx, x, y, width, height) {
            // Heavy timber & riveted steel support frame
            ctx.fillStyle = '#2b2118'; // Dark timber beam
            // Left Timber Post
            ctx.fillRect(x, y, 14, height);
            // Right Timber Post
            ctx.fillRect(x + width - 14, y, 14, height);
            // Top Cross Timber
            ctx.fillRect(x, y, width, 14);

            // Steel Reinforcement Corner Gusset Plates
            ctx.fillStyle = '#3a4759';
            // Top-left gusset
            ctx.beginPath();
            ctx.moveTo(x, y + 36);
            ctx.lineTo(x + 36, y);
            ctx.lineTo(x + 14, y);
            ctx.lineTo(x + 14, y + 14);
            ctx.lineTo(x, y + 14);
            ctx.closePath();
            ctx.fill();

            // Top-right gusset
            ctx.beginPath();
            ctx.moveTo(x + width, y + 36);
            ctx.lineTo(x + width - 36, y);
            ctx.lineTo(x + width - 14, y);
            ctx.lineTo(x + width - 14, y + 14);
            ctx.lineTo(x + width, y + 14);
            ctx.closePath();
            ctx.fill();

            // Bolted Rivets
            ctx.fillStyle = '#647894';
            ctx.fillRect(x + 4, y + 18, 3, 3);
            ctx.fillRect(x + 18, y + 4, 3, 3);
            ctx.fillRect(x + width - 7, y + 18, 3, 3);
            ctx.fillRect(x + width - 21, y + 4, 3, 3);
        }

        _drawElevatorHeadframe(ctx, x, y, time) {
            // Spoked hoist sheave wheel on top of tower
            const rot = time * 3;
            ctx.fillStyle = '#232d3d';
            ctx.fillRect(x + 4, y + 24, 40, 60);

            // Heavy pulley wheel
            ctx.save();
            ctx.translate(x + 24, y + 16);
            ctx.rotate(rot);
            ctx.strokeStyle = '#4e627d';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.stroke();

            // 4 spokes
            ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) {
                ctx.rotate(Math.PI / 2);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(14, 0);
                ctx.stroke();
            }
            ctx.restore();

            // Steel Hoist Cables
            ctx.strokeStyle = '#8a9bb3';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x + 10, y + 16);
            ctx.lineTo(x + 10, y + 84);
            ctx.moveTo(x + 38, y + 16);
            ctx.lineTo(x + 38, y + 84);
            ctx.stroke();

            // Beacon Strobe on Peak
            const pulse = 0.5 + 0.5 * Math.sin(time * 6);
            ctx.fillStyle = pulse > 0.5 ? '#39ff14' : '#0f3807';
            ctx.fillRect(x + 21, y - 2, 6, 6);
        }

        _drawCobaltPipeConduit(ctx, x, y, length, vertical = false, time) {
            const pipeThick = 10;
            const flowOffset = (time * 60) % 20;

            ctx.save();
            if (vertical) {
                // Pipe Outer Metal Casing
                ctx.fillStyle = '#263243';
                ctx.fillRect(x, y, pipeThick, length);

                // Pipe Glass Core with Flowing Cobalt Liquid
                ctx.fillStyle = 'rgba(0, 240, 255, 0.45)';
                ctx.fillRect(x + 2, y, pipeThick - 4, length);

                // Pulsing fluid bubble
                ctx.fillStyle = '#ffffff';
                for (let py = y + flowOffset; py < y + length; py += 24) {
                    ctx.fillRect(x + 3, py, 4, 6);
                }

                // Mounting brackets
                ctx.fillStyle = '#45566f';
                for (let py = y + 16; py < y + length; py += 48) {
                    ctx.fillRect(x - 2, py, pipeThick + 4, 4);
                }
            } else {
                ctx.fillStyle = '#263243';
                ctx.fillRect(x, y, length, pipeThick);

                ctx.fillStyle = 'rgba(0, 240, 255, 0.45)';
                ctx.fillRect(x, y + 2, length, pipeThick - 4);

                ctx.fillStyle = '#ffffff';
                for (let px = x + flowOffset; px < x + length; px += 24) {
                    ctx.fillRect(px, y + 3, 6, 4);
                }

                ctx.fillStyle = '#45566f';
                for (let px = x + 16; px < x + length; px += 48) {
                    ctx.fillRect(px, y - 2, 4, pipeThick + 4);
                }
            }
            ctx.restore();
        }

        _drawCagedWorkLamp(ctx, x, y, color = '#ffb703', time) {
            // Cord hanging down
            ctx.strokeStyle = '#222';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x, y - 16);
            ctx.lineTo(x, y);
            ctx.stroke();

            // Lamp Cage Housing
            ctx.fillStyle = '#394657';
            ctx.fillRect(x - 5, y, 10, 4);

            // Glowing Bulb
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y + 8, 4, 0, Math.PI * 2);
            ctx.fill();

            // Metal Protective Wire Cage
            ctx.strokeStyle = '#1a222c';
            ctx.lineWidth = 1;
            ctx.strokeRect(x - 6, y + 4, 12, 9);

            // Warm Ambient Glow Aura
            const glowPulse = 0.85 + 0.15 * Math.sin(time * 3 + x);
            const lampGlow = ctx.createRadialGradient(x, y + 8, 2, x, y + 8, 36 * glowPulse);
            lampGlow.addColorStop(0, color === '#ffb703' ? 'rgba(255, 183, 3, 0.35)' : 'rgba(0, 240, 255, 0.35)');
            lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = lampGlow;
            ctx.beginPath();
            ctx.arc(x, y + 8, 36 * glowPulse, 0, Math.PI * 2);
            ctx.fill();
        }

        /* =========================================================================
           8. ATMOSPHERIC PARTICLES & DUST MOTES
           ========================================================================= */

        /**
         * Renders floating dust motes and bioluminescent blue particles across the view
         */
        drawAtmosphericParticles(ctx, camera, viewWidth, viewHeight) {
            ctx.save();
            for (let i = 0; i < this.dustMotes.length; i++) {
                const m = this.dustMotes[i];
                const screenX = m.x - camera.x * 0.4;
                const screenY = m.y - camera.y * 0.4;

                if (screenX >= -10 && screenX <= viewWidth + 10 && screenY >= -10 && screenY <= viewHeight + 10) {
                    const shimmer = 0.5 + 0.5 * Math.sin(m.phase);
                    ctx.fillStyle = m.isCobalt
                        ? `rgba(0, 240, 255, ${m.alpha * shimmer})`
                        : `rgba(200, 220, 240, ${m.alpha * 0.4 * shimmer})`;

                    ctx.fillRect(screenX, screenY, m.size, m.size);
                }
            }
            ctx.restore();
        }
    }

    window.CobaltTheodolite.EnvironmentRenderer = EnvironmentRenderer;
})(window);
