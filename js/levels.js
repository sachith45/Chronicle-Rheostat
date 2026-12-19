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
    platforms: extra.platforms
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

  const Levels = [
    level(1, "The First Folio", { spawn: { x: 611, y: 524 }, exit: { x: 2480, y: 536, width: 70, height: 84 }, timeLimit: 90, platforms: ledges, mechanisms: [{ type: "rheostat", id: "r1", x: 920, y: 570, value: 35 }] }),
    level(2, "The Marginal Walk", { spawn: { x: 120, y: 524 }, exit: { x: 2480, y: 536, width: 70, height: 84 }, timeLimit: 100, platforms: ledges, mechanisms: [{ type: "conveyor", speed: 0 }, { type: "rheostat", id: "r2", x: 1200, y: 570, value: 50 }] }),
    level(3, "Gilded Gaps", { spawn: { x: 80, y: 524 }, exit: { x: 2480, y: 536, width: 70, height: 84 }, timeLimit: 110, platforms: ledges, mechanisms: [{ type: "resistance", value: 0 }, { type: "rheostat", id: "r3", x: 1500, y: 570, value: 65 }] }),
    level(4, "The Synchronized Leaf", { spawn: { x: 80, y: 524 }, exit: { x: 2480, y: 536, width: 70, height: 84 }, timeLimit: 120, platforms: ledges, mechanisms: [{ type: "sync", status: "pending" }, { type: "rheostat", id: "r4", x: 1780, y: 570, value: 40 }] }),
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
      this.activeConfig = config;
      this.active = {
        ...config,
        platforms: config.platforms.map((item) => new Platform(item.x, item.y, item.width, item.height, item.type)),
        mechanisms: (config.mechanisms || []).map((item) => item.type === "rheostat"
          ? new Rheostat(item.id, item.x, item.y, item.value)
          : { ...item })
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
