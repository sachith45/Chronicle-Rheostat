(function () {
  "use strict";

  class MovingPlatform {
    constructor(id, x, y, width, height, axis, range, speed = 1) {
      this.id = id;
      this.baseX = x;
      this.baseY = y;
      this.x = x;
      this.y = y;
      this.previousX = x;
      this.previousY = y;
      this.width = width;
      this.height = height;
      this.axis = axis;
      this.range = range;
      this.speed = speed;
      this.phase = 0;
      this.type = "solid";
    }

    update(dt, time) {
      this.previousX = this.x;
      this.previousY = this.y;
      const offset = Math.sin(time * this.speed + this.phase) * this.range;
      if (this.axis === "horizontal") this.x = this.baseX + offset;
      else this.y = this.baseY + offset;
    }

    deltaX() { return this.x - this.previousX; }
    deltaY() { return this.y - this.previousY; }

    render(ctx) {
      ctx.fillStyle = "#b79a70";
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.strokeStyle = "#352619";
      ctx.lineWidth = 3;
      ctx.strokeRect(this.x + 1.5, this.y + 1.5, this.width - 3, this.height - 3);
      ctx.fillStyle = "#59402c";
      for (let x = this.x + 10; x < this.x + this.width; x += 28) {
        ctx.beginPath();
        ctx.arc(x, this.y + this.height / 2, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.MovingPlatform = MovingPlatform;
})();
