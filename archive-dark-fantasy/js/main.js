window.TwinBlades = window.TwinBlades || {};

(function () {
  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    const engine = new window.TwinBlades.GameEngine(canvas);
    window.TwinBlades.game = engine;
    engine.start();
  });
})();
