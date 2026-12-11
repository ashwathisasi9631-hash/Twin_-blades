(function () {
  const results = [];
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message || "Assertion failed");
    }
  }

  function assertClose(actual, expected, eps, message) {
    if (Math.abs(actual - expected) > eps) {
      throw new Error(`${message || "Expected close"}: got ${actual}, expected ${expected}`);
    }
  }

  function test(name, fn) {
    try {
      fn();
      passed += 1;
      results.push(`PASS: ${name}`);
    } catch (err) {
      failed += 1;
      results.push(`FAIL: ${name} -> ${err.message}`);
    }
  }

  const { Collision, Entities, Levels, Player, InputManager } = window.TwinBlades;

  test("Collision.normalizeAngle wraps angles into [-PI, PI]", () => {
    assertClose(Collision.normalizeAngle(Math.PI * 3), Math.PI, 1e-6);
    assertClose(Collision.normalizeAngle(-Math.PI * 3), -Math.PI, 1e-6);
    assertClose(Collision.normalizeAngle(0), 0, 1e-6);
  });

  test("Collision.bladeHitsCircle hits target inside directional cone and reach", () => {
    const hit = Collision.bladeHitsCircle(640, 400, 0, 30, 215, 0.56, 795, 400, 28);
    assert(hit === true, "Target directly ahead should be hit");

    const missBack = Collision.bladeHitsCircle(640, 400, 0, 30, 215, 0.56, 485, 400, 28);
    assert(missBack === false, "Target behind blade should not be hit");

    const missFar = Collision.bladeHitsCircle(640, 400, 0, 30, 215, 0.56, 950, 400, 28);
    assert(missFar === false, "Target beyond reachMax should not be hit");

    const wrapHit = Collision.bladeHitsCircle(640, 400, -Math.PI, 30, 215, 0.56, 485, 400, 28);
    assert(wrapHit === true, "Wrap-around angle -PI vs +PI should connect");

    const closeHit = Collision.bladeHitsCircle(640, 400, 0, 30, 215, 0.56, 645, 400, 20);
    assert(closeHit === true, "Overlapping close target should connect");

    assert(Collision.normalizeAngle(NaN) === 0, "Non-finite angle normalizes safely to 0");
  });

  test("Collision.directionArrow maps 8 cardinal/diagonal directions", () => {
    assert(Collision.directionArrow(0) === "→", "0 rad should map to →");
    assert(Collision.directionArrow(Math.PI) === "←", "PI rad should map to ←");
    assert(Collision.directionArrow(-Math.PI / 2) === "↑", "-PI/2 rad should map to ↑");
    assert(Collision.directionArrow(Math.PI / 2) === "↓", "PI/2 rad should map to ↓");
  });

  test("Entities creates static obstacles, dual targets, and dynamic hazards", () => {
    const obs = Entities.createStaticObstacle({ cx: 640, cy: 400, angle: 0, blade: "right" });
    assert(obs.kind === "static_obstacle" && obs.shatterOnSingle === true, "Unpaired obstacle shatters on single");

    const target = Entities.createDualTarget({ cx: 640, cy: 400, angle: Math.PI, blade: "left", pairId: "p1" });
    assert(target.kind === "dual_target" && target.shatterOnSingle === false, "Dual target requires sync");

    const haz = Entities.createDynamicHazard({ cx: 640, cy: 400, angle: 0, blade: "any" });
    assert(haz.kind === "dynamic_hazard" && haz.alive === true, "Dynamic hazard initialized");
  });

  test("Levels provides Level 1 two-step layout and Level 2 waves", () => {
    const l1 = Levels.getLevel(1);
    const l2 = Levels.getLevel(2);
    assert(l1.steps.length === 2, "Level 1 must have 2 steps");
    assert(l2.waves.length >= 3, "Level 2 must have at least 3 waves");
  });

  test("Player triggers independent left and right slashes", () => {
    const player = new Player(640, 400);
    player.update(0.016, {
      left: true,
      right: false,
      leftHeld: false,
      rightHeld: false,
      leftAngle: Math.PI,
      rightAngle: 0,
    });
    assert(player.leftBlade.slashTimer > 0, "Left blade should be slashing");
    assert(player.rightBlade.slashTimer === 0, "Right blade should remain idle");
  });

  test("InputManager initializes independent blade angles", () => {
    const canvas = document.getElementById("test-canvas");
    const input = new InputManager(canvas, () => ({ x: 640, y: 400 }));
    const state = input.consumeTriggers();
    assertClose(state.leftAngle, Math.PI, 1e-6);
    assertClose(state.rightAngle, 0, 1e-6);
  });

  const out = document.getElementById("test-results");
  const summary = `SUMMARY: ${passed} passed, ${failed} failed`;
  out.textContent = `${summary}\n${results.join("\n")}`;
  out.dataset.failed = String(failed);
})();
