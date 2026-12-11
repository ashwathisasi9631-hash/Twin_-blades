window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Collision = (function () {
  const TWO_PI = Math.PI * 2;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizeAngle(angle) {
    if (!Number.isFinite(angle)) return 0;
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
    const sum = Math.max(0, r1 + r2);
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
    const radius = Math.max(0, targetRadius);
    const dx = targetX - originX;
    const dy = targetY - originY;
    const dist = Math.hypot(dx, dy);

    if (dist > reachMax + radius) {
      return false;
    }

    // Allow close-range emergency hits if the target overlaps the blade hilt/origin
    if (dist <= radius) {
      return true;
    }

    if (dist < Math.max(0, reachMin - radius)) {
      return false;
    }

    const targetAngle = Math.atan2(dy, dx);
    const angularSlack = Math.asin(clamp(radius / dist, 0, 1));
    return angleDiff(bladeAngle, targetAngle) <= halfConeRad + angularSlack * 0.72;
  }

  function directionArrow(angle) {
    const arrows = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
    const norm = ((angle % TWO_PI) + TWO_PI) % TWO_PI;
    const idx = Math.round(norm / (Math.PI / 4)) % 8;
    return arrows[idx];
  }

  return {
    clamp,
    normalizeAngle,
    angleDiff,
    circleIntersectsCircle,
    bladeHitsCircle,
    directionArrow,
  };
})();
