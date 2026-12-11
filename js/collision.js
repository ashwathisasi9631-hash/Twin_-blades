window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Collision = (function () {
  const TWO_PI = Math.PI * 2;

  function normalizeAngle(angle) {
    let a = angle % TWO_PI;
    if (a > Math.PI) a -= TWO_PI;
    if (a < -Math.PI) a += TWO_PI;
    return a;
  }

  function angleDiff(a, b) {
    return Math.abs(normalizeAngle(a - b));
  }

  function circleIntersectsCircle(x1, y1, r1, x2, y2, r2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const sum = r1 + r2;
    return dx * dx + dy * dy <= sum * sum;
  }

  /**
   * Directional melee arc vs circular sprite hitbox check.
   */
  function bladeHitsCircle(
    originX,
    originY,
    bladeAngle,
    reachMin,
    reachMax,
    halfConeRad,
    targetX,
    targetY,
    targetRadius
  ) {
    const dx = targetX - originX;
    const dy = targetY - originY;
    const dist = Math.hypot(dx, dy);

    if (dist < reachMin - targetRadius || dist > reachMax + targetRadius) {
      return false;
    }

    const targetAngle = Math.atan2(dy, dx);
    const angularSlack = dist > 1 ? Math.asin(Math.min(1, targetRadius / dist)) : Math.PI;
    return angleDiff(bladeAngle, targetAngle) <= halfConeRad + angularSlack * 0.72;
  }

  function directionArrow(angle) {
    const arrows = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
    const norm = ((angle % TWO_PI) + TWO_PI) % TWO_PI;
    const idx = Math.round(norm / (Math.PI / 4)) % 8;
    return arrows[idx];
  }

  return {
    normalizeAngle,
    angleDiff,
    circleIntersectsCircle,
    bladeHitsCircle,
    directionArrow,
  };
})();
