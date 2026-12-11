window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Levels = (function () {
  const deg = (d) => (d * Math.PI) / 180;

  /**
   * Two playable levels aligned with the Action G0313 Core specification:
   * - Level 1: Two-step layout teaching independent control against static obstacles.
   * - Level 2: Dual simultaneous targets & dynamic hazards requiring directional precision.
   */
  const LEVEL_CONFIGS = {
    1: {
      id: 1,
      name: "Static Sanctum",
      timeLimit: 90,
      steps: [
        {
          stepLabel: "STEP 1 / 2",
          objective: "Strike Crimson Obstacles (WASD / LMB) & Azure Obstacles (Arrows / RMB) independently",
          type: "static_single",
          spawns: [
            { angle: deg(180), distance: 155, blade: "left", hint: "CRIMSON · A / LMB" },
            { angle: deg(0), distance: 155, blade: "right", hint: "AZURE · → / RMB" },
            { angle: deg(-90), distance: 155, blade: "left", hint: "CRIMSON · W / LMB" },
            { angle: deg(90), distance: 155, blade: "right", hint: "AZURE · ↓ / RMB" },
          ],
        },
        {
          stepLabel: "STEP 2 / 2",
          objective: "Break the Paired Static Obstacles at two independent angles together!",
          type: "static_pairs",
          pairs: [
            {
              pairId: "l1-pair-1",
              left: { angle: deg(-90), distance: 155, hint: "W / LMB" },
              right: { angle: deg(0), distance: 155, hint: "→ / RMB" },
            },
            {
              pairId: "l1-pair-2",
              left: { angle: deg(135), distance: 162, hint: "S+A / LMB" },
              right: { angle: deg(-45), distance: 162, hint: "↑+→ / RMB" },
            },
            {
              pairId: "l1-pair-3",
              left: { angle: deg(-135), distance: 162, hint: "W+A / LMB" },
              right: { angle: deg(90), distance: 155, hint: "↓ / RMB" },
            },
          ],
        },
      ],
    },
    2: {
      id: 2,
      name: "Astral Crossfire",
      timeLimit: 95,
      waves: [
        {
          stepLabel: "WAVE 1 / 3",
          objective: "Shatter Dual Simultaneous Targets & parry incoming Dynamic Hazards!",
          dualPairs: [
            {
              pairId: "l2-w1-p1",
              left: { angle: deg(180), distance: 162, angularSpeed: 0.25 },
              right: { angle: deg(0), distance: 162, angularSpeed: 0.25 },
            },
            {
              pairId: "l2-w1-p2",
              left: { angle: deg(-90), distance: 162, angularSpeed: -0.25 },
              right: { angle: deg(45), distance: 162, angularSpeed: -0.25 },
            },
          ],
          hazards: [
            { delay: 1.2, angle: deg(-45), speed: 95, blade: "any" },
            { delay: 3.4, angle: deg(135), speed: 95, blade: "any" },
            { delay: 5.8, angle: deg(90), speed: 100, blade: "right" },
          ],
        },
        {
          stepLabel: "WAVE 2 / 3",
          objective: "Match Crimson & Azure Dynamic Hazards while syncing Dual Targets!",
          dualPairs: [
            {
              pairId: "l2-w2-p1",
              left: { angle: deg(-135), distance: 166, angularSpeed: 0.35 },
              right: { angle: deg(45), distance: 166, angularSpeed: 0.35 },
            },
            {
              pairId: "l2-w2-p2",
              left: { angle: deg(90), distance: 166, angularSpeed: -0.35 },
              right: { angle: deg(-45), distance: 166, angularSpeed: -0.35 },
            },
          ],
          hazards: [
            { delay: 1.0, angle: deg(180), speed: 105, blade: "left" },
            { delay: 2.5, angle: deg(0), speed: 105, blade: "right" },
            { delay: 4.5, angle: deg(-90), speed: 105, blade: "any", swirl: 0.2 },
            { delay: 6.4, angle: deg(135), speed: 108, blade: "left" },
          ],
        },
        {
          stepLabel: "WAVE 3 / 3",
          objective: "Final Crossfire: Dual Simultaneous Precision under swirling hazards!",
          dualPairs: [
            {
              pairId: "l2-w3-p1",
              left: { angle: deg(0), distance: 166, angularSpeed: 0.4 },
              right: { angle: deg(-135), distance: 166, angularSpeed: 0.4 },
            },
            {
              pairId: "l2-w3-p2",
              left: { angle: deg(-90), distance: 166, angularSpeed: -0.4 },
              right: { angle: deg(90), distance: 166, angularSpeed: -0.4 },
            },
            {
              pairId: "l2-w3-p3",
              left: { angle: deg(135), distance: 166, angularSpeed: 0.38 },
              right: { angle: deg(-45), distance: 166, angularSpeed: 0.38 },
            },
          ],
          hazards: [
            { delay: 1.0, angle: deg(45), speed: 110, blade: "right" },
            { delay: 2.4, angle: deg(-135), speed: 110, blade: "left" },
            { delay: 4.2, angle: deg(0), speed: 115, blade: "any", swirl: -0.22 },
            { delay: 6.0, angle: deg(180), speed: 115, blade: "any", swirl: 0.22 },
            { delay: 7.8, angle: deg(-90), speed: 115, blade: "left" },
          ],
        },
      ],
    },
  };

  function getLevel(id) {
    return LEVEL_CONFIGS[id] || LEVEL_CONFIGS[1];
  }

  return {
    LEVEL_CONFIGS,
    getLevel,
  };
})();
