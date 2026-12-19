(function () {
  "use strict";

  class InkPlatform {
    constructor(id, x, y, width, height = 24, options = {}) {
      this.id = id;
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.fadeTime = options.fadeTime || 8;
      this.reappearTime = options.reappearTime || 0;
      this.elapsed = 0;
      this.elapsedInCycle = 0;
      this.solid = true;
      this.type = "solid";
    }

    update(dt) {
      this.elapsed += dt;
      if (this.solid) {
        this.elapsedInCycle += dt;
        if (this.elapsedInCycle >= this.fadeTime) {
          this.solid = false;
          this.elapsedInCycle = 0;
        }
      } else if (this.reappearTime > 0) {
        this.elapsedInCycle += dt;
        if (this.elapsedInCycle >= this.reappearTime) {
          this.solid = true;
          this.elapsedInCycle = 0;
        }
      }
    }

    remaining() {
      return this.solid ? Math.max(0, this.fadeTime - this.elapsedInCycle) : 0;
    }

    render(ctx) {
      if (!this.solid && this.reappearTime <= 0) return;
      const fraction = this.solid ? Math.max(0, 1 - this.elapsedInCycle / this.fadeTime) : 0;
      const flicker = this.solid && fraction < 0.22 ? (0.55 + 0.45 * Math.sin(this.elapsed * 18)) : 1;
      ctx.save();
      ctx.globalAlpha = this.solid ? fraction * flicker : 0.12;
      ctx.fillStyle = "#59402c";
      ctx.font = "18px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("marginalia ·········", this.x + this.width / 2, this.y + 17);
      ctx.strokeStyle = "#352619";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.moveTo(this.x, this.y + this.height);
      ctx.quadraticCurveTo(this.x + this.width / 2, this.y + 5, this.x + this.width, this.y + this.height);
      ctx.stroke();
      ctx.restore();
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.InkPlatform = InkPlatform;
})();
