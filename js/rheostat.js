(function () {
  "use strict";

  class Rheostat {
    constructor(id, x, y, value = 50) {
      this.id = id;
      this.x = x;
      this.y = y;
      this.value = Math.max(0, Math.min(100, value));
      this.selected = false;
      this.dragging = false;
      this.trackWidth = 150;
      this.trackHeight = 18;
    }

    hitTest(worldX, worldY) {
      return worldX >= this.x - 55 && worldX <= this.x + 55 &&
        worldY >= this.y - 58 && worldY <= this.y + 42;
    }

    setValue(value) {
      this.value = Math.max(0, Math.min(100, Number(value)));
    }

    adjust(delta) {
      this.setValue(Math.round((this.value + delta) / 5) * 5);
    }

    handlePointer(worldX, worldY, down, clicked) {
      const inside = this.hitTest(worldX, worldY);
      if (clicked && inside) {
        this.selected = true;
        if (worldY >= this.y + 28) this.dragging = true;
      }
      if (down && this.dragging) {
        const start = this.x - this.trackWidth / 2;
        this.setValue((worldX - start) / this.trackWidth * 100);
      }
      if (!down) this.dragging = false;
    }

    render(ctx) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "18px Georgia";
      ctx.fillStyle = "#352619";
      ctx.fillText(`${Math.round(this.value)}%`, this.x, this.y - 72);

      if (this.closeToCorrect) {
        ctx.shadowColor = "#f6df78";
        ctx.shadowBlur = 14 + Math.sin(performance.now() / 180) * 5;
        ctx.fillStyle = "rgba(246,223,120,0.18)";
        ctx.beginPath();
        ctx.arc(this.x, this.y - 30, 43, 0, Math.PI * 2);
        ctx.fill();
      }

      if (this.selected) {
        ctx.shadowColor = "#f6df78";
        ctx.shadowBlur = 24;
      }
      ctx.fillStyle = "#b98a3c";
      ctx.strokeStyle = "#59402c";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.x, this.y - 30, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#d7c49a";
      ctx.strokeStyle = "#59402c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y - 30, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const start = this.x - this.trackWidth / 2;
      ctx.fillStyle = "#6d5941";
      ctx.fillRect(start, this.y + 25, this.trackWidth, this.trackHeight);
      ctx.strokeStyle = "#352619";
      ctx.strokeRect(start, this.y + 25, this.trackWidth, this.trackHeight);
      ctx.fillStyle = this.selected ? "#f2cf64" : "#a66c42";
      ctx.beginPath();
      ctx.arc(start + this.trackWidth * this.value / 100, this.y + 34, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Rheostat = Rheostat;
})();
