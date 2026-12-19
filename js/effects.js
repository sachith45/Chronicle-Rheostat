(function () {
  "use strict";

  class Effects {
    constructor() {
      this.particles = [];
      this.shakeTime = 0;
      this.shakeStrength = 0;
      this.pulseTime = 0;
      this.failureTime = 0;
    }

    update(dt) {
      for (const particle of this.particles) {
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += particle.gravity * dt;
      }
      this.particles = this.particles.filter((particle) => particle.life > 0).slice(-300);
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      this.pulseTime = Math.max(0, this.pulseTime - dt);
      this.failureTime = Math.max(0, this.failureTime - dt);
    }

    burst(x, y, color, count = 8, spread = 120) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 20 + Math.random() * spread;
        this.particles.push({
          x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 35,
          gravity: 180, life: 0.35 + Math.random() * 0.45, maxLife: 0.8, color
        });
      }
    }

    shake(strength = 8, duration = 0.22) {
      this.shakeStrength = strength;
      this.shakeTime = duration;
    }

    syncPulse() {
      this.pulseTime = 0.75;
    }

    fail() {
      this.failureTime = 0.45;
      this.shake(10, 0.28);
    }

    offset() {
      if (this.shakeTime <= 0) return { x: 0, y: 0 };
      const amount = this.shakeStrength * (this.shakeTime / 0.28);
      return { x: (Math.random() - 0.5) * amount, y: (Math.random() - 0.5) * amount };
    }

    render(ctx) {
      for (const particle of this.particles) {
        ctx.globalAlpha = Math.min(1, particle.life / particle.maxLife);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (this.pulseTime > 0) {
        ctx.strokeStyle = `rgba(246,223,120,${this.pulseTime * 0.7})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(ctx.canvas.width / 2, ctx.canvas.height / 2,
          80 + (0.75 - this.pulseTime) * 180, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (this.failureTime > 0) {
        ctx.fillStyle = `rgba(155,42,38,${this.failureTime * 0.55})`;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      }
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Effects = Effects;
})();
