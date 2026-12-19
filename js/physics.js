(function () {
  "use strict";

  class Platform {
    constructor(x, y, width, height, type = "solid") {
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.type = type === "one-way" ? "one-way" : "solid";
    }

    render(ctx) {
      const ink = "#3f3226";
      ctx.fillStyle = this.type === "one-way" ? "#d1b98a" : "#b79a70";
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(this.x + 1.5, this.y + 1.5, this.width - 3, this.height - 3);

      ctx.fillStyle = "rgba(63, 50, 38, 0.22)";
      for (let x = this.x + 12; x < this.x + this.width - 8; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, this.y + 5);
        ctx.quadraticCurveTo(x + 8, this.y + 14, x + 16, this.y + 5);
        ctx.stroke();
      }

      ctx.fillStyle = "#5b4634";
      const toothWidth = 14;
      for (let x = this.x + 8; x < this.x + this.width - 8; x += toothWidth * 2) {
        ctx.beginPath();
        ctx.moveTo(x, this.y + this.height);
        ctx.lineTo(x + toothWidth, this.y + this.height);
        ctx.lineTo(x + toothWidth * 0.55, this.y + this.height + 9);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y;
  }

  function resolveHorizontal(entity, platforms) {
    for (const platform of platforms) {
      if (platform.type !== "solid" || platform.solid === false || !overlaps(entity, platform)) continue;

      if (entity.vx > 0) entity.x = platform.x - entity.width;
      else if (entity.vx < 0) entity.x = platform.x + platform.width;
      else {
        const leftPenetration = entity.x + entity.width - platform.x;
        const rightPenetration = platform.x + platform.width - entity.x;
        if (leftPenetration < rightPenetration) entity.x = platform.x - entity.width;
        else entity.x = platform.x + platform.width;
      }
      entity.vx = 0;
    }
  }

  function resolveVertical(entity, platforms) {
    const previousBottom = entity.previousY + entity.height;
    const previousTop = entity.previousY;
    entity.grounded = false;

    for (const platform of platforms) {
      if (platform.solid === false) continue;
      if (!overlaps(entity, platform)) continue;

      if (entity.vy >= 0 && previousBottom <= platform.y + 2) {
        if (platform.type === "solid" || platform.type === "one-way") {
          entity.y = platform.y - entity.height;
          entity.vy = 0;
          entity.grounded = true;
        }
      } else if (entity.vy < 0 && platform.type === "solid" &&
        previousTop >= platform.y + platform.height - 2) {
        entity.y = platform.y + platform.height;
        entity.vy = 0;
      }
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Platform = Platform;
  window.ChronicleRheostat.Physics = { overlaps, resolveHorizontal, resolveVertical };
})();
