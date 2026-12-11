window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Bosses = (function () {
  const { Collision } = window.TwinBlades;

  class Boss {
    constructor(kind, x, y) {
      this.id = kind === "demon_king" ? 9002 : 9001;
      this.kind = kind; // "mini_boss" | "demon_king"
      this.isBoss = true;

      if (kind === "demon_king") {
        this.name = "VAELGOR, THE DEMON KING";
        this.width = 104;
        this.height = 152;
        this.maxHp = 950;
        this.speed = 135;
        this.scoreValue = 2500;
        this.coinCount = 24;
      } else {
        this.name = "LORD MALAKOR, OBSIDIAN WARDEN";
        this.width = 74;
        this.height = 114;
        this.maxHp = 480;
        this.speed = 148;
        this.scoreValue = 1100;
        this.coinCount = 12;
      }

      this.hp = this.maxHp;
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facing = -1;
      this.onGround = false;

      this.phase = 1;
      this.state = "idle"; // idle | windup | attack | recover | dying
      this.currentPattern = null;
      this.stateTimer = 0.6;
      this.patternIndex = 0;
      this.didHitPlayer = false;
      this.hurtFlash = 0;
      this.deathTimer = 0;
      this.dead = false;
      this.animTime = 0;
      this.telegraphs = []; // { x, y, radius, timer, maxTimer, damage }
      this._dt = 0;
    }

    getPhaseLabel() {
      if (this.kind === "mini_boss") {
        return this.phase === 2 ? "PHASE II — WARDEN'S FURY" : "PHASE I";
      }
      if (this.phase === 3) return "PHASE III — ABYSSAL OVERDRIVE";
      if (this.phase === 2) return "PHASE II — WINGED ASCENSION";
      return "PHASE I — DEMON SOVEREIGN";
    }

    update(dt, player, level, particles, audio, projectiles) {
      this._dt = dt;
      this.animTime += dt;
      if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dt);

      // Update telegraphed ground/lightning strikes
      for (let i = this.telegraphs.length - 1; i >= 0; i--) {
        const tg = this.telegraphs[i];
        tg.timer -= dt;
        if (tg.timer <= 0) {
          particles.addLightning(tg.x, tg.y - 420, tg.x, tg.y, "#ff2e55", 0.25, 3);
          particles.addShockwave(tg.x, tg.y, "#ff2e55", tg.radius, 0.3, true);
          particles.addHitBurst(tg.x, tg.y - 16, "#fbbf24", 12, true);
          audio.playHit(true);

          const pCenterX = player.x + player.width * 0.5;
          const pBottom = player.y + player.height;
          if (Math.abs(pCenterX - tg.x) <= tg.radius && pBottom >= tg.y - 95) {
            player.takeDamage(tg.damage, tg.x, particles, audio);
          }
          this.telegraphs.splice(i, 1);
        }
      }

      if (this.state === "dying") {
        this.deathTimer -= dt;
        if (Math.random() < 0.45) {
          particles.addHitBurst(
            this.x + Math.random() * this.width,
            this.y + Math.random() * this.height,
            "#ff2e55",
            8,
            false
          );
        }
        if (this.deathTimer <= 0) {
          this.dead = true;
        }
        return;
      }

      // Phase Transitions
      const hpRatio = this.hp / this.maxHp;
      if (this.kind === "mini_boss" && this.phase === 1 && hpRatio <= 0.5) {
        this.phase = 2;
        particles.addShockwave(this.x + this.width * 0.5, this.y + this.height * 0.5, "#ff2e55", 170, 0.45);
        audio.playBossRoar();
      } else if (this.kind === "demon_king") {
        if (this.phase === 1 && hpRatio <= 0.66) {
          this.phase = 2;
          particles.addShockwave(this.x + this.width * 0.5, this.y + this.height * 0.5, "#ff2e55", 220, 0.5);
          audio.playBossRoar();
        } else if (this.phase === 2 && hpRatio <= 0.33) {
          this.phase = 3;
          particles.addShockwave(this.x + this.width * 0.5, this.y + this.height * 0.5, "#fbbf24", 260, 0.55);
          audio.playBossRoar();
        }
      }

      const pcx = player.x + player.width * 0.5;
      const bcx = this.x + this.width * 0.5;
      const bcy = this.y + this.height * 0.5;
      const dx = pcx - bcx;
      const absDx = Math.abs(dx);

      if (this.state === "idle") {
        this.facing = dx >= 0 ? 1 : -1;
        this.stateTimer -= dt;
        if (absDx > 105) {
          this.vx = this.facing * (this.speed + (this.phase - 1) * 28);
        } else {
          this.vx *= 0.85;
        }
        if (this.stateTimer <= 0) {
          this._chooseNextAttack(absDx, player, level);
        }
      } else if (this.state === "windup") {
        this.vx *= 0.82;
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this._executeAttack(player, level, particles, audio, projectiles);
        }
      } else if (this.state === "attack") {
        this.stateTimer -= dt;
        this._updateActiveAttack(dt, player, level, particles, audio);
        if (this.stateTimer <= 0) {
          this.state = "recover";
          this.stateTimer = this.kind === "demon_king"
            ? Math.max(0.38, 0.72 - (this.phase - 1) * 0.14)
            : this.phase === 2 ? 0.45 : 0.65;
          this.vx = 0;
        }
      } else if (this.state === "recover") {
        this.vx *= 0.85;
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.state = "idle";
          this.stateTimer = 0.55;
        }
      }

      // Gravity & bounds
      const airbornePattern = this.currentPattern === "meteor_leap" && this.state === "attack";
      if (!airbornePattern) {
        this.vy += 1350 * dt;
      }
      Collision.resolveHorizontal(this, level.platforms, level.worldWidth);
      Collision.resolveVertical(this, level.platforms, level.groundY);
    }

    _chooseNextAttack(absDx, player, level) {
      this.facing = (player.x + player.width * 0.5) >= (this.x + this.width * 0.5) ? 1 : -1;
      this.didHitPlayer = false;

      if (this.kind === "mini_boss") {
        const patterns = absDx < 130
          ? ["halberd_cleave", "shadow_pillars", "dash_thrust"]
          : ["dash_thrust", "shadow_pillars", "halberd_cleave"];
        this.currentPattern = patterns[this.patternIndex % patterns.length];
        this.patternIndex++;
        this.state = "windup";
        this.stateTimer = this.phase === 2 ? 0.42 : 0.55;
      } else {
        let patterns;
        if (this.phase === 1) {
          patterns = absDx < 155
            ? ["hellfire_cleave", "ground_slam", "fireball_volley"]
            : ["fireball_volley", "dash_cleave", "ground_slam"];
        } else if (this.phase === 2) {
          patterns = ["hellfire_cleave", "lightning_barrage", "meteor_leap", "fireball_volley"];
        } else {
          patterns = ["dash_cleave", "lightning_barrage", "hellfire_cleave", "fireball_volley", "meteor_leap"];
        }
        this.currentPattern = patterns[this.patternIndex % patterns.length];
        this.patternIndex++;
        this.state = "windup";
        this.stateTimer = Math.max(0.36, 0.58 - (this.phase - 1) * 0.08);
      }
    }

    _executeAttack(player, level, particles, audio, projectiles) {
      this.state = "attack";
      const bcx = this.x + this.width * 0.5;
      const bcy = this.y + this.height * 0.5;
      const pcx = player.x + player.width * 0.5;
      audio.playEnemyAttack();

      if (this.currentPattern === "halberd_cleave" || this.currentPattern === "hellfire_cleave") {
        this.stateTimer = 0.28;
        this.vx = this.facing * 120;
        particles.addSlashArc({
          x: bcx + this.facing * 32,
          y: bcy - 6,
          radius: this.kind === "demon_king" ? 128 : 96,
          startAngle: -1.4,
          endAngle: 1.4,
          facing: this.facing,
          primaryColor: "#ff2e55",
          coreColor: "#fbbf24",
          thickness: 22,
          life: 0.28,
        });
      } else if (this.currentPattern === "dash_thrust" || this.currentPattern === "dash_cleave") {
        this.stateTimer = 0.36;
        this.vx = this.facing * (this.kind === "demon_king" ? 560 : 490);
        particles.addShockwave(bcx, this.y + this.height - 10, "#ff2e55", 75, 0.25, true);
      } else if (this.currentPattern === "shadow_pillars" || this.currentPattern === "lightning_barrage") {
        this.stateTimer = 0.35;
        const count = this.phase >= 2 ? 4 : 3;
        for (let i = 0; i < count; i++) {
          const offset = (i - (count - 1) * 0.5) * 115;
          const tx = Math.max(70, Math.min(level.worldWidth - 70, pcx + offset));
          this.telegraphs.push({
            x: tx,
            y: level.groundY,
            radius: 44,
            timer: 0.65 + i * 0.1,
            maxTimer: 0.65 + i * 0.1,
            damage: this.kind === "demon_king" ? 24 : 18,
          });
        }
      } else if (this.currentPattern === "ground_slam") {
        this.stateTimer = 0.32;
        particles.addShockwave(bcx, level.groundY, "#ff2e55", 160, 0.38, true);
        audio.playBossRoar();
        // Two fast ground energy waves left and right
        [-1, 1].forEach((dir) => {
          projectiles.push({
            kind: "boss_wave",
            x: bcx + dir * 24,
            y: level.groundY - 42,
            width: 34,
            height: 42,
            vx: dir * 370,
            vy: 0,
            facing: dir,
            damage: 20,
            life: 1.5,
            maxLife: 1.5,
          });
        });
      } else if (this.currentPattern === "fireball_volley") {
        this.stateTimer = 0.3;
        const count = this.phase >= 2 ? 4 : 3;
        for (let i = 0; i < count; i++) {
          const spread = (i - (count - 1) * 0.5) * 0.24;
          const baseAng = Math.atan2(player.y + 30 - bcy, pcx - bcx) + spread;
          projectiles.push({
            kind: "boss_fireball",
            x: bcx + this.facing * 35,
            y: bcy - 18,
            width: 24,
            height: 24,
            vx: Math.cos(baseAng) * 390,
            vy: Math.sin(baseAng) * 390,
            facing: this.facing,
            damage: 18,
            life: 2.2,
            maxLife: 2.2,
          });
        }
      } else if (this.currentPattern === "meteor_leap") {
        this.stateTimer = 0.62;
        this.vy = -520;
        this.vx = Math.max(-440, Math.min(440, (pcx - bcx) * 1.9));
      }
    }

    _updateActiveAttack(dt, player, level, particles, audio) {
      const bcx = this.x + this.width * 0.5;
      if (
        this.currentPattern === "halberd_cleave" ||
        this.currentPattern === "hellfire_cleave" ||
        this.currentPattern === "dash_thrust" ||
        this.currentPattern === "dash_cleave"
      ) {
        if (!this.didHitPlayer) {
          const reach = this.kind === "demon_king" ? 128 : 96;
          const box = Collision.getMeleeHitbox(this, reach, this.height * 0.85, 0);
          if (Collision.rectsOverlap(box, player)) {
            this.didHitPlayer = true;
            player.takeDamage(this.kind === "demon_king" ? 26 : 22, bcx, particles, audio);
          }
        }
      } else if (this.currentPattern === "meteor_leap") {
        this.vy += 1450 * dt;
        if (this.onGround && this.stateTimer < 0.45) {
          this.stateTimer = 0;
          particles.addShockwave(bcx, level.groundY, "#fbbf24", 175, 0.35, true);
          audio.playHit(true);
          if (Math.abs(player.x + player.width * 0.5 - bcx) < 135 && player.y + player.height >= level.groundY - 70) {
            player.takeDamage(25, bcx, particles, audio);
          }
        }
      }
    }

    takeDamage(amount, sourceX, attackInfo, particles, audio) {
      if (this.state === "dying" || this.dead) return false;
      this.hp = Math.max(0, this.hp - amount);
      this.hurtFlash = 0.12;

      const cx = this.x + this.width * 0.5;
      const cy = this.y + this.height * 0.45;
      particles.addHitBurst(cx, cy, attackInfo.isCombo ? "#fbbf24" : "#ff2e55", 14, attackInfo.isCombo);
      particles.addDamageNumber(cx, this.y - 12, amount, attackInfo.type === "special" ? "special" : attackInfo.isCombo ? "crit" : "normal");
      audio.playHit(true);

      if (this.hp <= 0) {
        this.state = "dying";
        this.deathTimer = 1.15;
        this.telegraphs.length = 0;
        particles.addShockwave(cx, cy, "#ff2e55", 240, 0.55);
        audio.playBossRoar();
        return "killed";
      }
      return "hit";
    }

    render(ctx) {
      // Render telegraphed lightning markers on ground
      for (let i = 0; i < this.telegraphs.length; i++) {
        const tg = this.telegraphs[i];
        const ratio = 1 - tg.timer / tg.maxTimer;
        ctx.save();
        ctx.fillStyle = `rgba(255, 46, 85, ${0.18 + ratio * 0.35})`;
        ctx.strokeStyle = "#ff2e55";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(tg.x, tg.y - 2, tg.radius * ratio, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Vertical warning beam
        ctx.globalAlpha = 0.25 + ratio * 0.45;
        ctx.strokeStyle = "#fca5a5";
        ctx.beginPath();
        ctx.moveTo(tg.x, tg.y);
        ctx.lineTo(tg.x, tg.y - 380);
        ctx.stroke();
        ctx.restore();
      }

      const cx = this.x + this.width * 0.5;
      const footY = this.y + this.height;
      const t = this.animTime;

      ctx.save();
      if (this.state === "dying") {
        ctx.globalAlpha = Math.max(0, this.deathTimer / 1.15);
      }

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.beginPath();
      ctx.ellipse(cx, footY + 2, this.width * 0.55, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Windup aura telegraph
      if (this.state === "windup") {
        ctx.save();
        ctx.fillStyle = "rgba(255, 46, 85, 0.28)";
        ctx.beginPath();
        ctx.arc(cx, this.y + this.height * 0.5, this.width * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, footY);
      ctx.scale(this.facing, 1);
      if (this.hurtFlash > 0) ctx.filter = "brightness(2.0)";

      if (this.kind === "demon_king") {
        this._drawDemonKing(ctx, t);
      } else {
        this._drawMiniBoss(ctx, t);
      }

      ctx.restore();
      ctx.restore();
    }

    _drawMiniBoss(ctx, t) {
      const bob = Math.sin(t * 4.5) * 2.5;
      const swing = this.state === "attack" ? 1.15 : this.state === "windup" ? -1.0 : Math.sin(t * 3) * 0.12;
      const capeWave = Math.sin(t * 5) * 6;

      // Flowing tattered crimson-obsidian cape
      ctx.fillStyle = "#4c0519";
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-14, -90 + bob);
      ctx.quadraticCurveTo(-40, -52 + capeWave * 0.4, -46, -6 + capeWave * 0.5);
      ctx.lineTo(-24, -15);
      ctx.lineTo(-10, -4);
      ctx.lineTo(8, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sculpted armored greaves & knee-plates
      const drawGreave = (gx, stride) => {
        ctx.fillStyle = "#181826";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(gx - 7, -38);
        ctx.lineTo(gx + 7, -38);
        ctx.lineTo(gx + 9 + stride, -16);
        ctx.lineTo(gx + 6 + stride, 0);
        ctx.lineTo(gx - 8 + stride, 0);
        ctx.lineTo(gx - 6, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e11d48";
        ctx.beginPath();
        ctx.moveTo(gx + stride, -24);
        ctx.lineTo(gx + 6 + stride, -18);
        ctx.lineTo(gx + stride, -12);
        ctx.lineTo(gx - 5 + stride, -18);
        ctx.closePath();
        ctx.fill();
      };
      drawGreave(-11, -3);
      drawGreave(11, 4);

      // Armored tassets (waist plates)
      ctx.fillStyle = "#1e1b2e";
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-22, -42 + bob);
      ctx.lineTo(22, -42 + bob);
      ctx.lineTo(27, -24);
      ctx.lineTo(6, -28);
      ctx.lineTo(0, -18);
      ctx.lineTo(-6, -28);
      ctx.lineTo(-27, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tapered Dark Plate Cuirass
      const bodyGrad = ctx.createLinearGradient(-26, -92, 26, -38);
      bodyGrad.addColorStop(0, "#334155");
      bodyGrad.addColorStop(0.5, "#11131f");
      bodyGrad.addColorStop(1, "#1e1b2e");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-26, -88 + bob);
      ctx.quadraticCurveTo(0, -96 + bob, 26, -88 + bob);
      ctx.lineTo(17, -40 + bob);
      ctx.lineTo(-17, -40 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Chest rune sigil
      ctx.fillStyle = "#ff2e55";
      ctx.shadowColor = "#ff2e55";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -80 + bob);
      ctx.lineTo(8, -66 + bob);
      ctx.lineTo(0, -52 + bob);
      ctx.lineTo(-8, -66 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Layered Spiked Pauldrons
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 1.4;
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * 12, -88 + bob);
        ctx.quadraticCurveTo(side * 34, -98 + bob, side * 40, -110 + bob);
        ctx.quadraticCurveTo(side * 36, -78 + bob, side * 18, -74 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Ornate Horned Helm
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#e11d48";
      ctx.beginPath();
      ctx.moveTo(-12, -92 + bob);
      ctx.quadraticCurveTo(-14, -112 + bob, 0, -114 + bob);
      ctx.quadraticCurveTo(14, -112 + bob, 13, -92 + bob);
      ctx.lineTo(4, -86 + bob);
      ctx.lineTo(-8, -88 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Curved Ivory Horns
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(-8, -106 + bob);
      ctx.quadraticCurveTo(-24, -120 + bob, -18, -134 + bob);
      ctx.quadraticCurveTo(-14, -118 + bob, -3, -110 + bob);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(7, -106 + bob);
      ctx.quadraticCurveTo(23, -120 + bob, 17, -134 + bob);
      ctx.quadraticCurveTo(13, -118 + bob, 2, -110 + bob);
      ctx.fill();

      // Glowing visor slit
      ctx.fillStyle = "#ff2e55";
      ctx.shadowColor = "#ff2e55";
      ctx.shadowBlur = 12;
      ctx.fillRect(1, -101 + bob, 11, 3.5);
      ctx.shadowBlur = 0;

      // Twin-Edged Shadow Halberd
      ctx.save();
      ctx.translate(15, -68 + bob);
      ctx.rotate(swing);
      ctx.fillStyle = "#94a3b8";
      ctx.strokeStyle = "#09070c";
      ctx.lineWidth = 1.4;
      ctx.fillRect(-18, -2.5, 92, 5);
      ctx.strokeRect(-18, -2.5, 92, 5);

      ctx.fillStyle = "#e11d48";
      ctx.shadowColor = "#ff2e55";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(46, -4);
      ctx.quadraticCurveTo(64, -26, 86, 0);
      ctx.quadraticCurveTo(64, 26, 46, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    _drawDemonKing(ctx, t) {
      const bob = Math.sin(t * 3.8) * 3.5;
      const wingFlap = Math.sin(t * 5.2) * 14;
      const swing = this.state === "attack" ? 1.18 : this.state === "windup" ? -1.1 : Math.sin(t * 2.5) * 0.14;

      // Blazing Segmented Demon Wings
      const wingSpan = this.phase >= 2 ? 1.25 : 0.96;
      ctx.save();
      ctx.scale(wingSpan, wingSpan);
      const wingGrad = ctx.createLinearGradient(-15, -130, -100, -50);
      wingGrad.addColorStop(0, "#5c071c");
      wingGrad.addColorStop(0.6, "#2a0611");
      wingGrad.addColorStop(1, "#9f1239");
      ctx.fillStyle = wingGrad;
      ctx.strokeStyle = "#ff2e55";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -108 + bob);
      ctx.quadraticCurveTo(-55, -168 - wingFlap, -104, -124 - wingFlap * 0.7);
      ctx.quadraticCurveTo(-82, -102 - wingFlap * 0.4, -88, -78);
      ctx.quadraticCurveTo(-62, -74, -56, -54);
      ctx.quadraticCurveTo(-34, -64, -16, -66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Sculpted Digitigrade Demonic Legs
      const drawDemonLeg = (lx, stride) => {
        ctx.fillStyle = "#16070d";
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(lx - 10, -52);
        ctx.lineTo(lx + 10, -52);
        ctx.lineTo(lx + 14 + stride, -26);
        ctx.lineTo(lx + 8 + stride, 0);
        ctx.lineTo(lx - 11 + stride, 0);
        ctx.lineTo(lx - 7, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Knee spike
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(lx + 4 + stride, -30);
        ctx.lineTo(lx + 16 + stride, -36);
        ctx.lineTo(lx + 8 + stride, -22);
        ctx.closePath();
        ctx.fill();
      };
      drawDemonLeg(-15, -4);
      drawDemonLeg(15, 5);

      // Spiked Waist Armor & Crimson Loincloth
      ctx.fillStyle = "#7f0a24";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-24, -54 + bob);
      ctx.lineTo(24, -54 + bob);
      ctx.lineTo(14, -18);
      ctx.lineTo(0, -10);
      ctx.lineTo(-14, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Muscular Tapered Demon Torso
      const armorGrad = ctx.createLinearGradient(-38, -126, 38, -44);
      armorGrad.addColorStop(0, "#3b0718");
      armorGrad.addColorStop(0.5, "#12060b");
      armorGrad.addColorStop(1, "#4c0519");
      ctx.fillStyle = armorGrad;
      ctx.strokeStyle = "#ff2e55";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-40, -118 + bob);
      ctx.quadraticCurveTo(0, -130 + bob, 40, -118 + bob);
      ctx.quadraticCurveTo(32, -82 + bob, 22, -48 + bob);
      ctx.lineTo(-22, -48 + bob);
      ctx.quadraticCurveTo(-32, -82 + bob, -40, -118 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Rib & Molten Furnace Core
      ctx.strokeStyle = "rgba(255, 46, 85, 0.55)";
      ctx.lineWidth = 2;
      for (let r = 0; r < 3; r++) {
        const ry = -96 + r * 12 + bob;
        ctx.beginPath();
        ctx.moveTo(-24 + r * 3, ry);
        ctx.quadraticCurveTo(0, ry + 6, 24 - r * 3, ry);
        ctx.stroke();
      }

      ctx.fillStyle = this.phase === 3 ? "#fbbf24" : "#ff2e55";
      ctx.shadowColor = "#ff2e55";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(0, -106 + bob);
      ctx.lineTo(14, -86 + bob);
      ctx.lineTo(0, -66 + bob);
      ctx.lineTo(-14, -86 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Demonic Horned Shoulder Pauldrons
      [-1, 1].forEach((side) => {
        ctx.fillStyle = "#1c0812";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(side * 18, -118 + bob);
        ctx.quadraticCurveTo(side * 46, -136 + bob, side * 52, -152 + bob);
        ctx.quadraticCurveTo(side * 44, -104 + bob, side * 24, -98 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Demonic Head & Crown
      ctx.fillStyle = "#1c0812";
      ctx.strokeStyle = "#e11d48";
      ctx.beginPath();
      ctx.moveTo(-15, -124 + bob);
      ctx.quadraticCurveTo(-18, -148 + bob, 2, -150 + bob);
      ctx.quadraticCurveTo(20, -148 + bob, 18, -124 + bob);
      ctx.lineTo(6, -115 + bob);
      ctx.lineTo(-8, -117 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Great Curved Obsidian/Ivory Horns
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(-8, -142 + bob);
      ctx.quadraticCurveTo(-42, -174 + bob, -28, -190 + bob);
      ctx.quadraticCurveTo(-20, -164 + bob, -2, -146 + bob);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(10, -142 + bob);
      ctx.quadraticCurveTo(44, -174 + bob, 30, -190 + bob);
      ctx.quadraticCurveTo(22, -164 + bob, 4, -146 + bob);
      ctx.fill();

      // Gold Demon Crown
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(-10, -146 + bob);
      ctx.lineTo(-4, -162 + bob);
      ctx.lineTo(2, -150 + bob);
      ctx.lineTo(8, -162 + bob);
      ctx.lineTo(14, -146 + bob);
      ctx.closePath();
      ctx.fill();

      // Blazing Eyes
      ctx.fillStyle = "#fbbf24";
      ctx.shadowColor = "#ff2e55";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(8, -133 + bob, 4.8, 2.6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Hellfire Greatsword
      ctx.save();
      ctx.translate(20, -90 + bob);
      ctx.rotate(swing);
      ctx.fillStyle = "#0f0912";
      ctx.fillRect(-18, -4, 24, 8);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(4, -16);
      ctx.lineTo(12, 0);
      ctx.lineTo(4, 16);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      const bladeGrad = ctx.createLinearGradient(10, 0, 118, 0);
      bladeGrad.addColorStop(0, "#7f0a24");
      bladeGrad.addColorStop(0.55, "#ff2e55");
      bladeGrad.addColorStop(1, "#fef3c7");
      ctx.fillStyle = bladeGrad;
      ctx.shadowColor = "#ff2e55";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(10, -9);
      ctx.lineTo(96, -7);
      ctx.lineTo(118, 0);
      ctx.lineTo(96, 7);
      ctx.lineTo(10, 9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  return { Boss };
})();
