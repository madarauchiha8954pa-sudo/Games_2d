/* Cobalt Theodolite - Level Data
 * Complete structural layout and industrial environment definitions for all three shafts:
 *  - Level 1: "The First Connection" (-150m)
 *  - Level 2: "The Magnetic Crisis" (-680m)
 *  - Level 3: "The Supply Network" (-1,450m)
 * Defines chasms, platforms, animated conveyors, heavy machinery,
 * structural bulkheads, conduit pipelines, and glowing cobalt veins.
 */
(function(window) {
    'use strict';

    window.CobaltTheodolite = window.CobaltTheodolite || {};

    // Tile Legend
    // 0 = Air / Open Cavern Space
    // 1 = Solid Mine Wall / Rock Strata
    // 2 = Raw Cobalt Ore Vein
    // 3 = Hazardous Spire / Crystal Fault
    // 4 = Shaft Elevator / Level Exit
    // 5 = Industrial Machinery / Platform Marker

    /* =========================================================================
       LEVEL 1: THE FIRST CONNECTION (-150m)
       ========================================================================= */
    const LEVEL_1 = {
        id: 1,
        name: "The First Connection",
        depth: "150m Below Surface",
        description: "Align two survey stations across the chasm and deliver three cobalt chunks to the output chute.",
        prerequisite: null,
        magneticTremors: false,
        tutorial: true,
        tileSize: 32,
        cols: 30,
        rows: 17,
        theme: {
            ambientColor: '#0c121e',
            lightTint: '#00f0ff',
            rockColor: '#2b3240',
            rockDark: '#1a1f29',
            dirtColor: '#121620',
            glowColor: 'rgba(0, 240, 255, 0.3)'
        },
        playerSpawn: { x: 96, y: 448 },
        exitPoint: { x: 832, y: 128 },
        stats: {
            requiredCobalt: 5,
            totalCobaltNodes: 5,
            requiredOre: 3,
            hazardCount: 2
        },
        theodolites: [
            { id: 'station-a', label: 'STATION A', x: 384, y: 360, radius: 24 },
            { id: 'station-b', label: 'STATION B', x: 672, y: 360, radius: 24 }
        ],
        oreSource: { x: 320, y: 360, stationId: 'station-a', capacity: 3 },
        outputChute: {
            id: 'output-main',
            label: 'OUTPUT CHUTE',
            x: 832,
            y: 280,
            stationId: 'station-b'
        },

        // Atmospheric Chasms / Abyssal Pits
        chasms: [
            { x: 416, y: 416, width: 224, height: 128, isGeothermal: false, hasBarrier: true }
        ],

        // Heavy Industrial Platforms & Walkways
        platforms: [
            { x: 384, y: 384, width: 288, height: 16, hasRail: true, hasGirders: true, hazardTrim: true },
            { x: 128, y: 256, width: 160, height: 14, hasRail: true, hasGirders: true, hazardTrim: false },
            { x: 608, y: 192, width: 224, height: 14, hasRail: true, hasGirders: false, hazardTrim: true }
        ],

        // Animated Industrial Conveyor Belts
        conveyors: [
            { x: 160, y: 352, width: 176, height: 16, speed: 36, dir: 1 }
        ],

        // Mining Machinery
        machinery: [
            { x: 352, y: 204, type: 'drill' },
            { x: 336, y: 324, type: 'crusher' },
            { x: 736, y: 96, type: 'vent' }
        ],

        // Reinforced Mining Structures
        structures: [
            { x: 64, y: 352, width: 110, height: 96, type: 'bulkhead' },
            { x: 576, y: 256, width: 120, height: 96, type: 'bulkhead' },
            { x: 816, y: 48, type: 'headframe' },
            { x: 128, y: 140, length: 280, vertical: false, type: 'conduit' },
            { x: 160, y: 240, color: '#ffb703', type: 'lamp' },
            { x: 380, y: 180, color: '#ffb703', type: 'lamp' },
            { x: 540, y: 360, color: '#00f0ff', type: 'lamp' },
            { x: 720, y: 170, color: '#ffb703', type: 'lamp' }
        ],

        // Rich Cobalt Veins
        cobaltNodes: [
            { id: 'c1_1', x: 224, y: 384, size: 32, value: 100, purity: '92%' },
            { id: 'c1_2', x: 416, y: 256, size: 36, value: 120, purity: '88%' },
            { id: 'c1_3', x: 576, y: 384, size: 32, value: 150, purity: '95%' },
            { id: 'c1_4', x: 704, y: 192, size: 34, value: 110, purity: '85%' },
            { id: 'c1_5', x: 320, y: 128, size: 40, value: 200, purity: '98%', isMonolith: true }
        ],

        hazards: [
            { id: 'h1_1', x: 480, y: 480, type: 'crystal_spike' },
            { id: 'h1_2', x: 672, y: 480, type: 'crystal_spike' }
        ],

        // 30x17 Tile Grid Matrix
        map: [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,4,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,1,1,1,1,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,1,1,1,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ]
    };

    /* =========================================================================
       LEVEL 2: THE MAGNETIC CRISIS (-680m)
       ========================================================================= */
    const LEVEL_2 = {
        id: 2,
        name: "The Magnetic Crisis",
        depth: "680m Below Surface",
        description: "Link the deep-shaft relays and split a limited cobalt shipment between two extraction chutes.",
        prerequisite: 1,
        magneticTremors: true,
        magneticTremorSettings: {
            interval: 16,
            warningDuration: 3,
            activeDuration: 1.5,
            oreDisplacement: 8
        },
        tileSize: 32,
        cols: 34,
        rows: 18,
        theme: {
            ambientColor: '#070f1e',
            lightTint: '#00b4d8',
            rockColor: '#1d2738',
            rockDark: '#0e141f',
            dirtColor: '#0a0e17',
            glowColor: 'rgba(0, 180, 216, 0.45)'
        },
        playerSpawn: { x: 96, y: 480 },
        exitPoint: { x: 992, y: 96 },
        stats: {
            requiredCobalt: 8,
            totalCobaltNodes: 8,
            requiredOre: 6,
            hazardCount: 5
        },
        theodolites: [
            { id: 'west-gate', label: 'WEST GATE', x: 256, y: 400, radius: 24 },
            { id: 'mid-west', label: 'MID-WEST RELAY', x: 512, y: 400, radius: 24 },
            { id: 'mid-east', label: 'MID-EAST RELAY', x: 576, y: 400, radius: 24 },
            { id: 'east-gate', label: 'EAST GATE', x: 864, y: 400, radius: 24 },
            { id: 'upper-west', label: 'UPPER WEST', x: 384, y: 208, radius: 24 },
            { id: 'upper-east', label: 'UPPER EAST', x: 640, y: 208, radius: 24 }
        ],
        oreSource: { x: 160, y: 352, stationId: 'west-gate', capacity: 6 },
        outputChutes: [
            { id: 'west-output', label: 'WEST CHUTE', x: 144, y: 280, stationId: 'west-gate', quota: 3, color: '#ffd166' },
            { id: 'east-output', label: 'EAST CHUTE', x: 960, y: 280, stationId: 'east-gate', quota: 3, color: '#00f0ff' }
        ],

        // Twin chasms splitting cavern floor
        chasms: [
            { x: 288, y: 448, width: 192, height: 128, isGeothermal: false, hasBarrier: true },
            { x: 608, y: 448, width: 224, height: 128, isGeothermal: false, hasBarrier: true }
        ],

        // High-altitude industrial catwalks
        platforms: [
            { x: 256, y: 416, width: 256, height: 16, hasRail: true, hasGirders: true, hazardTrim: true },
            { x: 576, y: 416, width: 288, height: 16, hasRail: true, hasGirders: true, hazardTrim: true },
            { x: 384, y: 224, width: 256, height: 16, hasRail: true, hasGirders: true, hazardTrim: false },
            { x: 704, y: 160, width: 176, height: 14, hasRail: true, hasGirders: false, hazardTrim: true }
        ],

        // Dual automated conveyors
        conveyors: [
            { x: 96, y: 384, width: 160, height: 16, speed: 48, dir: 1 },
            { x: 512, y: 320, width: 224, height: 16, speed: 48, dir: -1 }
        ],

        // Electromagnetic Stabilization Machinery
        machinery: [
            { x: 448, y: 160, type: 'reactor' },
            { x: 208, y: 332, type: 'drill' },
            { x: 768, y: 332, type: 'drill' },
            { x: 864, y: 96, type: 'turbine' }
        ],

        // Mining Structures & Conduits
        structures: [
            { x: 64, y: 384, width: 120, height: 96, type: 'bulkhead' },
            { x: 480, y: 224, width: 130, height: 96, type: 'bulkhead' },
            { x: 976, y: 32, type: 'headframe' },
            { x: 160, y: 96, length: 320, vertical: false, type: 'conduit' },
            { x: 464, y: 96, length: 140, vertical: true, type: 'conduit' },
            { x: 224, y: 390, color: '#00f0ff', type: 'lamp' },
            { x: 448, y: 200, color: '#00f0ff', type: 'lamp' },
            { x: 672, y: 390, color: '#ffb703', type: 'lamp' },
            { x: 832, y: 140, color: '#00f0ff', type: 'lamp' }
        ],

        cobaltNodes: [
            { id: 'c2_1', x: 192, y: 416, size: 32, value: 160, purity: '96%' },
            { id: 'c2_2', x: 352, y: 352, size: 34, value: 180, purity: '97%' },
            { id: 'c2_3', x: 512, y: 480, size: 36, value: 210, purity: '98%' },
            { id: 'c2_4', x: 448, y: 224, size: 40, value: 190, purity: '95%', isMonolith: true },
            { id: 'c2_5', x: 672, y: 320, size: 36, value: 220, purity: '99%' },
            { id: 'c2_6', x: 832, y: 416, size: 34, value: 200, purity: '94%' },
            { id: 'c2_7', x: 736, y: 160, size: 38, value: 240, purity: '99%' },
            { id: 'c2_8', x: 928, y: 224, size: 44, value: 260, purity: '100%', isMonolith: true }
        ],

        hazards: [
            { id: 'h2_1', x: 384, y: 512, type: 'crystal_spike' },
            { id: 'h2_2', x: 576, y: 512, type: 'crystal_spike' },
            { id: 'h2_3', x: 704, y: 512, type: 'crystal_spike' },
            { id: 'h2_4', x: 544, y: 256, type: 'volatile_node' },
            { id: 'h2_5', x: 768, y: 352, type: 'volatile_node' }
        ],

        // Keep the west ore-feed corridor clear from the source to its relay.
        map: [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ]
    };

    /* =========================================================================
       LEVEL 3: THE SUPPLY NETWORK (-1,450m)
       ========================================================================= */
    const LEVEL_3 = {
        id: 3,
        name: "The Supply Network",
        depth: "1,450m Below Surface",
        description: "Route a limited cobalt shipment through the deep processing network and fill all three extraction chutes.",
        prerequisite: 2,
        magneticTremors: true,
        magneticTremorSettings: {
            interval: 13,
            warningDuration: 3,
            activeDuration: 1.75,
            oreDisplacement: 8
        },
        tileSize: 32,
        cols: 38,
        rows: 19,
        theme: {
            ambientColor: '#140614',
            lightTint: '#9d4edd',
            rockColor: '#281a2e',
            rockDark: '#160d1a',
            dirtColor: '#100814',
            glowColor: 'rgba(247, 37, 133, 0.5)'
        },
        playerSpawn: { x: 96, y: 512 },
        exitPoint: { x: 1120, y: 96 },
        stats: {
            requiredCobalt: 12,
            totalCobaltNodes: 12,
            requiredOre: 9,
            hazardCount: 8
        },
        theodolites: [
            { id: 'west-mid', label: 'WEST FEED RELAY', x: 512, y: 416, radius: 24 },
            { id: 'core-west', label: 'CORE WEST', x: 800, y: 416, radius: 24 },
            { id: 'east-mid', label: 'EAST FEED RELAY', x: 1120, y: 416, radius: 24 },
            { id: 'core-high', label: 'CORE RELAY', x: 640, y: 272, radius: 24 },
            { id: 'upper-west', label: 'UPPER WEST', x: 416, y: 272, radius: 24 },
            { id: 'upper-east', label: 'UPPER EAST', x: 832, y: 208, radius: 24 },
            { id: 'east-high', label: 'EAST HIGH', x: 960, y: 208, radius: 24 }
        ],
        oreSource: {
            x: 224,
            y: 416,
            stationId: 'west-mid',
            conveyorId: 'feed-west',
            capacity: 9
        },
        outputChutes: [
            { id: 'west-output', label: 'WEST CHUTE', x: 128, y: 256, stationId: 'upper-west', quota: 3, color: '#ffd166' },
            { id: 'core-output', label: 'CORE CHUTE', x: 640, y: 160, stationId: 'core-high', quota: 3, color: '#9d4edd' },
            { id: 'east-output', label: 'EAST CHUTE', x: 1120, y: 320, stationId: 'east-mid', quota: 3, color: '#00f0ff' }
        ],

        // Gigantic Geothermal Abyss chasms with red magma haze
        chasms: [
            { x: 320, y: 480, width: 448, height: 128, isGeothermal: true, hasBarrier: true },
            { x: 864, y: 480, width: 224, height: 128, isGeothermal: true, hasBarrier: true }
        ],

        // Heavy Reinforced Industrial Skyways & Trestles
        platforms: [
            { x: 288, y: 448, width: 512, height: 18, hasRail: true, hasGirders: true, hazardTrim: true },
            { x: 832, y: 448, width: 288, height: 18, hasRail: true, hasGirders: true, hazardTrim: true },
            { x: 416, y: 288, width: 288, height: 16, hasRail: true, hasGirders: true, hazardTrim: false },
            { x: 736, y: 224, width: 288, height: 16, hasRail: true, hasGirders: true, hazardTrim: true }
        ],

        // Heavy-duty automated conveyor lines
        conveyors: [
            { id: 'feed-west', x: 224, y: 416, width: 288, height: 18, speed: 128, dir: 1 },
            { id: 'process-core', x: 608, y: 352, width: 256, height: 18, speed: 56, dir: 1 }
        ],

        // Heavy Processing Machinery
        machinery: [
            { x: 528, y: 388, type: 'crusher' },
            { x: 880, y: 324, type: 'crusher' },
            { x: 672, y: 160, type: 'reactor' },
            { x: 160, y: 428, type: 'drill' },
            { x: 384, y: 64, type: 'turbine' },
            { x: 800, y: 64, type: 'turbine' }
        ],

        // Massive Deep-Core Structures
        structures: [
            { x: 64, y: 416, width: 140, height: 110, type: 'bulkhead' },
            { x: 576, y: 338, width: 140, height: 110, type: 'bulkhead' },
            { x: 1104, y: 32, type: 'headframe' },
            { x: 192, y: 64, length: 580, vertical: false, type: 'conduit' },
            { x: 744, y: 64, length: 180, vertical: true, type: 'conduit' },
            { x: 224, y: 400, color: '#ff2a6d', type: 'lamp' },
            { x: 480, y: 260, color: '#00f0ff', type: 'lamp' },
            { x: 736, y: 140, color: '#ff2a6d', type: 'lamp' },
            { x: 960, y: 320, color: '#ffb703', type: 'lamp' },
            { x: 1080, y: 80, color: '#00f0ff', type: 'lamp' }
        ],

        cobaltNodes: [
            { id: 'c3_1', x: 224, y: 480, size: 36, value: 250, purity: '99%' },
            { id: 'c3_2', x: 384, y: 384, size: 38, value: 280, purity: '99%' },
            { id: 'c3_3', x: 288, y: 224, size: 44, value: 300, purity: '100%', isMonolith: true },
            { id: 'c3_4', x: 512, y: 448, size: 38, value: 310, purity: '98%' },
            { id: 'c3_5', x: 640, y: 320, size: 42, value: 320, purity: '100%', isMonolith: true },
            { id: 'c3_6', x: 576, y: 160, size: 46, value: 350, purity: '100%', isMonolith: true },
            { id: 'c3_7', x: 800, y: 416, size: 38, value: 340, purity: '99%' },
            { id: 'c3_8', x: 736, y: 224, size: 48, value: 360, purity: '100%', isMonolith: true },
            { id: 'c3_9', x: 960, y: 352, size: 42, value: 380, purity: '100%' },
            { id: 'c3_10', x: 896, y: 160, size: 50, value: 400, purity: '100%', isMonolith: true },
            { id: 'c3_11', x: 1056, y: 256, size: 44, value: 420, purity: '100%' },
            { id: 'c3_12', x: 1120, y: 448, size: 52, value: 450, purity: '100%', isMonolith: true }
        ],

        hazards: [
            { id: 'h3_1', x: 320, y: 544, type: 'magma_vent' },
            { id: 'h3_2', x: 480, y: 544, type: 'magma_vent' },
            { id: 'h3_3', x: 704, y: 544, type: 'magma_vent' },
            { id: 'h3_4', x: 864, y: 544, type: 'magma_vent' },
            { id: 'h3_5', x: 1024, y: 544, type: 'magma_vent' },
            { id: 'h3_6', x: 448, y: 288, type: 'crystal_spike' },
            { id: 'h3_7', x: 672, y: 256, type: 'crystal_spike' },
            { id: 'h3_8', x: 896, y: 288, type: 'crystal_spike' }
        ],

        // Keep ore conveyor and chute approach corridors free of solid tiles.
        map: [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,1,1,1,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ]
    };

    window.CobaltTheodolite.Levels = {
        1: LEVEL_1,
        2: LEVEL_2,
        3: LEVEL_3
    };
})(window);
