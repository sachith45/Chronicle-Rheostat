(function () {
  "use strict";

  class Game {
    constructor(input) {
      this.input = input;
      this.elapsedSeconds = 0;
      this.fps = 0;
      this.floorY = 620;
      const config = window.ChronicleRheostat.config;
      const Platform = window.ChronicleRheostat.Platform;
      const Camera = window.ChronicleRheostat.Camera;
      const Player = window.ChronicleRheostat.Player;
      this.player = new Player(611, this.floorY);
      this.platforms = [
        new Platform(0, this.floorY, 700, 100, "solid"),
        new Platform(820, this.floorY, 680, 100, "solid"),
        new Platform(1620, this.floorY, 940, 100, "solid"),
        new Platform(520, 500, 220, 24, "solid"),
        new Platform(820, 410, 64, 210, "solid"),
        new Platform(1060, 525, 230, 18, "one-way"),
        new Platform(1380, 470, 220, 24, "solid"),
        new Platform(1680, 380, 64, 240, "solid"),
        new Platform(1840, 500, 230, 18, "one-way"),
        new Platform(2150, 420, 240, 24, "solid")
      ];
      this.camera = new Camera(config.width, config.height, config.levelWidth, config.levelHeight);
    }

    update(dt) {
      this.elapsedSeconds += dt;
      this.player.update(dt, this.input, this.platforms);
      this.camera.follow(this.player, dt);
    }

    setFps(fps) {
      this.fps = fps;
    }

    restart() {
      this.player.x = 611;
      this.player.y = this.floorY - this.player.height;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = true;
      this.camera.x = 0;
      this.camera.y = 0;
    }

    render(ctx) {
      const config = window.ChronicleRheostat.config;

      ctx.fillStyle = config.parchment;
      ctx.fillRect(0, 0, config.width, config.height);

      ctx.save();
      ctx.translate(-Math.round(this.camera.x), -Math.round(this.camera.y));
      for (const platform of this.platforms) {
        platform.render(ctx);
      }
      this.player.render(ctx);
      ctx.restore();

      ctx.fillStyle = "rgba(53, 38, 25, 0.88)";
      ctx.font = "16px monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText(`${Math.round(this.fps)} FPS`, config.width - 18, 14);
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Game = Game;
})();
