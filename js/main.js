(function () {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const config = window.ChronicleRheostat.config;
  const Game = window.ChronicleRheostat.Game;
  const InputManager = window.ChronicleRheostat.InputManager;
  const input = new InputManager();
  const game = new Game(input);

  let previousTime = performance.now();
  let fpsElapsed = 0;
  let fpsFrames = 0;

  function frame(currentTime) {
    const rawDelta = (currentTime - previousTime) / 1000;
    const dt = Math.min(rawDelta, config.maxDeltaSeconds);
    previousTime = currentTime;

    fpsElapsed += rawDelta;
    fpsFrames += 1;

    if (fpsElapsed >= 0.5) {
      game.setFps(fpsFrames / fpsElapsed);
      fpsElapsed = 0;
      fpsFrames = 0;
    }

    game.update(dt);
    game.render(ctx);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
