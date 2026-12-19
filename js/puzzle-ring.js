(function () {
  "use strict";

  class PuzzleRing {
    constructor(id, x, y, radius, gearId, gapSize = Math.PI / 3) {
      this.id = id;
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.gearId = gearId;
      this.gapSize = gapSize;
      this.angle = 0;
      this.aligned = false;
    }

    update(dt, gear) {
      if (gear) this.angle += gear.angularVelocity * dt;
      this.aligned = Math.abs(Math.atan2(Math.sin(this.angle), Math.cos(this.angle))) < this.gapSize / 2;
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.strokeStyle = this.aligned ? "#75d7b1" : "#9a3d32";
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = this.aligned ? 18 : 8;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, this.gapSize / 2, Math.PI * 2 - this.gapSize / 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.PuzzleRing = PuzzleRing;
})();
