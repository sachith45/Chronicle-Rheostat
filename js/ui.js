(function () {
  "use strict";

  class CanvasUI {
    constructor(canvas) {
      this.canvas = canvas;
      this.pointer = { x: -100, y: -100, clicked: false, down: false };
      this.hovered = null;

      canvas.addEventListener("mousemove", (event) => this.move(event));
      canvas.addEventListener("mousedown", (event) => {
        this.move(event);
        this.pointer.clicked = true;
        this.pointer.down = true;
      });
      window.addEventListener("mouseup", () => { this.pointer.down = false; });
    }

    move(event) {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = (event.clientX - rect.left) * (this.canvas.width / rect.width);
      this.pointer.y = (event.clientY - rect.top) * (this.canvas.height / rect.height);
    }

    beginFrame() {
      // Click state is consumed at the end of the frame.
    }

    endFrame() {
      this.pointer.clicked = false;
    }

    contains(rect) {
      return this.pointer.x >= rect.x && this.pointer.x <= rect.x + rect.width &&
        this.pointer.y >= rect.y && this.pointer.y <= rect.y + rect.height;
    }

    button(ctx, rect, label, options = {}) {
      const hovered = this.contains(rect) && options.enabled !== false;
      const enabled = options.enabled !== false;
      ctx.fillStyle = !enabled ? "#b5a98f" : hovered ? "#77553a" : "#593b29";
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      ctx.strokeStyle = enabled ? "#352619" : "#756d60";
      ctx.lineWidth = 3;
      ctx.strokeRect(rect.x + 1.5, rect.y + 1.5, rect.width - 3, rect.height - 3);
      ctx.fillStyle = enabled ? "#eadcb9" : "#817766";
      ctx.font = options.font || "24px Georgia";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1);
      const clicked = hovered && this.pointer.clicked;
      return { hovered, clicked };
    }

    panel(ctx, rect, fill = "rgba(216,196,154,0.96)") {
      ctx.fillStyle = fill;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      ctx.strokeStyle = "#4b3828";
      ctx.lineWidth = 4;
      ctx.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);
    }

    text(ctx, text, x, y, size = 24, color = "#352619", align = "left") {
      ctx.fillStyle = color;
      ctx.font = `${size}px Georgia`;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y);
    }

    manuscriptBorder(ctx) {
      ctx.save();
      ctx.strokeStyle = "#59402c";
      ctx.lineWidth = 8;
      ctx.strokeRect(18, 18, ctx.canvas.width - 36, ctx.canvas.height - 36);
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, ctx.canvas.width - 60, ctx.canvas.height - 60);
      ctx.fillStyle = "#59402c";
      for (const [x, y] of [[18,18],[ctx.canvas.width-18,18],[18,ctx.canvas.height-18],[ctx.canvas.width-18,ctx.canvas.height-18]]) {
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    titleIllumination(ctx, x, y) {
      ctx.save();
      ctx.strokeStyle = "#8a6a34";
      ctx.fillStyle = "#b98a3c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#59402c";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ctx.moveTo(x + Math.cos(a) * 42, y + Math.sin(a) * 42);
        ctx.lineTo(x + Math.cos(a) * 58, y + Math.sin(a) * 58);
      }
      ctx.stroke();
      ctx.restore();
    }

    dropCap(ctx, letter, x, y) {
      ctx.fillStyle = "#7d3027";
      ctx.font = "86px Georgia";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(letter, x, y);
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.CanvasUI = CanvasUI;
})();
