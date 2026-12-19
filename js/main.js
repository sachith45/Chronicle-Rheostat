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
  let lives = 3;
  let previousTime = performance.now();
  let fpsElapsed = 0;
  let fpsFrames = 0;
  let previousState = states.state;
  let screenFade = 0;

  function startLevel(level) {
    if (level > unlocked) return;
    selectedLevel = level;
    lives = 3;
    if (game.loadLevel(level)) states.set(States.PLAYING);
  }

  function restartAttempt() {
    game.effects.fail();
    if (selectedLevel === 3 && lives > 1) {
      lives -= 1;
      game.respawnAtCheckpoint();
      return;
    }
    lives -= 1;
    if (lives <= 0) {
      states.set(States.GAME_OVER);
    } else {
      game.resetLevel();
    }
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
    ui.text(ctx, "Restart Game Over", 410, 430, 26);
    ui.text(ctx, "R", 790, 430, 24, "#685640", "right");
    ui.text(ctx, "Near rheostat: E select, Q/R adjust.", 640, 500, 18, "#685640", "center");
    menuButton("Back", 570, () => states.set(States.MAIN_MENU));
  }

  function renderLevelSelect() {
    background();
    ui.manuscriptBorder(ctx);
    heading("Level Select");
    for (let i = 0; i < 5; i++) {
      const card = { x: 120 + i * 208, y: 250, width: 170, height: 230, level: i + 1 };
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
    menuButton("Restart", 370, () => { lives = 3; game.resetLevel(); states.set(States.PLAYING); });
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

  function placeholderHudBox(ctx, x, label) {
    ctx.fillStyle = "rgba(240,222,182,0.82)";
    ctx.fillRect(x, 72, 110, 42);
    ctx.strokeStyle = "#59402c";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, 73, 108, 40);
    ui.text(ctx, label, x + 55, 94, 13, "#685640", "center");
  }

  function renderHud() {
    ctx.fillStyle = "rgba(53,38,25,0.88)";
    ctx.fillRect(0, 0, config.width, 64);
    ui.text(ctx, game.level.name, 24, 32, 22, "#eadcb9", "left");
    ui.text(ctx, `Lives ${lives}`, 500, 32, 18, "#eadcb9", "left");
    const remaining = game.remainingTime();
    const timerText = remaining == null ? "Untimed" : `${Math.ceil(remaining)}s`;
    ui.text(ctx, `Ink ${timerText}`, 610, 32, 18, remaining != null && remaining <= 10 ? "#df654f" : "#eadcb9", "left");

    ctx.fillStyle = "#c9b98f";
    ctx.fillRect(760, 23, 180, 18);
    ctx.fillStyle = "#7d3027";
    ctx.fillRect(760, 23, 180 * game.progress(), 18);
    ctx.strokeStyle = "#eadcb9";
    ctx.lineWidth = 2;
    ctx.strokeRect(760, 23, 180, 18);

    const pause = { x: 1130, y: 12, width: 65, height: 40 };
    const restart = { x: 1200, y: 12, width: 65, height: 40 };
    if (ui.button(ctx, pause, "Pause", { font: "14px Georgia" }).clicked) states.set(States.PAUSED);
    if (ui.button(ctx, restart, "Reset", { font: "14px Georgia" }).clicked) restartAttempt();

    const selected = game.selectedRheostat();
    placeholderHudBox(ctx, 24, selected ? `Resistance ${Math.round(selected.value)}%` : "Resistance --");
    const conveyors = game.conveyors();
    const conveyorSpeed = conveyors.length ? conveyors.map((item) => Math.abs(item.speed())).reduce((a, b) => a + b, 0) / conveyors.length : 0;
    placeholderHudBox(ctx, 140, `Conveyor ${Math.round(conveyorSpeed)}`);
    const ringsAligned = !game.rings().length || (game.resistanceCombinationMet && game.rings().every((ring) => ring.aligned));
    placeholderHudBox(ctx, 256, ringsAligned ? "SYNCED" : "OUT OF SYNC");
    placeholderHudBox(ctx, 372, remaining == null ? "Untimed" : `${Math.ceil(remaining)}s`);

    const nearestInk = game.inkPlatforms()
      .map((platform) => ({ platform, distance: Math.abs(platform.x - game.player.x) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearestInk) {
      const seconds = nearestInk.platform.remaining();
      placeholderHudBox(ctx, 488, nearestInk.platform.solid ? `Ink ${seconds.toFixed(1)}s` : "Ink restored");
    }
  }

  function completeLevel() {
    if (selectedLevel >= 5) {
      states.set(States.VICTORY);
    } else {
      unlocked = Math.max(unlocked, selectedLevel + 1);
      Save.saveUnlocked(unlocked);
      states.set(States.LEVEL_COMPLETE);
    }
  }

  function updatePlaying(dt) {
    const worldX = ui.pointer.x + game.camera.x;
    const worldY = ui.pointer.y + game.camera.y;
    for (const rheostat of game.rheostats()) {
      rheostat.handlePointer(worldX, worldY, ui.pointer.down, ui.pointer.clicked);
      if (ui.pointer.clicked && rheostat.hitTest(worldX, worldY)) {
        for (const other of game.rheostats()) other.selected = other === rheostat;
      }
    }

    if (input.isPressed("KeyE")) {
      const nearby = game.rheostats()
        .map((rheostat) => ({ rheostat, distance: Math.hypot(rheostat.x - (game.player.x + game.player.width / 2), rheostat.y - (game.player.y + game.player.height / 2)) }))
        .filter((entry) => entry.distance < 180)
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearby) {
        for (const rheostat of game.rheostats()) rheostat.selected = rheostat === nearby.rheostat;
      }
    }

    const selected = game.selectedRheostat();
    if (selected) {
      if (input.isPressed("KeyQ")) selected.adjust(-5);
      if (input.isPressed("KeyR")) selected.adjust(5);
    }

    game.update(dt);
    if (game.touchesExit()) {
      completeLevel();
      return;
    }
    if ((game.remainingTime() != null && game.remainingTime() <= 0) ||
      game.isOutOfPlayArea() || game.touchesHazard() || game.touchesPendulum()) restartAttempt();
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

    if (previousState !== states.state) {
      screenFade = 1;
      previousState = states.state;
    } else {
      screenFade = Math.max(0, screenFade - dt * 2.8);
    }

    ui.beginFrame();
    if (states.is(States.PLAYING) && input.isPressed("Escape")) states.set(States.PAUSED);
    if (states.is(States.PAUSED) && input.isPressed("Escape")) states.set(States.PLAYING);
    if (states.is(States.GAME_OVER) && input.isPressed("KeyR")) startLevel(selectedLevel);

    if (states.is(States.PLAYING)) {
      updatePlaying(dt);
      if (states.is(States.PLAYING)) {
        game.render(ctx);
        renderHud();
      }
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
      renderResult("The Page Falls", "No attempts remain. Press R or restart.", {
        label: "Restart",
        action: () => startLevel(selectedLevel)
      });
    } else if (states.is(States.VICTORY)) {
      renderResult("The Chronicle Ends", "Every chapter has been written.", {
        label: "Play Again",
        action: () => startLevel(1)
      });
    }

    if (screenFade > 0) {
      ctx.fillStyle = `rgba(43,24,15,${screenFade * 0.72})`;
      ctx.fillRect(0, 0, config.width, config.height);
    }

    input.endFrame();
    ui.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
