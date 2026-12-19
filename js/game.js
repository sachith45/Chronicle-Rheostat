(function () {
  "use strict";

  class Game {
    constructor(input) {
      this.input = input;
      this.elapsedSeconds = 0;
      this.fps = 0;
      this.floorY = 620;
      const Player = window.ChronicleRheostat.Player;
      this.player = new Player(611, this.floorY);
    }

    update(dt) {
      this.elapsedSeconds += dt;
      this.player.update(dt, this.input);
    }

    setFps(fps) {
      this.fps = fps;
    }

    render(ctx) {
      const config = window.ChronicleRheostat.config;

      ctx.fillStyle = config.parchment;
      ctx.fillRect(0, 0, config.width, config.height);

      ctx.fillStyle = "#806849";
      ctx.fillRect(0, this.floorY, config.width, 100);
      ctx.fillStyle = "#59432f";
      ctx.fillRect(0, this.floorY, config.width, 8);

      this.player.render(ctx);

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
