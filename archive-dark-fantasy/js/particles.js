window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.ParticleSystem = (function () {
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.slashArcs = [];
      this.lightningBolts = [];
      this.shockwaves = [];
      this.damageNumbers = [];
      this.ambientMotes = [];
    }

    clear() {
      this.particles.length = 0;
      this.slashArcs.length = 0;
      this.lightningBolts.length = 0;
      this.shockwaves.length = 0;
      this.damageNumbers.length = 0;
      this.ambientMotes.length = 0;
    }

    addParticle(opts) {
      this.particles.push({
        x: opts.x,
        y: opts.y,
        vx: opts.vx || 0,
        vy: opts.vy || 0,
        size: opts.size || 4,
        endSize: opts.endSize !== undefined ? opts.endSize : 0.5,
        color: opts.color || "#ff2e55",
        glow: opts.glow || null,
        life: opts.life || 0.4,
        maxLife: opts.life || 0.4,
        gravity: opts.gravity !== undefined ? opts.gravity : 260,
        drag: opts.drag !== undefined ? opts.drag : 0.96,
        shape: opts.shape || "circle", // circle | diamond | line
      });
    }

    addHitBurst(x, y, color = "#ff2e55", count = 14, heavy = false) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (heavy ? 180 : 120) + Math.random() * (heavy ? 320 : 210);
        this.addParticle({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          size: (heavy ? 5.5 : 3.5) + Math.random() * 3,
          endSize: 0.4,
          color: i % 3 === 0 ? "#ffffff" : color,
          glow: color,
          life: 0.22 + Math.random() * 0.25,
          gravity: 340,
          shape: i % 2 === 0 ? "diamond" : "line",
        });
      }
      if (heavy) {
        this.addShockwave(x, y, color, 68, 0.28);
      }
    }

    addSlashArc(opts) {
      this.slashArcs.push({
        x: opts.x,
        y: opts.y,
        radius: opts.radius || 70,
        startAngle: opts.startAngle,
        endAngle: opts.endAngle,
        facing: opts.facing || 1,
        primaryColor: opts.primaryColor || "#ff2e55",
        coreColor: opts.coreColor || "#ffffff",
        thickness: opts.thickness || 14,
        life: opts.life || 0.22,
        maxLife: opts.life || 0.22,
        ringOffset: opts.ringOffset || 0,
      });
    }

    addLightning(x1, y1, x2, y2, color = "#ff2e55", life = 0.18, branches = 2) {
      const buildPoints = (ax, ay, bx, by, segs, disp) => {
        const pts = [{ x: ax, y: ay }];
        for (let i = 1; i < segs; i++) {
          const t = i / segs;
          const nx = ax + (bx - ax) * t + (Math.random() - 0.5) * disp;
          const ny = ay + (by - ay) * t + (Math.random() - 0.5) * disp;
          pts.push({ x: nx, y: ny });
        }
        pts.push({ x: bx, y: by });
        return pts;
      };

      const mainPts = buildPoints(x1, y1, x2, y2, 7, 26);
      const subBranches = [];
      for (let b = 0; b < branches; b++) {
        const anchor = mainPts[1 + Math.floor(Math.random() * (mainPts.length - 2))];
        subBranches.push(
          buildPoints(
            anchor.x,
            anchor.y,
            anchor.x + (Math.random() - 0.5) * 65,
            anchor.y + (Math.random() - 0.5) * 65,
            4,
            14
          )
        );
      }

      this.lightningBolts.push({
        points: mainPts,
        branches: subBranches,
        color,
        life,
        maxLife: life,
      });
    }

    addShockwave(x, y, color = "#ff2e55", maxRadius = 110, life = 0.35, flatY = false) {
      this.shockwaves.push({
        x,
        y,
        color,
        maxRadius,
        life,
        maxLife: life,
        flatY,
      });
    }

    addDamageNumber(x, y, amount, style = "normal") {
      this.damageNumbers.push({
        x: x + (Math.random() - 0.5) * 18,
        y,
        vy: style === "crit" || style === "special" ? -88 : -64,
        text: typeof amount === "number" ? `-${Math.round(amount)}` : String(amount),
        style, // normal | crit | special | heal | playerHit | coin
        life: 0.78,
        maxLife: 0.78,
      });
    }

    addDust(x, y, count = 6, color = "rgba(215, 205, 225, 0.55)") {
      for (let i = 0; i < count; i++) {
        this.addParticle({
          x: x + (Math.random() - 0.5) * 20,
          y,
          vx: (Math.random() - 0.5) * 75,
          vy: -18 - Math.random() * 45,
          size: 4 + Math.random() * 4,
          endSize: 1,
          color,
          life: 0.28 + Math.random() * 0.2,
          gravity: 40,
          shape: "circle",
        });
      }
    }

    spawnAmbientMotes(theme, cameraX, viewWidth, viewHeight) {
      const targetCount = theme === "demon" || theme === "battlefield" ? 36 : 26;
      while (this.ambientMotes.length < targetCount) {
        this.ambientMotes.push({
          x: cameraX + Math.random() * (viewWidth + 160) - 80,
          y: Math.random() * viewHeight,
          vx: theme === "forest" ? -15 + Math.random() * 30 : -22 - Math.random() * 25,
          vy: theme === "demon" || theme === "village" || theme === "battlefield"
            ? -22 - Math.random() * 35
            : 6 + Math.random() * 14,
          size: 1.5 + Math.random() * 2.8,
          alpha: 0.2 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          theme,
        });
      }
    }

    update(dt, cameraX, viewWidth, viewHeight, theme) {
      // Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      // Slash arcs
      for (let i = this.slashArcs.length - 1; i >= 0; i--) {
        this.slashArcs[i].life -= dt;
        if (this.slashArcs[i].life <= 0) this.slashArcs.splice(i, 1);
      }

      // Lightning
      for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
        this.lightningBolts[i].life -= dt;
        if (this.lightningBolts[i].life <= 0) this.lightningBolts.splice(i, 1);
      }

      // Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        this.shockwaves[i].life -= dt;
        if (this.shockwaves[i].life <= 0) this.shockwaves.splice(i, 1);
      }

      // Floating numbers
      for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
        const d = this.damageNumbers[i];
        d.life -= dt;
        if (d.life <= 0) {
          this.damageNumbers.splice(i, 1);
          continue;
        }
        d.y += d.vy * dt;
        d.vy *= 0.94;
      }

      // Ambient motes
      this.spawnAmbientMotes(theme, cameraX, viewWidth, viewHeight);
      for (let i = this.ambientMotes.length - 1; i >= 0; i--) {
        const m = this.ambientMotes[i];
        m.phase += dt * 2.4;
        m.x += (m.vx + Math.sin(m.phase) * 14) * dt;
        m.y += m.vy * dt;
        if (
          m.x < cameraX - 120 ||
          m.x > cameraX + viewWidth + 140 ||
          m.y < -40 ||
          m.y > viewHeight + 40
        ) {
          this.ambientMotes.splice(i, 1);
        }
      }
    }

    renderAmbient(ctx) {
      ctx.save();
      for (let i = 0; i < this.ambientMotes.length; i++) {
        const m = this.ambientMotes[i];
        const flicker = 0.65 + 0.35 * Math.sin(m.phase * 1.7);
        ctx.globalAlpha = m.alpha * flicker;
        if (m.theme === "forest") {
          ctx.fillStyle = i % 3 === 0 ? "#f43f5e" : "#cbd5e1";
        } else if (m.theme === "castle") {
          ctx.fillStyle = i % 2 === 0 ? "#ff2e55" : "#a855f7";
        } else {
          ctx.fillStyle = i % 3 === 0 ? "#fbbf24" : "#ff3b5c";
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    renderEffects(ctx) {
      ctx.save();

      // Shockwaves
      for (let i = 0; i < this.shockwaves.length; i++) {
        const s = this.shockwaves[i];
        const t = 1 - s.life / s.maxLife;
        const r = 10 + (s.maxRadius - 10) * (1 - Math.pow(1 - t, 2));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(1.5, 6 * (1 - t));
        ctx.beginPath();
        if (s.flatY) {
          ctx.ellipse(s.x, s.y, r, r * 0.28, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Slash Arcs
      for (let i = 0; i < this.slashArcs.length; i++) {
        const a = this.slashArcs[i];
        const ratio = a.life / a.maxLife;
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.scale(a.facing, 1);
        ctx.globalAlpha = Math.min(1, ratio * 1.4);

        // Outer glow arc
        ctx.strokeStyle = a.primaryColor;
        ctx.lineWidth = a.thickness * ratio;
        ctx.lineCap = "round";
        ctx.shadowColor = a.primaryColor;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(0, 0, a.radius, a.startAngle, a.endAngle);
        ctx.stroke();

        // Crisp white-hot core
        ctx.strokeStyle = a.coreColor;
        ctx.lineWidth = Math.max(1.5, a.thickness * 0.38 * ratio);
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, 0, a.radius + 2, a.startAngle + 0.08, a.endAngle - 0.08);
        ctx.stroke();

        ctx.restore();
      }

      // Red Lightning Bolts
      for (let i = 0; i < this.lightningBolts.length; i++) {
        const b = this.lightningBolts[i];
        const alpha = b.life / b.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        const drawPoly = (pts, width, stroke, blur) => {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = width;
          ctx.shadowColor = b.color;
          ctx.shadowBlur = blur;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let j = 1; j < pts.length; j++) {
            ctx.lineTo(pts[j].x, pts[j].y);
          }
          ctx.stroke();
        };

        drawPoly(b.points, 5 * alpha + 1.5, b.color, 16);
        drawPoly(b.points, 1.8 * alpha + 0.5, "#ffffff", 4);
        for (let k = 0; k < b.branches.length; k++) {
          drawPoly(b.branches[k], 2.2 * alpha + 0.6, b.color, 10);
          drawPoly(b.branches[k], 0.9, "#ffffff", 2);
        }
        ctx.restore();
      }

      // Particles
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const ratio = p.life / p.maxLife;
        const size = p.endSize + (p.size - p.endSize) * ratio;
        ctx.save();
        ctx.globalAlpha = Math.min(1, ratio * 1.2);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        if (p.glow) {
          ctx.shadowColor = p.glow;
          ctx.shadowBlur = 8;
        }
        if (p.shape === "diamond") {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx));
          ctx.beginPath();
          ctx.moveTo(size * 1.5, 0);
          ctx.lineTo(0, size * 0.65);
          ctx.lineTo(-size * 1.5, 0);
          ctx.lineTo(0, -size * 0.65);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === "line") {
          ctx.lineWidth = Math.max(1.2, size * 0.5);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Damage & Reward Numbers
      for (let i = 0; i < this.damageNumbers.length; i++) {
        const d = this.damageNumbers[i];
        const alpha = Math.min(1, (d.life / d.maxLife) * 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.textAlign = "center";
        let fontSize = 17;
        let fill = "#ffffff";
        if (d.style === "crit") {
          fontSize = 22;
          fill = "#ff4d6d";
        } else if (d.style === "special") {
          fontSize = 25;
          fill = "#fda4af";
        } else if (d.style === "playerHit") {
          fontSize = 19;
          fill = "#ef4444";
        } else if (d.style === "coin") {
          fontSize = 16;
          fill = "#fbbf24";
        } else if (d.style === "heal") {
          fontSize = 17;
          fill = "#4ade80";
        }
        ctx.font = `900 ${fontSize}px "Segoe UI", sans-serif`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#07050a";
        ctx.strokeText(d.text, d.x, d.y);
        ctx.fillStyle = fill;
        ctx.fillText(d.text, d.x, d.y);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  return ParticleSystem;
})();
