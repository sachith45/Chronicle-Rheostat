(function () {
  "use strict";

  class Camera {
    constructor(viewWidth, viewHeight, levelWidth, levelHeight) {
      this.x = 0;
      this.y = 0;
      this.viewWidth = viewWidth;
      this.viewHeight = viewHeight;
      this.levelWidth = levelWidth;
      this.levelHeight = levelHeight;
    }

    follow(target, dt) {
      const desiredX = target.x + target.width / 2 - this.viewWidth / 2;
      const desiredY = target.y + target.height / 2 - this.viewHeight / 2;
      const blend = 1 - Math.exp(-6 * dt);
      this.x += (desiredX - this.x) * blend;
      this.y += (desiredY - this.y) * blend;

      const maxX = Math.max(0, this.levelWidth - this.viewWidth);
      const maxY = Math.max(0, this.levelHeight - this.viewHeight);
      this.x = Math.max(0, Math.min(maxX, this.x));
      this.y = Math.max(0, Math.min(maxY, this.y));
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.Camera = Camera;
})();
