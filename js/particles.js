window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.ParticleSystem = (function () {
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.rings = [];
      this.syncBeams = [];
      this.texts = [];
    }

    clear() {
      this.particles.length = 0;
      this.rings.length = 0;
      this.syncBeams.length = 0;
      this.texts.length = 0;
    }

    spawnBurst(x, y, color, count = 14, speed = 220) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.35 + Math.random() * 0.75);
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2.5 + Math.random() * 4,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
        });
      }
    }

    spawnRing(x, y, maxRadius, color, lineWidth = 4) {
      this.rings.push({
        x,
        y,
        radius: 14,
        maxRadius,
        life: 0.32,
        maxLife: 0.32,
        color,
        lineWidth,
      });
    }

    spawnSyncBeam(x1, y1, x2, y2) {
      this.syncBeams.push({
        x1,
        y1,
        x2,
        y2,
        life: 0.36,
        maxLife: 0.36,
      });
    }

    spawnText(x, y, text, color = "#ffffff", scale = 1) {
      this.texts.push({
        x,
        y,
        vy: -52,
        text,
        color,
        scale,
        life: 0.85,
        maxLife: 0.85,
      });
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.92;
        p.vy *= 0.92;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        const progress = 1 - Math.max(0, r.life / r.maxLife);
        r.radius = 12 + (r.maxRadius - 12) * progress;
        if (r.life <= 0) this.rings.splice(i, 1);
      }

      for (let i = this.syncBeams.length - 1; i >= 0; i--) {
        this.syncBeams[i].life -= dt;
        if (this.syncBeams[i].life <= 0) this.syncBeams.splice(i, 1);
      }

      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.y += t.vy * dt;
        t.vy *= 0.95;
        t.life -= dt;
        if (t.life <= 0) this.texts.splice(i, 1);
      }
    }

    render(ctx) {
      ctx.save();

      for (const r of this.rings) {
        const alpha = Math.max(0, r.life / r.maxLife);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.lineWidth * alpha;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const b of this.syncBeams) {
        const alpha = Math.max(0, b.life / b.maxLife);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 4 * alpha;
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        const mx = (b.x1 + b.x2) * 0.5 + (Math.random() - 0.5) * 14;
        const my = (b.y1 + b.y2) * 0.5 + (Math.random() - 0.5) * 14;
        ctx.lineTo(mx, my);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const t of this.texts) {
        const alpha = Math.min(1, (t.life / t.maxLife) * 1.4);
        ctx.globalAlpha = alpha;
        ctx.font = `800 ${Math.round(16 * t.scale)}px "Segoe UI", sans-serif`;
        ctx.fillStyle = "#04070f";
        ctx.fillText(t.text, t.x + 1.5, t.y + 1.5);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
      }

      ctx.restore();
    }
  }

  return ParticleSystem;
})();
