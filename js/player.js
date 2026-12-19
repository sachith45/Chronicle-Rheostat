(function () {
  "use strict";

  class Player {
    constructor(x, floorY) {
      this.width = 58;
      this.height = 96;
      this.x = x;
      this.y = floorY - this.height;
      this.previousY = this.y;
      this.previousX = this.x;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.grounded = true;
      this.walkPhase = 0;
      this.floorY = floorY;
      this.lastGrounded = true;
      this.squash = 0;
    }

    update(dt, input, platforms, carryX = 0) {
      const move = (input.actionDown("right") ? 1 : 0) - (input.actionDown("left") ? 1 : 0);
      const acceleration = 1700;
      const maxSpeed = 300;
      const friction = 1900;

      if (move !== 0) {
        this.vx += move * acceleration * dt;
        this.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.vx));
        this.facing = move;
      } else if (this.vx !== 0) {
        const amount = friction * dt;
        if (Math.abs(this.vx) <= amount) this.vx = 0;
        else this.vx -= Math.sign(this.vx) * amount;
      }

      if (input.actionPressed("jump") && this.grounded) {
        this.vy = -520;
        this.grounded = false;
        if (carryX) this.vx += carryX;
      }

      const gravity = input.actionDown("jump") && this.vy < 0 ? 950 : 1700;
      if (!input.actionDown("jump") && this.vy < -150) this.vy += 1000 * dt;
      const Physics = window.ChronicleRheostat.Physics;
      const config = window.ChronicleRheostat.config;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const step = dt / steps;

      for (let i = 0; i < steps; i++) {
        this.previousX = this.x;
        this.previousY = this.y;
        this.vy += gravity * step;

        this.x += (this.vx + carryX) * step;
        if (this.x < 0) {
          this.x = 0;
          this.vx = 0;
        }
        if (this.x + this.width > config.levelWidth) {
          this.x = config.levelWidth - this.width;
          this.vx = 0;
        }
        Physics.resolveHorizontal(this, platforms);

        this.y += this.vy * step;
        Physics.resolveVertical(this, platforms);
      }

      if (this.grounded && Math.abs(this.vx) > 5) {
        this.walkPhase += dt * (5 + Math.abs(this.vx) / 55);
      }
      if (this.grounded && !this.lastGrounded) this.squash = 0.18;
      this.squash = Math.max(0, this.squash - dt * 0.7);
      this.lastGrounded = this.grounded;
    }

    render(ctx) {
      const pose = !this.grounded ? "jump" : Math.abs(this.vx) > 5 ? "walk" : "idle";
      const walkBob = pose === "walk" ? Math.sin(this.walkPhase * 2) * 3 : 0;
      const jumpLean = pose === "jump" ? -3 * this.facing : 0;

      ctx.save();
      ctx.translate(Math.round(this.x + this.width / 2), Math.round(this.y + this.height + walkBob));
      ctx.scale(this.facing, 1);
      ctx.rotate(jumpLean * Math.PI / 180);
      ctx.scale(1 + this.squash * 0.55, 1 - this.squash);

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const legSwing = pose === "walk" ? Math.sin(this.walkPhase) * 8 : pose === "jump" ? -7 : 0;
      ctx.strokeStyle = "#2c241c";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-10, -25);
      ctx.lineTo(-10 - legSwing * 0.35, -7);
      ctx.moveTo(10, -25);
      ctx.lineTo(10 + legSwing * 0.35, -7);
      ctx.stroke();

      ctx.fillStyle = "#4a392b";
      ctx.beginPath();
      ctx.moveTo(-25, -51);
      ctx.quadraticCurveTo(-18, -91, 0, -96);
      ctx.quadraticCurveTo(22, -91, 27, -48);
      ctx.lineTo(18, -20);
      ctx.quadraticCurveTo(0, -14, -18, -20);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#c8ad78";
      ctx.beginPath();
      ctx.moveTo(-16, -75);
      ctx.quadraticCurveTo(0, -95, 18, -75);
      ctx.quadraticCurveTo(8, -57, 0, -53);
      ctx.quadraticCurveTo(-9, -58, -16, -75);
      ctx.fill();

      ctx.fillStyle = "#2c241c";
      ctx.beginPath();
      ctx.arc(4, -72, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#a67c52";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(18, -57);
      ctx.lineTo(35, -42);
      ctx.stroke();

      ctx.strokeStyle = "#6e3f25";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(34, -43);
      ctx.quadraticCurveTo(49, -58, 52, -72);
      ctx.stroke();

      ctx.fillStyle = "#e8e1c8";
      ctx.beginPath();
      ctx.moveTo(51, -73);
      ctx.quadraticCurveTo(56, -79, 58, -70);
      ctx.quadraticCurveTo(55, -64, 50, -68);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Player = Player;
})();
