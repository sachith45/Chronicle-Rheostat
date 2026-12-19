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
      const Effects = window.ChronicleRheostat.Effects;
      this.loader = new LevelLoader();
      this.level = null;
      this.player = null;
      this.camera = new Camera(config.width, config.height, config.levelWidth, config.levelHeight);
      this.Platform = window.ChronicleRheostat.Platform;
      this.Player = Player;
      this.effects = new Effects();
      this.texture = this.makeTexture(config.width, config.height);
      this.previousGrounded = true;
      this.previousGearSync = false;
    }

    update(dt) {
      this.elapsedSeconds += dt;
      this.effects.update(dt);
      const gearGraph = this.level.gearGraph;
      if (gearGraph && gearGraph.gears.length) {
        const drivenGear = gearGraph.gears.find((gear) => gear.rheostatId);
        const drivenRheostat = drivenGear
          ? this.rheostats().find((rheostat) => rheostat.id === drivenGear.rheostatId)
          : null;
        gearGraph.update(dt, drivenRheostat);
        if (gearGraph.synced && !this.previousGearSync) this.effects.syncPulse();
        this.previousGearSync = gearGraph.synced;
      }

      for (const platform of this.inkPlatforms()) platform.update(dt);
      for (const conveyor of this.conveyors()) {
        const rheostat = this.rheostats().find((item) => item.id === conveyor.rheostatId);
        if (rheostat) {
          const cycle = 1 + Math.sin(this.elapsedSeconds * 0.55 + conveyor.id.length) * 0.12;
          conveyor.setResistance(rheostat.value * cycle);
        }
      }

      for (const ring of this.rings()) {
        const gear = this.gears().find((item) => item.id === ring.gearId);
        ring.update(dt, gear);
      }

      for (const platform of this.movingPlatforms()) platform.update(dt, this.elapsedSeconds);

      for (const platform of this.movingPlatforms()) {
        const overlaps = this.player.x < platform.x + platform.width &&
          this.player.x + this.player.width > platform.x &&
          this.player.y < platform.y + platform.height &&
          this.player.y + this.player.height > platform.y;
        if (overlaps) {
          this.player.x = Math.max(0, Math.min(this.level.worldWidth - this.player.width,
            this.player.x + platform.deltaX()));
          this.player.y = Math.max(-200, this.player.y + platform.deltaY());
        }
      }

      for (const platform of this.inkPlatforms()) {
        if (!platform.solid) continue;
        const overlaps = this.player.x < platform.x + platform.width &&
          this.player.x + this.player.width > platform.x &&
          this.player.y < platform.y + platform.height &&
          this.player.y + this.player.height > platform.y;
        if (overlaps) {
          this.player.grounded = true;
          this.player.y = platform.y - this.player.height;
          this.player.vy = 0;
        }
      }

      const resistanceChecks = (this.level.resistanceChecks || []).every((check) => {
        const rheostat = this.rheostats().find((item) => item.id === check.rheostatId);
        return rheostat && rheostat.value >= check.min && rheostat.value <= check.max;
      });
      this.resistanceCombinationMet = resistanceChecks;
      for (const rheostat of this.rheostats()) {
        const check = (this.level.resistanceChecks || []).find((item) => item.rheostatId === rheostat.id);
        if (!check) {
          rheostat.closeToCorrect = false;
          continue;
        }
        const center = (check.min + check.max) / 2;
        const margin = (check.max - check.min) / 2 + 8;
        rheostat.closeToCorrect = Math.abs(rheostat.value - center) <= margin;
      }

      for (const checkpoint of this.level.checkpoints || []) {
        if (this.player.x + this.player.width > checkpoint.x &&
          this.player.x < checkpoint.x + checkpoint.width &&
          this.player.y + this.player.height > checkpoint.y) {
          this.checkpoint = { x: checkpoint.x, y: checkpoint.y };
        }
      }

      if (this.level.id === 3 && this.resistanceCombinationMet &&
        this.rings().every((ring) => ring.aligned)) {
        this.finalPathOpen = true;
      }
      if (this.level.id === 3 && !this.finalPathOpen && this.level.finalPath &&
        this.player.x + this.player.width > this.level.finalPath.x &&
        this.player.x < this.level.finalPath.x + this.level.finalPath.width) {
        this.player.x = this.level.finalPath.x - this.player.width;
        this.player.vx = 0;
      }

      const connectedGear = gearGraph && gearGraph.gears.find((gear) => gear.id === "g2");
      const gearMomentum = connectedGear ? Math.min(1, Math.abs(connectedGear.angularVelocity) / 3.2) : 0;
      for (const conveyor of this.conveyors()) {
        const rheostat = this.rheostats().find((item) => item.id === conveyor.rheostatId);
        if (rheostat) {
          let resistance = rheostat.value;
          if (conveyor.id === "c2") {
            const r1 = this.rheostats().find((item) => item.id === "r1");
            if (r1) resistance = r2Resistance(r1.value, rheostat.value, gearMomentum);
          }
          conveyor.setResistance(resistance);
        }
        conveyor.update(dt);
      }

      function r2Resistance(r1, r2, momentum) {
        return Math.max(0, Math.min(100, r2 + (r1 - r2) * 0.35 - momentum * 20));
      }

      for (const block of this.level.movingBlocks || []) {
        block.x = block.baseX + Math.sin(this.elapsedSeconds * block.speed + (block.phase || 0)) * block.range;
      }
      if (!this.syncStatus()) {
        for (const block of this.level.movingBlocks || []) {
          if (this.player.x < block.x + block.width &&
            this.player.x + this.player.width > block.x &&
            this.player.y < block.y + block.height &&
            this.player.y + this.player.height > block.y) {
            this.player.vx += block.x < this.player.x ? 220 : -220;
          }
        }
      }

      let carryX = 0;
      let carryY = 0;
      for (const platform of this.movingPlatforms()) {
        const feetY = this.player.y + this.player.height;
        if (this.player.grounded && feetY >= platform.y - 3 && feetY <= platform.y + 12 &&
          this.player.x + this.player.width > platform.x &&
          this.player.x < platform.x + platform.width) {
          carryX = platform.deltaX() / dt;
          carryY = platform.deltaY() / dt;
        }
      }
      for (const conveyor of this.conveyors()) {
        const feetY = this.player.y + this.player.height;
        if (this.player.grounded && feetY >= conveyor.y - 3 && feetY <= conveyor.y + 12 &&
          this.player.x + this.player.width > conveyor.x &&
          this.player.x < conveyor.x + conveyor.width) {
          carryX = conveyor.speed();
        }
      }
      this.player.update(dt, this.input,
        [...this.level.platforms, ...this.conveyors(), ...this.movingPlatforms(), ...this.inkPlatforms()],
        carryX);
      if (!this.previousGrounded && this.player.grounded) {
        this.effects.burst(this.player.x + this.player.width / 2, this.player.y + this.player.height, "#352619", 10, 90);
      }
      this.previousGrounded = this.player.grounded;
      this.camera.follow(this.player, dt);
    }

    makeTexture(width, height) {
      const texture = document.createElement("canvas");
      texture.width = width;
      texture.height = height;
      const ctx = texture.getContext("2d");
      ctx.fillStyle = "#d8c49a";
      ctx.fillRect(0, 0, width, height);
      let seed = 1337;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 5000; i++) {
        const shade = random() > 0.5 ? "53,38,25" : "255,248,220";
        ctx.fillStyle = `rgba(${shade},${0.018 + random() * 0.025})`;
        ctx.fillRect(random() * width, random() * height, 1 + random() * 2, 1);
      }
      return texture;
    }

    respawnAtCheckpoint() {
      const spawn = this.checkpoint || this.level.spawn;
      this.player.x = spawn.x;
      this.player.y = spawn.y;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = false;
    }

    setFps(fps) {
      this.fps = fps;
    }

    loadLevel(id) {
      this.level = this.loader.load(id);
      if (!this.level) return false;
      if (!this.player) this.player = new this.Player(this.level.spawn.x, this.level.spawn.y + 96);
      this.checkpoint = null;
      this.finalPathOpen = false;
      this.elapsedSeconds = 0;
      this.restart();
      return true;
    }

    resetLevel() {
      this.level = this.loader.reset();
      this.checkpoint = null;
      this.finalPathOpen = false;
      this.elapsedSeconds = 0;
      this.restart();
      this.previousGrounded = true;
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

    gears() {
      return this.level ? this.level.mechanisms.filter((item) => item instanceof window.ChronicleRheostat.Gear) : [];
    }

    rings() {
      return this.level ? this.level.mechanisms.filter((item) => item instanceof window.ChronicleRheostat.PuzzleRing) : [];
    }

    movingPlatforms() {
      return this.level ? (this.level.movingPlatforms || []) : [];
    }

    inkPlatforms() {
      return this.level ? (this.level.inkPlatforms || []) : [];
    }

    syncStatus() {
      if (!this.level || !this.level.gearGraph || !this.level.gearGraph.gears.length) return true;
      if (!this.level.gearGraph.synced) return false;
      const rheostats = this.rheostats();
      if (rheostats.length >= 2) {
        return Math.abs(rheostats[0].value - rheostats[1].value) <= 12;
      }
      return true;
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

      ctx.drawImage(this.texture, 0, 0);

      ctx.save();
      const shake = this.effects.offset();
      ctx.translate(shake.x - Math.round(this.camera.x), shake.y - Math.round(this.camera.y));
      for (const platform of this.level.platforms) {
        platform.render(ctx);
      }
      for (const conveyor of this.conveyors()) conveyor.render(ctx);
      for (const gear of this.gears()) gear.render(ctx);
      for (const ring of this.rings()) ring.render(ctx);
      for (const platform of this.movingPlatforms()) platform.render(ctx);
      for (const platform of this.inkPlatforms()) platform.render(ctx);
      this.renderPendulums(ctx);
      this.renderCheckpoints(ctx);
      this.renderFinalPath(ctx);
      this.renderHints(ctx);
      this.renderMovingBlocks(ctx);
      this.renderHazards(ctx);
      this.renderExit(ctx);
      for (const rheostat of this.rheostats()) rheostat.render(ctx);
      this.player.render(ctx);
      ctx.restore();
      this.effects.render(ctx);

      ctx.fillStyle = "rgba(53, 38, 25, 0.88)";
      ctx.font = "16px monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText(`${Math.round(this.fps)} FPS`, config.width - 18, 14);
    }

    renderPendulums(ctx) {
      for (const pendulum of this.level.pendulums || []) {
        const angle = Math.sin(this.elapsedSeconds * pendulum.speed + (pendulum.phase || 0)) * 0.75;
        const bobX = pendulum.x + Math.sin(angle) * pendulum.length;
        const bobY = pendulum.y + Math.cos(angle) * pendulum.length;
        ctx.strokeStyle = "#59402c";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(pendulum.x, pendulum.y);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();
        ctx.fillStyle = "#2b2421";
        ctx.beginPath();
        ctx.arc(bobX, bobY, pendulum.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    touchesPendulum() {
      return (this.level.pendulums || []).some((pendulum) => {
        const angle = Math.sin(this.elapsedSeconds * pendulum.speed + (pendulum.phase || 0)) * 0.75;
        const bobX = pendulum.x + Math.sin(angle) * pendulum.length;
        const bobY = pendulum.y + Math.cos(angle) * pendulum.length;
        const dx = this.player.x + this.player.width / 2 - bobX;
        const dy = this.player.y + this.player.height / 2 - bobY;
        return dx * dx + dy * dy < (pendulum.radius + 30) * (pendulum.radius + 30);
      });
    }

    renderHints(ctx) {
      for (const hint of this.level.hints || []) {
        const padding = 18;
        ctx.font = "16px Georgia";
        const width = ctx.measureText(hint.text).width + padding * 2;
        ctx.fillStyle = "rgba(238,220,178,0.72)";
        ctx.fillRect(hint.x - padding, hint.y - 20, width, 40);
        ctx.strokeStyle = "rgba(89,64,44,0.55)";
        ctx.lineWidth = 2;
        ctx.strokeRect(hint.x - padding + 1, hint.y - 19, width - 2, 38);
        ctx.fillStyle = "#59402c";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(hint.text, hint.x, hint.y);
      }
    }

    renderCheckpoints(ctx) {
      for (const checkpoint of this.level.checkpoints || []) {
        ctx.strokeStyle = "#59402c";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(checkpoint.x, checkpoint.y + checkpoint.height);
        ctx.lineTo(checkpoint.x, checkpoint.y);
        ctx.stroke();
        ctx.fillStyle = "#b98a3c";
        ctx.beginPath();
        ctx.moveTo(checkpoint.x, checkpoint.y);
        ctx.quadraticCurveTo(checkpoint.x + 35, checkpoint.y + 12, checkpoint.x, checkpoint.y + 30);
        ctx.closePath();
        ctx.fill();
      }
    }

    renderFinalPath(ctx) {
      if (!this.level.finalPath) return;
      const path = this.level.finalPath;
      ctx.fillStyle = this.finalPathOpen ? "rgba(117,215,177,0.35)" : "rgba(53,38,25,0.85)";
      ctx.fillRect(path.x, path.y, path.width, path.height);
      ctx.strokeStyle = this.finalPathOpen ? "#75d7b1" : "#352619";
      ctx.lineWidth = 5;
      ctx.strokeRect(path.x, path.y, path.width, path.height);
      if (this.finalPathOpen) {
        ctx.shadowColor = "#75d7b1";
        ctx.shadowBlur = 18;
        ctx.fillRect(path.x + 8, path.y + 8, path.width - 16, path.height - 16);
        ctx.shadowBlur = 0;
      }
    }

    renderMovingBlocks(ctx) {
      for (const block of this.level.movingBlocks || []) {
        ctx.fillStyle = this.syncStatus() ? "#8a7357" : "#9a3d32";
        ctx.fillRect(block.x, block.y, block.width, block.height);
        ctx.strokeStyle = "#352619";
        ctx.lineWidth = 3;
        ctx.strokeRect(block.x + 1.5, block.y + 1.5, block.width - 3, block.height - 3);
      }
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
