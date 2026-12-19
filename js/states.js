(function () {
  "use strict";

  const States = Object.freeze({
    MAIN_MENU: "MAIN_MENU",
    LEVEL_SELECT: "LEVEL_SELECT",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY",
    CONTROLS: "CONTROLS"
  });

  class StateManager {
    constructor(initialState) {
      this.state = initialState;
    }

    set(state) {
      if (Object.values(States).includes(state)) this.state = state;
    }

    is(state) {
      return this.state === state;
    }
  }

  window.ChronicleRheostat = window.ChronicleRheostat || {};
  window.ChronicleRheostat.States = States;
  window.ChronicleRheostat.StateManager = StateManager;
})();
