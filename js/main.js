window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) return;
  const engine = new window.TwinBlades.GameEngine(canvas);
  engine.start();
});
