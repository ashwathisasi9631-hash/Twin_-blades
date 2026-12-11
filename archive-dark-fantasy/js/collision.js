window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Collision = {
  rectsOverlap(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  },

  circleRectOverlap(cx, cy, radius, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= radius * radius;
  },

  resolveHorizontal(entity, platforms, worldWidth) {
    entity.x += entity.vx * entity._dt;
    if (entity.x < 12) {
      entity.x = 12;
      entity.vx = 0;
    }
    if (entity.x + entity.width > worldWidth - 12) {
      entity.x = worldWidth - 12 - entity.width;
      entity.vx = 0;
    }

    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (!p.solid) continue;
      if (this.rectsOverlap(entity, p)) {
        if (entity.vx > 0) {
          entity.x = p.x - entity.width;
        } else if (entity.vx < 0) {
          entity.x = p.x + p.width;
        }
        entity.vx = 0;
      }
    }
  },

  resolveVertical(entity, platforms, groundY) {
    const prevBottom = entity.y + entity.height;
    entity.y += entity.vy * entity._dt;
    entity.onGround = false;

    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (entity.x + entity.width <= p.x + 4 || entity.x >= p.x + p.width - 4) {
        continue;
      }
      // One-way upper platforms (non-solid) vs solid blocks
      if (entity.vy >= 0 && prevBottom <= p.y + 10 && entity.y + entity.height >= p.y) {
        entity.y = p.y - entity.height;
        entity.vy = 0;
        entity.onGround = true;
      } else if (p.solid && entity.vy < 0 && this.rectsOverlap(entity, p)) {
        entity.y = p.y + p.height;
        entity.vy = 0;
      }
    }

    if (entity.y + entity.height >= groundY) {
      entity.y = groundY - entity.height;
      entity.vy = 0;
      entity.onGround = true;
    }
  },

  getMeleeHitbox(entity, reach, height, offsetY = 0) {
    const w = reach;
    const h = height;
    const x =
      entity.facing >= 0
        ? entity.x + entity.width * 0.45
        : entity.x + entity.width * 0.55 - w;
    const y = entity.y + entity.height * 0.5 - h * 0.5 + offsetY;
    return { x, y, width: w, height: h };
  },
};
