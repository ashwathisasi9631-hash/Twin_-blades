window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Player = (function () {
  /**
   * Twin Blades Sentinel with two independently controlled attack directions.
   */
  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.radius = 28;
      this.maxHp = 5;
      this.hp = this.maxHp;
      this.invulnTimer = 0;

      this.reachMin = 30;
      this.reachMax = 215;
      this.halfCone = 0.56; // ~64 deg total arc per blade

      this.leftBlade = this._createBladeState("left", Math.PI, "#ff3358", "#ff99ac");
      this.rightBlade = this._createBladeState("right", 0, "#22d3ee", "#cffafe");

      this.slashDuration = 0.16;
      this.slashCooldown = 0.24;
      this.holdRepeatCooldown = 0.28;
      this.pulseTime = 0;
    }

    _createBladeState(side, initialAngle, primaryColor, highlightColor) {
      return {
        side,
        angle: initialAngle,
        visualAngle: initialAngle,
        slashTimer: 0,
        cooldownTimer: 0,
        holdTimer: 0,
        swingDir: 1,
        slashId: 0,
        hitTargets: new Set(),
        primaryColor,
        highlightColor,
      };
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.hp = this.maxHp;
      this.invulnTimer = 0;
      this.leftBlade = this._createBladeState("left", Math.PI, "#ff3358", "#ff99ac");
      this.rightBlade = this._createBladeState("right", 0, "#22d3ee", "#cffafe");
    }

    takeDamage(amount = 1) {
      if (this.invulnTimer > 0 || this.hp <= 0) return false;
      this.hp = Math.max(0, this.hp - amount);
      this.invulnTimer = 0.85;
      return true;
    }

    update(dt, inputState, audio) {
      this.pulseTime += dt;
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

      this._updateBlade(
        this.leftBlade,
        dt,
        inputState.leftAngle,
        inputState.left,
        inputState.leftHeld,
        audio
      );
      this._updateBlade(
        this.rightBlade,
        dt,
        inputState.rightAngle,
        inputState.right,
        inputState.rightHeld,
        audio
      );
    }

    _updateBlade(blade, dt, targetAngle, triggered, held, audio) {
      blade.angle = targetAngle;

      // Smoothly interpolate visual angle across shortest arc
      let diff = blade.angle - blade.visualAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      blade.visualAngle += diff * Math.min(1, dt * 24);

      if (blade.slashTimer > 0) {
        blade.slashTimer = Math.max(0, blade.slashTimer - dt);
      }
      if (blade.cooldownTimer > 0) {
        blade.cooldownTimer = Math.max(0, blade.cooldownTimer - dt);
      }

      if (held) {
        blade.holdTimer += dt;
      } else {
        blade.holdTimer = 0;
      }

      const shouldAutoRepeat = held && blade.holdTimer >= this.holdRepeatCooldown && blade.cooldownTimer <= 0;

      if ((triggered || shouldAutoRepeat) && blade.cooldownTimer <= 0) {
        blade.slashTimer = this.slashDuration;
        blade.cooldownTimer = this.slashCooldown;
        blade.holdTimer = 0;
        blade.swingDir *= -1;
        blade.slashId += 1;
        blade.hitTargets.clear();
        if (audio) audio.playSlash(blade.side);
      }
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Subtle arena pedestal glow beneath warrior
      const ringPulse = 38 + Math.sin(this.pulseTime * 3) * 2.5;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ringPulse, 0, Math.PI * 2);
      ctx.stroke();

      // Aiming rings & directional chevrons for both blades
      this._renderAimGuide(ctx, this.leftBlade);
      this._renderAimGuide(ctx, this.rightBlade);

      // Active slash crescent arcs
      this._renderSlashArc(ctx, this.leftBlade);
      this._renderSlashArc(ctx, this.rightBlade);

      // Warrior sprite (flashes during brief invulnerability)
      const flicker = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0;
      if (!flicker) {
        this._renderWarriorBody(ctx);
      }

      // Independent held blade sprites
      this._renderBladeSprite(ctx, this.leftBlade, -10);
      this._renderBladeSprite(ctx, this.rightBlade, 10);

      ctx.restore();
    }

    _renderAimGuide(ctx, blade) {
      ctx.save();
      ctx.rotate(blade.visualAngle);

      // Faint directional lane ray
      const grad = ctx.createLinearGradient(34, 0, this.reachMax, 0);
      grad.addColorStop(0, blade.primaryColor);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = blade.slashTimer > 0 ? 0.45 : 0.2;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(36, 0);
      ctx.lineTo(this.reachMax - 12, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      // Directional chevron pointer at reach tip
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = blade.primaryColor;
      ctx.beginPath();
      ctx.moveTo(this.reachMax - 4, 0);
      ctx.lineTo(this.reachMax - 16, -7);
      ctx.lineTo(this.reachMax - 12, 0);
      ctx.lineTo(this.reachMax - 16, 7);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    _renderSlashArc(ctx, blade) {
      if (blade.slashTimer <= 0) return;
      const t = blade.slashTimer / this.slashDuration;

      ctx.save();
      ctx.rotate(blade.angle);
      ctx.globalAlpha = Math.min(1, t * 1.15);

      const outerR = this.reachMax;
      const innerR = 64;

      ctx.shadowColor = blade.primaryColor;
      ctx.shadowBlur = 18;
      ctx.fillStyle = blade.primaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, -this.halfCone, this.halfCone);
      ctx.arc(0, 0, innerR, this.halfCone, -this.halfCone, true);
      ctx.closePath();
      ctx.fill();

      // Bright edge highlight
      ctx.strokeStyle = blade.highlightColor;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, outerR - 3, -this.halfCone * 0.9, this.halfCone * 0.9);
      ctx.stroke();

      ctx.restore();
    }

    _renderBladeSprite(ctx, blade, offsetSign) {
      ctx.save();
      const slashSweep =
        blade.slashTimer > 0
          ? (1 - blade.slashTimer / this.slashDuration - 0.5) * 1.1 * blade.swingDir
          : 0;
      ctx.rotate(blade.visualAngle + slashSweep);

      // Blade hilt & glowing energy edge
      const hiltDist = 26;
      const tipDist = 76;

      ctx.translate(0, offsetSign > 0 ? 5 : -5);

      // Hilt
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(hiltDist - 6, -3, 10, 6);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(hiltDist + 2, -6, 4, 12);

      // Blade steel & edge glow
      ctx.shadowColor = blade.primaryColor;
      ctx.shadowBlur = 12;
      ctx.fillStyle = blade.highlightColor;
      ctx.beginPath();
      ctx.moveTo(hiltDist + 6, -4);
      ctx.lineTo(tipDist, 0);
      ctx.lineTo(hiltDist + 6, 4);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = blade.primaryColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    }

    _renderWarriorBody(ctx) {
      // Cloak & armored torso
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Left (Crimson) & Right (Azure) Pauldrons
      ctx.fillStyle = "#ff3358";
      ctx.beginPath();
      ctx.arc(-14, -4, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.arc(14, -4, 8, 0, Math.PI * 2);
      ctx.fill();

      // Helm & glowing core visor
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, -1, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-7, -3, 14, 4);
    }
  }

  return Player;
})();
