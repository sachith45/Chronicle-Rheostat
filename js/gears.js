(function () {
  "use strict";

  class Gear {
    constructor(id, x, y, radius, teeth = 16, options = {}) {
      this.id = id;
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.teeth = teeth;
      this.angularVelocity = 0;
      this.angle = 0;
      this.neighbors = options.neighbors || [];
      this.rheostatId = options.rheostatId || null;
      this.synced = false;
    }

    update(dt) {
      this.angle += this.angularVelocity * dt;
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.shadowColor = this.synced ? "#75d7b1" : "#d65a45";
      ctx.shadowBlur = this.synced ? 18 : 12;
      ctx.fillStyle = "#c79b48";
      ctx.strokeStyle = "#59402c";
      ctx.lineWidth = 3;

      const teethWidth = Math.PI * 2 / this.teeth;
      ctx.beginPath();
      for (let i = 0; i < this.teeth; i++) {
        const a = i * teethWidth;
        const b = a + teethWidth * 0.25;
        const c = a + teethWidth * 0.75;
        const d = a + teethWidth;
        ctx.moveTo(Math.cos(a) * this.radius, Math.sin(a) * this.radius);
        ctx.lineTo(Math.cos(b) * (this.radius + 8), Math.sin(b) * (this.radius + 8));
        ctx.lineTo(Math.cos(c) * (this.radius + 8), Math.sin(c) * (this.radius + 8));
        ctx.lineTo(Math.cos(d) * this.radius, Math.sin(d) * this.radius);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#59402c";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  class GearGraph {
    constructor(gears) {
      this.gears = gears;
      const byId = new Map(gears.map((gear) => [gear.id, gear]));
      for (const gear of gears) {
        gear.neighborObjects = (gear.neighbors || [])
          .map((id) => byId.get(id))
          .filter(Boolean);
      }
      this.synced = false;
    }

    update(dt, rheostat) {
      const driven = this.gears.find((gear) => gear.rheostatId) || this.gears[0];
      if (!driven) return;

      const resistance = rheostat ? rheostat.value : 0;
      const targets = new Map();
      targets.set(driven.id, 3.2 * (1 - resistance / 100));

      const queue = [driven];
      const visited = new Set([driven.id]);
      while (queue.length) {
        const gear = queue.shift();
        const sourceSpeed = targets.get(gear.id) || 0;
        for (const neighbor of gear.neighborObjects || []) {
          if (visited.has(neighbor.id)) continue;
          visited.add(neighbor.id);
          targets.set(neighbor.id, -sourceSpeed * gear.teeth / neighbor.teeth);
          queue.push(neighbor);
        }
      }

      for (const gear of this.gears) {
        const target = targets.get(gear.id) || 0;
        gear.angularVelocity += (target - gear.angularVelocity) * Math.min(1, dt * 8);
        gear.angularVelocity *= Math.exp(-0.04 * dt);
        gear.update(dt);
      }

      this.synced = this.gears.length > 1
        ? this.gears.every((gear) => {
            return (gear.neighborObjects || []).every((neighbor) => {
              const expected = gear.id < neighbor.id
                ? -gear.angularVelocity * gear.teeth / neighbor.teeth
                : 0;
              return gear.id >= neighbor.id || Math.abs(neighbor.angularVelocity - expected) < 0.18;
            });
          })
        : true;
      for (const gear of this.gears) gear.synced = this.synced;
    }

    status() {
      return this.synced ? "SYNCED" : "OUT OF SYNC";
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Gear = Gear;
  window.ChronicleRheostat.GearGraph = GearGraph;
})();
