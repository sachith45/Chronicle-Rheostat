(function () {
  "use strict";

  class Game {
    constructor() {
      this.elapsedSeconds = 0;
      this.fps = 0;
    }

    update(dt) {
      this.elapsedSeconds += dt;
    }

    setFps(fps) {
      this.fps = fps;
    }

    render(ctx) {
      const config = window.ChronicleRheostat.config;

      ctx.fillStyle = config.parchment;
      ctx.fillRect(0, 0, config.width, config.height);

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
