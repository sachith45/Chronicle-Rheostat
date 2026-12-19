(function () {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const config = window.ChronicleRheostat.config;
  const Game = window.ChronicleRheostat.Game;
  const InputManager = window.ChronicleRheostat.InputManager;
  const CanvasUI = window.ChronicleRheostat.CanvasUI;
  const States = window.ChronicleRheostat.States;
  const StateManager = window.ChronicleRheostat.StateManager;
  const Save = window.ChronicleRheostat.Save;

  const input = new InputManager();
  const ui = new CanvasUI(canvas);
  const states = new StateManager(States.MAIN_MENU);
  const game = new Game(input);

  let selectedLevel = 1;
  let unlocked = Save.loadUnlocked();
  let previousTime = performance.now();
  let fpsElapsed = 0;
  let fpsFrames = 0;

  function startLevel(level) {
    if (level > unlocked) return;
    selectedLevel = level;
    game.restart();
    states.set(States.PLAYING);
  }

  function background() {
    ctx.fillStyle = config.parchment;
    ctx.fillRect(0, 0, config.width, config.height);
  }

  function heading(title, subtitle) {
    ui.titleIllumination(ctx, 150, 105);
    ui.dropCap(ctx, title.charAt(0), 195, 58);
    ui.text(ctx, title.slice(1), 278, 96, 58, "#352619", "left");
    if (subtitle) ui.text(ctx, subtitle, 640, 154, 18, "#685640", "center");
  }

  function menuButton(label, y, action, enabled = true) {
    const rect = { x: 490, y, width: 300, height: 58 };
    if (ui.button(ctx, rect, label, { enabled }).clicked) action();
  }

  function renderMainMenu() {
    background();
    ui.manuscriptBorder(ctx);
    heading("Chronicle Rheostat", "A Scribe's Journey");
    menuButton("Play", 250, () => startLevel(Math.min(selectedLevel, unlocked)));
    menuButton("Level Select", 330, () => states.set(States.LEVEL_SELECT));
    menuButton("Controls", 410, () => states.set(States.CONTROLS));
  }

  function renderControls() {
    background();
    ui.manuscriptBorder(ctx);
    heading("Controls");
    ui.panel(ctx, { x: 360, y: 210, width: 560, height: 330 });
    ui.text(ctx, "Move", 410, 270, 26);
    ui.text(ctx, "A / D or Left / Right", 790, 270, 24, "#685640", "right");
    ui.text(ctx, "Jump", 410, 330, 26);
    ui.text(ctx, "W, Up, or Space", 790, 330, 24, "#685640", "right");
    ui.text(ctx, "Pause", 410, 390, 26);
    ui.text(ctx, "Escape", 790, 390, 24, "#685640", "right");
    ui.text(ctx, "Hold jump for greater height.", 640, 470, 20, "#685640", "center");
    menuButton("Back", 570, () => states.set(States.MAIN_MENU));
  }

  function renderLevelSelect() {
    background();
    ui.manuscriptBorder(ctx);
    heading("Level Select");
    const cards = [];
    for (let i = 0; i < 5; i++) {
      cards.push({ x: 120 + i * 208, y: 250, width: 170, height: 230, level: i + 1 });
    }
    for (const card of cards) {
      const enabled = card.level <= unlocked;
      ui.panel(ctx, card, enabled ? "rgba(225,207,166,0.96)" : "rgba(150,142,128,0.85)");
      ui.text(ctx, `I`.repeat(card.level), card.x + card.width / 2, card.y + 35, 25, enabled ? "#352619" : "#777065", "center");
      ui.text(ctx, String(card.level), card.x + card.width / 2, card.y + 105, 50, enabled ? "#7d3027" : "#777065", "center");
      ui.text(ctx, enabled ? "Open" : "Locked", card.x + card.width / 2, card.y + 180, 18, enabled ? "#685640" : "#777065", "center");
      if (enabled && ui.contains(card) && ui.pointer.clicked) startLevel(card.level);
    }
    menuButton("Back", 575, () => states.set(States.MAIN_MENU));
  }

  function renderPause() {
    ui.panel(ctx, { x: 390, y: 145, width: 500, height: 430 });
    ui.text(ctx, "Paused", 640, 210, 52, "#352619", "center");
    menuButton("Resume", 290, () => states.set(States.PLAYING));
    menuButton("Restart", 370, () => { game.restart(); states.set(States.PLAYING); });
    menuButton("Main Menu", 450, () => states.set(States.MAIN_MENU));
  }

  function renderResult(title, subtitle, nextAction) {
    background();
    ui.manuscriptBorder(ctx);
    heading(title);
    ui.text(ctx, subtitle, 640, 210, 24, "#685640", "center");
    if (nextAction) menuButton(nextAction.label, 300, nextAction.action);
    menuButton("Level Select", 380, () => states.set(States.LEVEL_SELECT));
    menuButton("Main Menu", 460, () => states.set(States.MAIN_MENU));
  }

  function updatePlaying(dt) {
    game.update(dt);
    const status = game.player.x > config.levelWidth - 75 ? "complete" :
      game.player.y > config.levelHeight + 200 ? "gameover" : null;
    if (status === "complete") {
      if (selectedLevel >= 5) {
        states.set(States.VICTORY);
      } else {
        unlocked = Math.max(unlocked, selectedLevel + 1);
        Save.saveUnlocked(unlocked);
        states.set(States.LEVEL_COMPLETE);
      }
    } else if (status === "gameover") {
      states.set(States.GAME_OVER);
    }
  }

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

    ui.beginFrame();
    if (states.is(States.PLAYING) && input.isPressed("Escape")) states.set(States.PAUSED);
    if (states.is(States.PAUSED) && input.isPressed("Escape")) states.set(States.PLAYING);

    if (states.is(States.PLAYING)) {
      updatePlaying(dt);
      if (states.is(States.PLAYING)) game.render(ctx);
    } else if (states.is(States.PAUSED)) {
      game.render(ctx);
      ctx.fillStyle = "rgba(43,24,15,0.55)";
      ctx.fillRect(0, 0, config.width, config.height);
      renderPause();
    } else if (states.is(States.MAIN_MENU)) {
      renderMainMenu();
    } else if (states.is(States.LEVEL_SELECT)) {
      renderLevelSelect();
    } else if (states.is(States.CONTROLS)) {
      renderControls();
    } else if (states.is(States.LEVEL_COMPLETE)) {
      renderResult("Chapter Complete", `Level ${selectedLevel} is complete.`, {
        label: "Next Level",
        action: () => startLevel(Math.min(selectedLevel + 1, 5))
      });
    } else if (states.is(States.GAME_OVER)) {
      renderResult("The Page Falls", "The scribe has lost the path.", {
        label: "Retry",
        action: () => startLevel(selectedLevel)
      });
    } else if (states.is(States.VICTORY)) {
      renderResult("The Chronicle Ends", "Every chapter has been written.", {
        label: "Play Again",
        action: () => startLevel(1)
      });
    }

    input.endFrame();
    ui.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
