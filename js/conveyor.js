(function () {
  "use strict";

  class Conveyor {
    constructor(id = "conveyor", x = 0, y = 620, width = 200, height = 30, options = {}) {
      this.id = id;
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.type = "solid";
      this.direction = options.direction || 1;
      this.maxSpeed = options.maxSpeed || 220;
      this.resistance = options.resistance || 0;
      this.rheostatId = options.rheostatId || null;
      this.phase = 0;
    }

    setResistance(value) {
      this.resistance = Math.max(0, Math.min(100, value));
    }

    speed() {
      return this.maxSpeed * (1 - this.resistance / 100) * this.direction;
    }

    update(dt) {
      this.phase = (this.phase + dt * this.speed() * 0.08) % 40;
    }

    render(ctx) {
      ctx.fillStyle = "#8a7357";
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.strokeStyle = "#352619";
      ctx.lineWidth = 3;
      ctx.strokeRect(this.x + 1.5, this.y + 1.5, this.width - 3, this.height - 3);

      ctx.save();
      ctx.beginPath();
      ctx.rect(this.x, this.y, this.width, this.height);
      ctx.clip();
      ctx.strokeStyle = "#d4bd90";
      ctx.lineWidth = 5;
      const offset = ((this.phase % 40) + 40) % 40;
      for (let x = this.x - 40 + offset; x < this.x + this.width + 40; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, this.y + this.height);
        ctx.lineTo(x + (18 * this.direction), this.y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Conveyor = Conveyor;
})();
