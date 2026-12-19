(function () {
  "use strict";

  const preventedCodes = new Set([
    "Space",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown"
  ]);

  class InputManager {
    constructor() {
      this.downKeys = new Set();
      this.pressedKeys = new Set();

      window.addEventListener("keydown", (event) => {
        if (preventedCodes.has(event.code)) {
          event.preventDefault();
        }

        if (!this.downKeys.has(event.code)) {
          this.pressedKeys.add(event.code);
        }
        this.downKeys.add(event.code);
      });

      window.addEventListener("keyup", (event) => {
        if (preventedCodes.has(event.code)) {
          event.preventDefault();
        }
        this.downKeys.delete(event.code);
      });

      window.addEventListener("blur", () => this.clear());
    }

    isDown(...codes) {
      return codes.some((code) => this.downKeys.has(code));
    }

    isPressed(...codes) {
      return codes.some((code) => this.pressedKeys.has(code));
    }

    actionDown(action) {
      if (action === "left") return this.isDown("KeyA", "ArrowLeft");
      if (action === "right") return this.isDown("KeyD", "ArrowRight");
      if (action === "jump") return this.isDown("KeyW", "ArrowUp", "Space");
      return false;
    }

    actionPressed(action) {
      if (action === "left") return this.isPressed("KeyA", "ArrowLeft");
      if (action === "right") return this.isPressed("KeyD", "ArrowRight");
      if (action === "jump") return this.isPressed("KeyW", "ArrowUp", "Space");
      return false;
    }

    endFrame() {
      this.pressedKeys.clear();
    }

    clear() {
      this.downKeys.clear();
      this.pressedKeys.clear();
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.InputManager = InputManager;
})();
