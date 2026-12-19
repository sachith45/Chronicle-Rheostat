(function () {
  "use strict";

  const level = (id, name, extra) => ({
    id,
    name,
    worldWidth: 2560,
    worldHeight: 720,
    spawn: extra.spawn,
    exit: extra.exit,
    timeLimit: extra.timeLimit,
    mechanisms: extra.mechanisms || [],
    platforms: extra.platforms,
    hazards: extra.hazards || [],
    hints: extra.hints || [],
    movingBlocks: extra.movingBlocks || []
  });

  const ledges = [
    { x: 0, y: 620, width: 700, height: 100, type: "solid" },
    { x: 820, y: 620, width: 680, height: 100, type: "solid" },
    { x: 1620, y: 620, width: 940, height: 100, type: "solid" },
    { x: 520, y: 500, width: 220, height: 24, type: "solid" },
    { x: 820, y: 410, width: 64, height: 210, type: "solid" },
    { x: 1060, y: 525, width: 230, height: 18, type: "one-way" },
    { x: 1380, y: 470, width: 220, height: 24, type: "solid" },
    { x: 1680, y: 380, width: 64, height: 240, type: "solid" },
    { x: 1840, y: 500, width: 230, height: 18, type: "one-way" },
    { x: 2150, y: 420, width: 240, height: 24, type: "solid" }
  ];

  const levelOnePlatforms = [
    { x: 0, y: 620, width: 900, height: 100, type: "solid" },
    { x: 1050, y: 620, width: 1510, height: 100, type: "solid" },
    { x: 1350, y: 520, width: 180, height: 24, type: "solid" },
    { x: 2060, y: 500, width: 220, height: 24, type: "solid" }
  ];

  // Balance pass: moving speed and pressure rise gradually from the tutorial
  // lane (220 px/s) to divided lanes (180 px/s), controlled contraption timing,
  // fading margins (170 px/s with 105s), and the final sequence (140 px/s).
  const Levels = [
    level(1, "The Forgotten Manuscript", {
      spawn: { x: 120, y: 524 },
      exit: { x: 2480, y: 536, width: 70, height: 84 },
      timeLimit: null,
      platforms: levelOnePlatforms,
      mechanisms: [
        { type: "rheostat", id: "r1", x: 780, y: 570, value: 35 },
        { type: "conveyor", id: "c1", x: 1050, y: 590, width: 520, height: 30, direction: 1, maxSpeed: 220, rheostatId: "r1" }
      ],
      hazards: [
        { x: 1800, y: 588, width: 110, height: 32 },
        { x: 2320, y: 588, width: 90, height: 32 }
      ],
      hints: [
        { x: 220, y: 410, text: "Move with A/D or the arrow keys." },
        { x: 650, y: 410, text: "Jump with W, Up, or Space." },
        { x: 780, y: 450, text: "Near the seal: E to select. Q/R adjust it." },
        { x: 1120, y: 410, text: "Slow the belt before crossing. Low resistance is fast." }
      ]
    }),
    level(2, "The Divided Parchment", {
      spawn: { x: 120, y: 524 },
      exit: { x: 2480, y: 536, width: 70, height: 84 },
      timeLimit: 75,
      platforms: [
        { x: 0, y: 620, width: 2560, height: 100, type: "solid" },
        { x: 1180, y: 500, width: 180, height: 24, type: "solid" }
      ],
      mechanisms: [
        { type: "rheostat", id: "r1", x: 420, y: 570, value: 35 },
        { type: "rheostat", id: "r2", x: 1600, y: 570, value: 65 },
        { type: "conveyor", id: "c1", x: 250, y: 590, width: 650, height: 30, direction: 1, maxSpeed: 180, rheostatId: "r1" },
        { type: "conveyor", id: "c2", x: 1450, y: 590, width: 650, height: 30, direction: 1, maxSpeed: 180, rheostatId: "r2" },
        { type: "gear", id: "g1", x: 980, y: 280, radius: 55, teeth: 24, rheostatId: "r1", neighbors: ["g2"] },
        { type: "gear", id: "g2", x: 1120, y: 280, radius: 42, teeth: 18, neighbors: ["g1"] },
        { type: "ring", id: "ring1", x: 1050, y: 420, radius: 90, gearId: "g1", gapSize: 1.05 },
        { type: "ring", id: "ring2", x: 1050, y: 420, radius: 62, gearId: "g2", gapSize: 1.05 }
      ],
      resistanceChecks: [
        { rheostatId: "r1", min: 30, max: 45 },
        { rheostatId: "r2", min: 55, max: 70 }
      ],
      movingPlatforms: [
        { id: "mp1", x: 1280, y: 540, width: 180, height: 24, axis: "horizontal", range: 120, speed: 0.8 },
        { id: "mp2", x: 1900, y: 560, width: 140, height: 24, axis: "vertical", range: 90, speed: 0.65 }
      ],
      hazards: [
        { x: 2250, y: 588, width: 90, height: 32 }
      ],
      movingBlocks: [
        { x: 1040, y: 560, width: 70, height: 60, baseX: 1040, range: 160, speed: 1.8, phase: 0 },
        { x: 2180, y: 560, width: 70, height: 60, baseX: 2180, range: 120, speed: 1.5, phase: 1.2 }
      ]
    }),
    level(3, "The Gilded Contraption", {
      spawn: { x: 100, y: 524 },
      exit: { x: 2480, y: 536, width: 70, height: 84 },
      timeLimit: 150,
      platforms: [
        { x: 0, y: 620, width: 720, height: 100, type: "solid" },
        { x: 850, y: 620, width: 520, height: 100, type: "solid" },
        { x: 1500, y: 620, width: 1060, height: 100, type: "solid" },
        { x: 720, y: 540, width: 130, height: 24, type: "solid" },
        { x: 1370, y: 540, width: 130, height: 24, type: "solid" }
      ],
      mechanisms: [
        { type: "rheostat", id: "r1", x: 480, y: 570, value: 40 },
        { type: "rheostat", id: "r2", x: 1180, y: 570, value: 55 },
        { type: "rheostat", id: "r3", x: 1810, y: 570, value: 70 },
        { type: "gear", id: "g1", x: 760, y: 300, radius: 52, teeth: 24, rheostatId: "r1", neighbors: ["g2"] },
        { type: "gear", id: "g2", x: 880, y: 300, radius: 38, teeth: 18, neighbors: ["g1", "g3"] },
        { type: "gear", id: "g3", x: 980, y: 300, radius: 44, teeth: 20, rheostatId: "r2", neighbors: ["g2", "g4"] },
        { type: "gear", id: "g4", x: 1110, y: 300, radius: 34, teeth: 16, neighbors: ["g3", "g5"] },
        { type: "gear", id: "g5", x: 1210, y: 300, radius: 48, teeth: 22, rheostatId: "r3", neighbors: ["g4"] },
        { type: "ring", id: "ring1", x: 760, y: 430, radius: 78, gearId: "g1", gapSize: 0.9 },
        { type: "ring", id: "ring2", x: 980, y: 430, radius: 78, gearId: "g3", gapSize: 0.9 },
        { type: "ring", id: "ring3", x: 1210, y: 430, radius: 78, gearId: "g5", gapSize: 0.9 }
      ],
      movingPlatforms: [
        { id: "mp-h1", x: 760, y: 540, width: 130, height: 24, axis: "horizontal", range: 55, speed: 1.1 },
        { id: "mp-v1", x: 1370, y: 540, width: 130, height: 24, axis: "vertical", range: 85, speed: 0.9 },
        { id: "mp-h2", x: 1580, y: 500, width: 160, height: 24, axis: "horizontal", range: 100, speed: 1.25 }
      ],
      resistanceChecks: [
        { rheostatId: "r1", min: 35, max: 45 },
        { rheostatId: "r2", min: 50, max: 60 },
        { rheostatId: "r3", min: 65, max: 75 }
      ],
      checkpoints: [{ x: 1435, y: 524, width: 32, height: 96 }],
      finalPath: { x: 2280, y: 470, width: 40, height: 150 },
      hints: [
        { x: 260, y: 420, text: "Three seals govern the connected contraption." },
        { x: 820, y: 220, text: "Momentum crosses every gear. Match the three close ranges." },
        { x: 1500, y: 410, text: "The final gate opens only at the golden combination." }
      ]
    }),
    level(4, "The Fading Margins", {
      spawn: { x: 100, y: 524 },
      exit: { x: 2480, y: 536, width: 70, height: 84 },
      timeLimit: 105,
      platforms: [
        { x: 0, y: 620, width: 520, height: 100, type: "solid" },
        { x: 720, y: 620, width: 450, height: 100, type: "solid" },
        { x: 1380, y: 620, width: 1180, height: 100, type: "solid" }
      ],
      mechanisms: [
        { type: "rheostat", id: "r1", x: 350, y: 570, value: 35 },
        { type: "rheostat", id: "r2", x: 1050, y: 570, value: 50 },
        { type: "rheostat", id: "r3", x: 1680, y: 570, value: 65 },
        { type: "conveyor", id: "c1", x: 520, y: 590, width: 200, height: 30, direction: 1, maxSpeed: 170, rheostatId: "r1" },
        { type: "conveyor", id: "c2", x: 1170, y: 590, width: 210, height: 30, direction: -1, maxSpeed: 170, rheostatId: "r2" },
        { type: "conveyor", id: "c3", x: 1320, y: 590, width: 60, height: 30, direction: 1, maxSpeed: 170, rheostatId: "r3" },
        { type: "gear", id: "g1", x: 730, y: 300, radius: 46, teeth: 20, rheostatId: "r1", neighbors: ["g2"] },
        { type: "gear", id: "g2", x: 850, y: 300, radius: 36, teeth: 16, rheostatId: "r2", neighbors: ["g1", "g3"] },
        { type: "gear", id: "g3", x: 960, y: 300, radius: 50, teeth: 22, rheostatId: "r3", neighbors: ["g2"] }
      ],
      inkPlatforms: [
        { id: "ink1", x: 520, y: 555, width: 200, height: 24, fadeTime: 7, reappearTime: 5 },
        { id: "ink2", x: 1170, y: 555, width: 210, height: 24, fadeTime: 6, reappearTime: 4 },
        { id: "ink3", x: 1320, y: 555, width: 60, height: 24, fadeTime: 5, reappearTime: 3 }
      ],
      pendulums: [
        { x: 900, y: 330, length: 190, radius: 24, speed: 1.25, phase: 0 },
        { x: 1800, y: 300, length: 220, radius: 28, speed: 1.05, phase: 1.4 }
      ],
      resistanceChecks: [
        { rheostatId: "r1", min: 30, max: 40 },
        { rheostatId: "r2", min: 45, max: 55 },
        { rheostatId: "r3", min: 60, max: 70 }
      ]
    }),
    level(5, "Final Illuminations", { spawn: { x: 80, y: 524 }, exit: { x: 2480, y: 536, width: 70, height: 84 }, timeLimit: 130, platforms: ledges, mechanisms: [{ type: "ink", remaining: null }, { type: "rheostat", id: "r5", x: 2050, y: 570, value: 75 }] })
  ];

  class LevelLoader {
    constructor() {
      this.active = null;
      this.activeConfig = null;
    }

    load(id) {
      const config = Levels.find((entry) => entry.id === Number(id));
      if (!config) return null;
      const Platform = window.ChronicleRheostat.Platform;
      const Rheostat = window.ChronicleRheostat.Rheostat;
      const Conveyor = window.ChronicleRheostat.Conveyor;
      const Gear = window.ChronicleRheostat.Gear;
      const GearGraph = window.ChronicleRheostat.GearGraph;
      const MovingPlatform = window.ChronicleRheostat.MovingPlatform;
      const PuzzleRing = window.ChronicleRheostat.PuzzleRing;
      const InkPlatform = window.ChronicleRheostat.InkPlatform;
      this.activeConfig = config;
      const mechanisms = (config.mechanisms || []).map((item) => {
        if (item.type === "rheostat") return new Rheostat(item.id, item.x, item.y, item.value);
        if (item.type === "conveyor") return new Conveyor(item.id, item.x, item.y, item.width, item.height, item);
        if (item.type === "gear") return new Gear(item.id, item.x, item.y, item.radius, item.teeth, item);
        if (item.type === "ring") return new PuzzleRing(item.id, item.x, item.y, item.radius, item.gearId, item.gapSize);
        return { ...item };
      });
      this.active = {
        ...config,
        platforms: config.platforms.map((item) => new Platform(item.x, item.y, item.width, item.height, item.type)),
        mechanisms,
        movingBlocks: (config.movingBlocks || []).map((item) => ({ ...item })),
        movingPlatforms: (config.movingPlatforms || []).map((item) =>
          new MovingPlatform(item.id, item.x, item.y, item.width, item.height, item.axis, item.range, item.speed)),
        inkPlatforms: (config.inkPlatforms || []).map((item) =>
          new InkPlatform(item.id, item.x, item.y, item.width, item.height, item)),
        gearGraph: new GearGraph(mechanisms.filter((item) => item instanceof Gear))
      };
      return this.active;
    }

    reset() {
      if (!this.activeConfig) return null;
      return this.load(this.activeConfig.id);
    }

    unload() {
      this.active = null;
      this.activeConfig = null;
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Levels = Levels;
  window.ChronicleRheostat.LevelLoader = LevelLoader;
})();
