window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Entities = (function () {
  let nextId = 1;

  function makeId() {
    return nextId++;
  }

  /**
   * Static obstacle (Level 1 Step 1 & Step 2).
   * Positioned at fixed polar coordinates around the warrior.
   */
  function createStaticObstacle({
    cx,
    cy,
    angle,
    distance = 152,
    blade = "left",
    pairId = null,
    hint = "",
    radius = 28,
  }) {
    const x = cx + Math.cos(angle) * distance;
    const y = cy + Math.sin(angle) * distance;
    return {
      id: makeId(),
      kind: "static_obstacle",
      cx,
      cy,
      x,
      y,
      angle,
      distance,
      radius,
      blade, // "left" | "right"
      pairId,
      hint,
      primedTimer: 0,
      primedMax: 1.6,
      shatterOnSingle: pairId === null,
      alive: true,
      pulse: Math.random() * Math.PI * 2,
      wrongFlash: 0,
    };
  }

  /**
   * Dual simultaneous target (Level 2).
   * Moves gently along an orbital arc and must be struck in sync with its partner.
   */
  function createDualTarget({
    cx,
    cy,
    angle,
    distance = 160,
    angularSpeed = 0.35,
    blade = "left",
    pairId,
    radius = 25,
    syncWindow = 1.45,
  }) {
    return {
      id: makeId(),
      kind: "dual_target",
      cx,
      cy,
      x: cx + Math.cos(angle) * distance,
      y: cy + Math.sin(angle) * distance,
      angle,
      distance,
      angularSpeed,
      radius,
      blade,
      pairId,
      primedTimer: 0,
      primedMax: syncWindow,
      shatterOnSingle: false,
      alive: true,
      pulse: Math.random() * Math.PI * 2,
      wrongFlash: 0,
    };
  }

  /**
   * Dynamic hazard (Level 2).
   * Approaches the warrior from outer arena edge; must be intercepted with a directional slash.
   * Polarized hazards ("left" or "right") require the matching blade; neutral ("any") accepts either.
   */
  function createDynamicHazard({
    cx,
    cy,
    angle,
    startDist = 335,
    speed = 105,
    blade = "any",
    swirl = 0,
    telegraph = 0.65,
    radius = 20,
  }) {
    return {
      id: makeId(),
      kind: "dynamic_hazard",
      cx,
      cy,
      angle,
      dist: startDist,
      startDist,
      x: cx + Math.cos(angle) * startDist,
      y: cy + Math.sin(angle) * startDist,
      speed,
      blade, // "any" | "left" | "right"
      swirl,
      telegraph,
      maxTelegraph: telegraph,
      radius,
      alive: true,
      pulse: Math.random() * Math.PI * 2,
      wrongFlash: 0,
    };
  }

  function updateEntity(entity, dt) {
    entity.pulse += dt * 4;
    if (entity.wrongFlash > 0) {
      entity.wrongFlash = Math.max(0, entity.wrongFlash - dt);
    }

    if (entity.kind === "static_obstacle") {
      if (entity.primedTimer > 0) {
        entity.primedTimer = Math.max(0, entity.primedTimer - dt);
      }
      return;
    }

    if (entity.kind === "dual_target") {
      entity.angle += entity.angularSpeed * dt;
      entity.x = entity.cx + Math.cos(entity.angle) * entity.distance;
      entity.y = entity.cy + Math.sin(entity.angle) * entity.distance;
      if (entity.primedTimer > 0) {
        entity.primedTimer = Math.max(0, entity.primedTimer - dt);
      }
      return;
    }

    if (entity.kind === "dynamic_hazard") {
      if (entity.telegraph > 0) {
        entity.telegraph = Math.max(0, entity.telegraph - dt);
        return;
      }
      entity.dist -= entity.speed * dt;
      if (entity.swirl !== 0) {
        entity.angle += entity.swirl * dt;
      }
      entity.x = entity.cx + Math.cos(entity.angle) * entity.dist;
      entity.y = entity.cy + Math.sin(entity.angle) * entity.dist;
    }
  }

  function getBladeColor(blade) {
    if (blade === "left") return { main: "#ff3358", light: "#fda4af", label: "CRIMSON" };
    if (blade === "right") return { main: "#22d3ee", light: "#a5f3fc", label: "AZURE" };
    return { main: "#f59e0b", light: "#fde68a", label: "ANY" };
  }

  function renderPairTethers(ctx, entities) {
    const groups = new Map();
    for (const e of entities) {
      if (!e.alive || !e.pairId) continue;
      if (!groups.has(e.pairId)) groups.set(e.pairId, []);
      groups.get(e.pairId).push(e);
    }

    ctx.save();
    for (const pair of groups.values()) {
      if (pair.length !== 2) continue;
      const [a, b] = pair;
      const eitherPrimed = a.primedTimer > 0 || b.primedTimer > 0;
      ctx.strokeStyle = eitherPrimed ? "rgba(251, 191, 36, 0.85)" : "rgba(148, 163, 184, 0.34)";
      ctx.lineWidth = eitherPrimed ? 3.5 : 2;
      ctx.setLineDash(eitherPrimed ? [] : [8, 8]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function renderEntity(ctx, e) {
    if (!e.alive) return;

    const palette = getBladeColor(e.blade);
    const scalePulse = 1 + Math.sin(e.pulse) * 0.05;

    ctx.save();

    if (e.kind === "dynamic_hazard" && e.telegraph > 0) {
      // Clear trajectory telegraph line before hazard begins moving
      ctx.save();
      ctx.strokeStyle = palette.main;
      ctx.globalAlpha = 0.25 + 0.35 * (1 - e.telegraph / e.maxTelegraph);
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.cx, e.cy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.translate(e.x, e.y);

    if (e.kind === "static_obstacle") {
      const r = e.radius * scalePulse;
      // Outer diamond crystal
      ctx.shadowColor = e.primedTimer > 0 ? "#fbbf24" : palette.main;
      ctx.shadowBlur = e.primedTimer > 0 ? 20 : 14;
      ctx.fillStyle = e.wrongFlash > 0 ? "#ffffff" : "#0f172a";
      ctx.strokeStyle = e.primedTimer > 0 ? "#fde047" : palette.main;
      ctx.lineWidth = 3.5;

      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.88, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.88, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crystal core
      ctx.fillStyle = palette.main;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
      ctx.fill();

      // Sync countdown ring if paired & primed
      if (e.primedTimer > 0) {
        const frac = e.primedTimer / e.primedMax;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
      }

      // Key hint label for Level 1 clarity
      if (e.hint) {
        ctx.shadowBlur = 0;
        ctx.font = '800 12px "Segoe UI", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = palette.light;
        ctx.fillText(e.hint, 0, r + 18);
      }
    } else if (e.kind === "dual_target") {
      const r = e.radius * scalePulse;
      ctx.shadowColor = e.primedTimer > 0 ? "#fde047" : palette.main;
      ctx.shadowBlur = 16;

      // Rotating octagonal target ring
      ctx.fillStyle = e.wrongFlash > 0 ? "#ffffff" : "#111827";
      ctx.strokeStyle = e.primedTimer > 0 ? "#fde047" : palette.main;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = palette.main;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      ctx.fill();

      if (e.primedTimer > 0) {
        const frac = e.primedTimer / e.primedMax;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
      }
    } else if (e.kind === "dynamic_hazard") {
      const r = e.radius * scalePulse;
      const rot = e.pulse * 1.4;
      ctx.shadowColor = palette.main;
      ctx.shadowBlur = 14;

      // Spiked hazard star
      ctx.save();
      ctx.rotate(rot);
      ctx.fillStyle = e.wrongFlash > 0 ? "#ffffff" : "#1e1b2e";
      ctx.strokeStyle = palette.main;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const spikes = 6;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? r : r * 0.56;
        const a = (i * Math.PI) / spikes;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = palette.main;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  return {
    createStaticObstacle,
    createDualTarget,
    createDynamicHazard,
    updateEntity,
    renderPairTethers,
    renderEntity,
  };
})();
