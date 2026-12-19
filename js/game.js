(function () {
  "use strict";

  class Game {
    constructor(input) {
      this.input = input;
      this.elapsedSeconds = 0;
      this.fps = 0;
      const config = window.ChronicleRheostat.config;
      const Camera = window.ChronicleRheostat.Camera;
      const Player = window.ChronicleRheostat.Player;
      const LevelLoader = window.ChronicleRheostat.LevelLoader;
      this.loader = new LevelLoader();
      this.level = null;
      this.player = null;
      this.camera = new Camera(config.width, config.height, config.levelWidth, config.levelHeight);
      this.Platform = window.ChronicleRheostat.Platform;
      this.Player = Player;
    }

    update(dt) {
      this.elapsedSeconds += dt;
      for (const conveyor of this.conveyors()) {
        const rheostat = this.rheostats().find((item) => item.id === conveyor.rheostatId);
        if (rheostat) conveyor.setResistance(rheostat.value);
        conveyor.update(dt);
      }

      let carryX = 0;
      for (const conveyor of this.conveyors()) {
        const feetY = this.player.y + this.player.height;
        if (this.player.grounded && feetY >= conveyor.y - 3 && feetY <= conveyor.y + 12 &&
          this.player.x + this.player.width > conveyor.x &&
          this.player.x < conveyor.x + conveyor.width) {
          carryX = conveyor.speed();
        }
      }
      this.player.update(dt, this.input, [...this.level.platforms, ...this.conveyors()], carryX);
      this.camera.follow(this.player, dt);
    }

    setFps(fps) {
      this.fps = fps;
    }

    loadLevel(id) {
      this.level = this.loader.load(id);
      if (!this.level) return false;
      if (!this.player) this.player = new this.Player(this.level.spawn.x, this.level.spawn.y + 96);
      this.elapsedSeconds = 0;
      this.restart();
      return true;
    }

    resetLevel() {
      this.level = this.loader.reset();
      this.elapsedSeconds = 0;
      this.restart();
    }

    unloadLevel() {
      this.loader.unload();
      this.level = null;
    }

    restart() {
      if (!this.level) return;
      this.player.x = this.level.spawn.x;
      this.player.y = this.level.spawn.y;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = true;
      this.camera.x = 0;
      this.camera.y = 0;
    }

    touchesExit() {
      if (!this.level) return false;
      const exit = this.level.exit;
      return this.player.x < exit.x + exit.width &&
        this.player.x + this.player.width > exit.x &&
        this.player.y < exit.y + exit.height &&
        this.player.y + this.player.height > exit.y;
    }

    isOutOfPlayArea() {
      if (!this.level) return false;
      return this.player.y > this.level.worldHeight + 200 ||
        this.player.x + this.player.width < -100 ||
        this.player.x > this.level.worldWidth + 100;
    }

    remainingTime() {
      if (!this.level || this.level.timeLimit == null) return null;
      return Math.max(0, this.level.timeLimit - this.elapsedSeconds);
    }

    progress() {
      if (!this.level) return 0;
      const start = this.level.spawn.x;
      const end = this.level.exit.x;
      return Math.max(0, Math.min(1, (this.player.x - start) / (end - start)));
    }

    rheostats() {
      return this.level ? this.level.mechanisms.filter((item) => item instanceof window.ChronicleRheostat.Rheostat) : [];
    }

    conveyors() {
      return this.level ? this.level.mechanisms.filter((item) => item instanceof window.ChronicleRheostat.Conveyor) : [];
    }

    selectedRheostat() {
      return this.rheostats().find((item) => item.selected) || null;
    }

    touchesHazard() {
      if (!this.level) return false;
      return (this.level.hazards || []).some((hazard) =>
        this.player.x < hazard.x + hazard.width &&
        this.player.x + this.player.width > hazard.x &&
        this.player.y < hazard.y + hazard.height &&
        this.player.y + this.player.height > hazard.y);
    }

    render(ctx) {
      const config = window.ChronicleRheostat.config;

      ctx.fillStyle = config.parchment;
      ctx.fillRect(0, 0, config.width, config.height);

      ctx.save();
      ctx.translate(-Math.round(this.camera.x), -Math.round(this.camera.y));
      for (const platform of this.level.platforms) {
        platform.render(ctx);
      }
      for (const conveyor of this.conveyors()) conveyor.render(ctx);
      this.renderHazards(ctx);
      this.renderExit(ctx);
      for (const rheostat of this.rheostats()) rheostat.render(ctx);
      this.player.render(ctx);
      ctx.restore();

      ctx.fillStyle = "rgba(53, 38, 25, 0.88)";
      ctx.font = "16px monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText(`${Math.round(this.fps)} FPS`, config.width - 18, 14);
    }

    renderHazards(ctx) {
      for (const hazard of this.level.hazards || []) {
        ctx.fillStyle = "#2b2421";
        ctx.beginPath();
        const count = Math.max(2, Math.floor(hazard.width / 24));
        const step = hazard.width / count;
        ctx.moveTo(hazard.x, hazard.y + hazard.height);
        for (let i = 0; i < count; i++) {
          ctx.lineTo(hazard.x + i * step + step / 2, hazard.y);
          ctx.lineTo(hazard.x + (i + 1) * step, hazard.y + hazard.height);
        }
        ctx.closePath();
        ctx.fill();
      }
    }

    renderExit(ctx) {
      const exit = this.level.exit;
      ctx.fillStyle = "#7a5a39";
      ctx.fillRect(exit.x - 8, exit.y - 10, exit.width + 16, exit.height + 10);
      ctx.strokeStyle = "#39291d";
      ctx.lineWidth = 5;
      ctx.strokeRect(exit.x - 5, exit.y - 7, exit.width + 10, exit.height + 7);
      ctx.fillStyle = "#d2b879";
      ctx.beginPath();
      ctx.moveTo(exit.x + exit.width / 2, exit.y - 24);
      ctx.lineTo(exit.x + exit.width + 8, exit.y);
      ctx.lineTo(exit.x - 8, exit.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#39291d";
      ctx.stroke();
      ctx.fillStyle = "#39291d";
      ctx.beginPath();
      ctx.arc(exit.x + exit.width - 14, exit.y + exit.height * 0.58, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Game = Game;
})();
