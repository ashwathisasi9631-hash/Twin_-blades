window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Enemies = (function () {
  const { Collision } = window.TwinBlades;

  let nextEnemyId = 1;

  const ENEMY_CONFIG = {
    shadow_imp: {
      name: "Shadow Imp",
      width: 34,
      height: 44,
      hp: 42,
      speed: 145,
      damage: 10,
      range: 46,
      windup: 0.38,
      cooldown: 1.05,
      score: 90,
      coins: 2,
      flying: false,
      armored: false,
    },
    forest_beast: {
      name: "Blight Stalker",
      width: 54,
      height: 62,
      hp: 72,
      speed: 98,
      damage: 14,
      range: 64,
      windup: 0.48,
      cooldown: 1.35,
      score: 140,
      coins: 3,
      flying: false,
      armored: false,
    },
    phantom_bat: {
      name: "Crimson Wing",
      width: 44,
      height: 36,
      hp: 38,
      speed: 165,
      damage: 11,
      range: 52,
      windup: 0.35,
      cooldown: 1.25,
      score: 110,
      coins: 2,
      flying: true,
      armored: false,
    },
    shadow_warrior: {
      name: "Shadow Ronin",
      width: 42,
      height: 74,
      hp: 88,
      speed: 155,
      damage: 16,
      range: 74,
      windup: 0.4,
      cooldown: 1.15,
      score: 180,
      coins: 4,
      flying: false,
      armored: false,
    },
    feral_ghoul: {
      name: "Ash Sprinter",
      width: 44,
      height: 52,
      hp: 68,
      speed: 215,
      damage: 14,
      range: 56,
      windup: 0.28,
      cooldown: 0.85,
      score: 160,
      coins: 3,
      flying: false,
      armored: false,
    },
    armored_warrior: {
      name: "Crimson Vanguard",
      width: 50,
      height: 80,
      hp: 135,
      speed: 108,
      damage: 20,
      range: 80,
      windup: 0.52,
      cooldown: 1.4,
      score: 240,
      coins: 5,
      flying: false,
      armored: true,
    },
    blood_fiend: {
      name: "Blood Fiend",
      width: 62,
      height: 76,
      hp: 155,
      speed: 132,
      damage: 22,
      range: 76,
      windup: 0.46,
      cooldown: 1.35,
      score: 260,
      coins: 5,
      flying: false,
      armored: false,
    },
    elite_shadow: {
      name: "Elite Shadow Blade",
      width: 44,
      height: 76,
      hp: 130,
      speed: 205,
      damage: 21,
      range: 78,
      windup: 0.32,
      cooldown: 0.95,
      score: 300,
      coins: 6,
      flying: false,
      armored: false,
      canBlink: true,
    },
    obsidian_juggernaut: {
      name: "Obsidian Juggernaut",
      width: 68,
      height: 88,
      hp: 210,
      speed: 86,
      damage: 26,
      range: 86,
      windup: 0.62,
      cooldown: 1.65,
      score: 360,
      coins: 7,
      flying: false,
      armored: true,
    },
    castle_guard: {
      name: "Royal Halberdier",
      width: 48,
      height: 82,
      hp: 165,
      speed: 122,
      damage: 22,
      range: 96,
      windup: 0.48,
      cooldown: 1.45,
      score: 320,
      coins: 6,
      flying: false,
      armored: true,
      rangedWave: true,
    },
  };

  class Enemy {
    constructor(type, x, y) {
      const cfg = ENEMY_CONFIG[type] || ENEMY_CONFIG.shadow_imp;
      this.id = nextEnemyId++;
      this.type = type;
      this.name = cfg.name;
      this.x = x;
      this.y = y;
      this.width = cfg.width;
      this.height = cfg.height;
      this.vx = 0;
      this.vy = 0;
      this.facing = -1;
      this.onGround = false;

      this.maxHp = cfg.hp;
      this.hp = cfg.hp;
      this.speed = cfg.speed;
      this.damage = cfg.damage;
      this.attackRange = cfg.range;
      this.windupDuration = cfg.windup;
      this.attackCooldownMax = cfg.cooldown;
      this.scoreValue = cfg.score;
      this.coinCount = cfg.coins;
      this.flying = cfg.flying;
      this.armored = cfg.armored;
      this.canBlink = !!cfg.canBlink;
      this.rangedWave = !!cfg.rangedWave;

      this.state = "chase"; // chase | windup | attack | hurt | dying
      this.stateTimer = 0;
      this.attackCooldown = 0.4 + Math.random() * 0.4;
      this.didHitPlayerThisSwing = false;
      this.hurtFlash = 0;
      this.deathTimer = 0;
      this.dead = false;
      this.animTime = Math.random() * 10;
      this.hoverBaseY = y;
      this.blinkCooldown = 2.4;
      this._dt = 0;
    }

    update(dt, player, level, particles, audio, projectiles) {
      this._dt = dt;
      this.animTime += dt;
      if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dt);

      if (this.state === "dying") {
        this.deathTimer -= dt;
        this.vx *= 0.88;
        if (!this.flying) {
          this.vy += 1200 * dt;
          Collision.resolveVertical(this, level.platforms, level.groundY);
        }
        if (this.deathTimer <= 0) {
          this.dead = true;
        }
        return;
      }

      if (this.attackCooldown > 0) this.attackCooldown -= dt;
      if (this.blinkCooldown > 0) this.blinkCooldown -= dt;

      const pcx = player.x + player.width * 0.5;
      const pcy = player.y + player.height * 0.5;
      const ecx = this.x + this.width * 0.5;
      const ecy = this.y + this.height * 0.5;
      const dx = pcx - ecx;
      const dy = pcy - ecy;
      const absDx = Math.abs(dx);

      if (this.state === "hurt") {
        this.stateTimer -= dt;
        this.vx *= 0.88;
        if (this.stateTimer <= 0) {
          this.state = "chase";
        }
      } else if (this.state === "windup") {
        this.stateTimer -= dt;
        this.vx *= 0.8;
        if (this.stateTimer <= 0) {
          this.state = "attack";
          this.stateTimer = 0.24;
          this.didHitPlayerThisSwing = false;
          audio.playEnemyAttack();

          if (this.flying) {
            const ang = Math.atan2(dy, dx);
            this.vx = Math.cos(ang) * 360;
            this.vy = Math.sin(ang) * 260;
          } else {
            this.vx = this.facing * (this.type === "feral_ghoul" ? 290 : 190);
          }

          if (this.rangedWave && absDx > 95) {
            projectiles.push({
              kind: "enemy_wave",
              x: ecx + this.facing * 26,
              y: ecy - 16,
              width: 28,
              height: 36,
              vx: this.facing * 420,
              vy: 0,
              facing: this.facing,
              damage: Math.round(this.damage * 0.85),
              life: 1.5,
              maxLife: 1.5,
            });
          }
        }
      } else if (this.state === "attack") {
        this.stateTimer -= dt;
        if (!this.didHitPlayerThisSwing && player.hp > 0) {
          const atkBox = Collision.getMeleeHitbox(this, this.attackRange, this.height * 0.85, 0);
          if (Collision.rectsOverlap(atkBox, player)) {
            this.didHitPlayerThisSwing = true;
            player.takeDamage(this.damage, ecx, particles, audio);
          }
        }
        if (this.stateTimer <= 0) {
          this.state = "chase";
          this.attackCooldown = this.attackCooldownMax;
        }
      } else {
        // Chase / AI Movement
        this.facing = dx >= 0 ? 1 : -1;

        if (this.canBlink && this.blinkCooldown <= 0 && absDx > 190 && absDx < 420) {
          this.blinkCooldown = 3.2;
          particles.addHitBurst(ecx, ecy, "#a855f7", 10, false);
          this.x = Math.max(30, Math.min(level.worldWidth - this.width - 30, pcx - this.facing * 75));
          particles.addHitBurst(this.x + this.width * 0.5, ecy, "#ff2e55", 10, false);
        }

        if (this.flying) {
          const targetY = player.y - 26 + Math.sin(this.animTime * 3.5 + this.id) * 24;
          this.vx = absDx > this.attackRange * 0.7 ? this.facing * this.speed : this.vx * 0.9;
          this.vy = (targetY - this.y) * 2.6;
          if (absDx <= this.attackRange + 75 && Math.abs(dy) < 110 && this.attackCooldown <= 0) {
            this.state = "windup";
            this.stateTimer = this.windupDuration;
          }
        } else {
          if (absDx > this.attackRange * 0.78) {
            this.vx = this.facing * this.speed;
          } else {
            this.vx *= 0.82;
          }

          if (this.rangedWave && absDx > 150 && absDx < 420 && this.attackCooldown <= 0) {
            this.state = "windup";
            this.stateTimer = this.windupDuration;
          } else if (absDx <= this.attackRange && Math.abs(dy) < 88 && this.attackCooldown <= 0) {
            this.state = "windup";
            this.stateTimer = this.windupDuration;
          }
        }
      }

      if (!this.flying) {
        this.vy += 1450 * dt;
        if (this.vy > 900) this.vy = 900;
        Collision.resolveHorizontal(this, level.platforms, level.worldWidth);
        Collision.resolveVertical(this, level.platforms, level.groundY);
      } else {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.x = Math.max(20, Math.min(level.worldWidth - this.width - 20, this.x));
        this.y = Math.max(80, Math.min(level.groundY - this.height - 22, this.y));
      }
    }

    takeDamage(amount, sourceX, attackInfo, particles, audio) {
      if (this.state === "dying" || this.dead) return false;

      let finalDamage = amount;
      const hitFromFront = (this.facing > 0 && sourceX > this.x + this.width * 0.5) ||
        (this.facing < 0 && sourceX < this.x + this.width * 0.5);

      if (this.armored && hitFromFront && !attackInfo.breaksArmor) {
        finalDamage = Math.max(6, Math.round(amount * 0.65));
      }

      this.hp = Math.max(0, this.hp - finalDamage);
      this.hurtFlash = 0.16;

      const dir = this.x + this.width * 0.5 >= sourceX ? 1 : -1;
      const kbScale = this.armored ? 0.55 : 1.0;
      this.vx = dir * (attackInfo.knockbackX || 160) * kbScale;
      if (!this.flying) {
        this.vy = (attackInfo.knockbackY || -90) * kbScale;
      }

      const cx = this.x + this.width * 0.5;
      const cy = this.y + this.height * 0.45;
      particles.addHitBurst(cx, cy, attackInfo.isCombo ? "#ff2e55" : "#fca5a5", attackInfo.isCombo ? 16 : 10, attackInfo.isCombo);
      particles.addDamageNumber(cx, this.y - 8, finalDamage, attackInfo.type === "special" ? "special" : attackInfo.isCombo ? "crit" : "normal");
      audio.playHit(attackInfo.isCombo || attackInfo.type === "right");

      if (this.hp <= 0) {
        this.state = "dying";
        this.deathTimer = 0.42;
        particles.addHitBurst(cx, cy, "#e11d48", 22, true);
        particles.addShockwave(cx, cy, "#ff2e55", 62, 0.28);
        audio.playEnemyDefeat();
        return "killed";
      } else if (this.state !== "attack") {
        this.state = "hurt";
        this.stateTimer = this.armored ? 0.14 : 0.24;
      }
      return "hit";
    }

    render(ctx) {
      const cx = this.x + this.width * 0.5;
      const footY = this.y + this.height;
      const t = this.animTime;

      ctx.save();

      if (this.state === "dying") {
        ctx.globalAlpha = Math.max(0, this.deathTimer / 0.42);
      }

      // Shadow
      if (!this.flying) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
        ctx.beginPath();
        ctx.ellipse(cx, footY + 1, this.width * 0.46, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Telegraph flash when winding up attack
      if (this.state === "windup") {
        ctx.save();
        ctx.fillStyle = "rgba(255, 46, 85, 0.28)";
        ctx.beginPath();
        ctx.arc(cx, this.y + this.height * 0.5, this.width * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, footY);
      ctx.scale(this.facing, 1);

      if (this.hurtFlash > 0) {
        ctx.filter = "brightness(2.1)";
      }

      this._drawArtwork(ctx, t);
      ctx.restore();

      // Overhead Enemy Health Bar (visible when damaged or near)
      if (this.hp < this.maxHp && this.state !== "dying") {
        const bw = Math.max(40, this.width);
        const bx = cx - bw * 0.5;
        const by = this.y - 12;
        ctx.fillStyle = "rgba(8, 6, 10, 0.85)";
        ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
        ctx.fillStyle = "#e11d48";
        ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), 5);
      }

      ctx.restore();
    }

    _drawArtwork(ctx, t) {
      const bob = Math.sin(t * 7) * 2;
      const swing = this.state === "attack" ? 0.95 : this.state === "windup" ? -0.85 : Math.sin(t * 5) * 0.15;

      if (this.type === "shadow_imp") {
        // Crouched shadowy creature with jagged ears, tendrils & glowing crimson eyes
        ctx.fillStyle = "#120c18";
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-14, -4);
        ctx.quadraticCurveTo(-18, -28 + bob, 0, -38 + bob);
        ctx.quadraticCurveTo(18, -26 + bob, 14, -4);
        ctx.lineTo(7, 0);
        ctx.lineTo(0, -6);
        ctx.lineTo(-8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Horns / ears
        ctx.fillStyle = "#1f1229";
        ctx.beginPath();
        ctx.moveTo(-8, -32 + bob);
        ctx.lineTo(-15, -45 + bob);
        ctx.lineTo(-1, -37 + bob);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(4, -35 + bob);
        ctx.lineTo(13, -44 + bob);
        ctx.lineTo(10, -29 + bob);
        ctx.fill();

        // Glowing crimson eyes
        ctx.fillStyle = "#ff2e55";
        ctx.shadowColor = "#ff2e55";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.ellipse(5, -23 + bob, 3.2, 2, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Clawed arm
        ctx.save();
        ctx.translate(6, -16 + bob);
        ctx.rotate(swing);
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(14, 4);
        ctx.stroke();
        ctx.restore();
      } else if (this.type === "forest_beast") {
        // Blight Stalker: twisted dark bark-armored beast with antlers and glowing core
        ctx.fillStyle = "#1a1316";
        ctx.strokeStyle = "#4d7c0f";
        ctx.lineWidth = 1.6;
        // Legs
        ctx.fillRect(-16, -22, 9, 22);
        ctx.fillRect(6, -22, 9, 22);

        // Hunched torso
        ctx.beginPath();
        ctx.moveTo(-22, -18);
        ctx.quadraticCurveTo(-24, -56 + bob, 4, -58 + bob);
        ctx.quadraticCurveTo(25, -48 + bob, 20, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Antlers
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(4, -54 + bob);
        ctx.lineTo(-6, -68 + bob);
        ctx.moveTo(10, -52 + bob);
        ctx.lineTo(20, -65 + bob);
        ctx.stroke();

        // Glowing cursed core & eyes
        ctx.fillStyle = "#ff2e55";
        ctx.shadowColor = "#ff2e55";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(10, -40 + bob, 3.2, 0, Math.PI * 2);
        ctx.arc(3, -29 + bob, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Claw swipe
        ctx.save();
        ctx.translate(10, -32 + bob);
        ctx.rotate(swing);
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(24, 0);
        ctx.lineTo(18, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (this.type === "phantom_bat") {
        const flap = Math.sin(t * 16) * 14;
        ctx.translate(0, -18);
        // Wings
        ctx.fillStyle = "#2b0916";
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.quadraticCurveTo(-18, -20 - flap, -28, -4 + flap * 0.4);
        ctx.lineTo(-14, 6);
        ctx.lineTo(0, 4);
        ctx.lineTo(14, 6);
        ctx.lineTo(28, -4 + flap * 0.4);
        ctx.quadraticCurveTo(18, -20 - flap, 0, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Body & eyes
        ctx.fillStyle = "#0e0812";
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff2e55";
        ctx.beginPath();
        ctx.arc(4, -3, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.type === "feral_ghoul") {
        // Fast hunched ash stalker
        ctx.fillStyle = "#3f3845";
        ctx.strokeStyle = "#09070c";
        ctx.lineWidth = 1.4;
        // Limbs
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(-6, -22);
        ctx.lineTo(-12, 0);
        ctx.moveTo(6, -22);
        ctx.lineTo(12, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(2, -32 + bob, 16, 12, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Skull-like head
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.arc(14, -40 + bob, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff2e55";
        ctx.beginPath();
        ctx.arc(17, -41 + bob, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Long crimson claws
        ctx.save();
        ctx.translate(10, -30 + bob);
        ctx.rotate(swing);
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(20, -4);
        ctx.moveTo(0, 3);
        ctx.lineTo(18, 4);
        ctx.stroke();
        ctx.restore();
      } else if (this.type === "shadow_warrior" || this.type === "elite_shadow") {
        const isElite = this.type === "elite_shadow";
        const accent = isElite ? "#a855f7" : "#e11d48";

        // Tattered flowing cloak
        ctx.fillStyle = isElite ? "#1b0e2e" : "#150c14";
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-8, -56 + bob);
        ctx.lineTo(10, -56 + bob);
        ctx.lineTo(14, -6);
        ctx.lineTo(3, -14);
        ctx.lineTo(-5, -4);
        ctx.lineTo(-18, -10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Legs
        ctx.fillStyle = "#09070c";
        ctx.fillRect(-10, -24, 6, 24);
        ctx.fillRect(4, -24, 6, 24);

        // Conical / Horned Dark Ronin Helm
        ctx.fillStyle = "#110b14";
        ctx.beginPath();
        ctx.arc(2, -62 + bob, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isElite ? "#3b0764" : "#260b16";
        ctx.beginPath();
        ctx.moveTo(-18, -64 + bob);
        ctx.lineTo(2, -76 + bob);
        ctx.lineTo(20, -64 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing eye visor
        ctx.fillStyle = isElite ? "#e879f9" : "#ff2e55";
        ctx.beginPath();
        ctx.ellipse(6, -61 + bob, 3.2, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Katana
        ctx.save();
        ctx.translate(8, -44 + bob);
        ctx.rotate(swing);
        ctx.fillStyle = accent;
        ctx.fillRect(0, -2, 36, 3.5);
        ctx.restore();
      } else if (this.type === "armored_warrior" || this.type === "castle_guard") {
        const isGuard = this.type === "castle_guard";
        // Heavy dark-iron & crimson armored warrior
        ctx.fillStyle = "#1f2430";
        ctx.strokeStyle = isGuard ? "#fbbf24" : "#e11d48";
        ctx.lineWidth = 1.6;

        // Greaves
        ctx.fillRect(-14, -26, 9, 26);
        ctx.fillRect(5, -26, 9, 26);

        // Armored chest & pauldrons
        ctx.fillStyle = isGuard ? "#1e1b2e" : "#271720";
        ctx.beginPath();
        ctx.moveTo(-18, -60 + bob);
        ctx.lineTo(18, -60 + bob);
        ctx.lineTo(14, -24);
        ctx.lineTo(-14, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crimson cape
        ctx.fillStyle = "#7f0a24";
        ctx.beginPath();
        ctx.moveTo(-16, -58 + bob);
        ctx.lineTo(-26, -10);
        ctx.lineTo(-12, -16);
        ctx.closePath();
        ctx.fill();

        // Horned Helmet
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.arc(0, -68 + bob, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Horns
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(-7, -74 + bob);
        ctx.lineTo(-15, -86 + bob);
        ctx.lineTo(-2, -77 + bob);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(7, -74 + bob);
        ctx.lineTo(15, -86 + bob);
        ctx.lineTo(2, -77 + bob);
        ctx.fill();

        // Glowing visor slit
        ctx.fillStyle = "#ff2e55";
        ctx.fillRect(2, -69 + bob, 8, 3);

        // Heavy Cleaver or Halberd
        ctx.save();
        ctx.translate(10, -44 + bob);
        ctx.rotate(swing);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(-6, -2.5, isGuard ? 52 : 40, 4.5);
        ctx.fillStyle = "#e11d48";
        ctx.beginPath();
        ctx.moveTo(isGuard ? 36 : 24, -10);
        ctx.lineTo(isGuard ? 54 : 44, 0);
        ctx.lineTo(isGuard ? 36 : 26, 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // blood_fiend & obsidian_juggernaut — massive monstrous silhouette
        const isJug = this.type === "obsidian_juggernaut";
        const bodyH = isJug ? 84 : 72;
        ctx.fillStyle = isJug ? "#14111d" : "#450a1a";
        ctx.strokeStyle = isJug ? "#f43f5e" : "#fb7185";
        ctx.lineWidth = 1.8;

        // Thick legs
        ctx.fillRect(-18, -24, 12, 24);
        ctx.fillRect(6, -24, 12, 24);

        // Broad muscular/obsidian body
        ctx.beginPath();
        ctx.moveTo(-26, -22);
        ctx.quadraticCurveTo(-30, -bodyH * 0.85 + bob, 0, -bodyH + bob);
        ctx.quadraticCurveTo(30, -bodyH * 0.85 + bob, 24, -22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Curved demon horns
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(-10, -bodyH + 8 + bob);
        ctx.quadraticCurveTo(-24, -bodyH - 12 + bob, -16, -bodyH - 18 + bob);
        ctx.lineTo(-4, -bodyH + 10 + bob);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(10, -bodyH + 8 + bob);
        ctx.quadraticCurveTo(24, -bodyH - 12 + bob, 16, -bodyH - 18 + bob);
        ctx.lineTo(4, -bodyH + 10 + bob);
        ctx.fill();

        // Glowing chest rune & eyes
        ctx.fillStyle = "#ff2e55";
        ctx.shadowColor = "#ff2e55";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(8, -bodyH + 18 + bob, 3.6, 0, Math.PI * 2);
        ctx.moveTo(0, -bodyH * 0.55 + bob);
        ctx.lineTo(6, -bodyH * 0.45 + bob);
        ctx.lineTo(0, -bodyH * 0.35 + bob);
        ctx.lineTo(-6, -bodyH * 0.45 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Great weapon / fist
        ctx.save();
        ctx.translate(14, -bodyH * 0.58 + bob);
        ctx.rotate(swing);
        ctx.fillStyle = isJug ? "#334155" : "#9f1239";
        ctx.fillRect(0, -4, 34, 8);
        if (isJug) {
          ctx.fillStyle = "#1e1b26";
          ctx.strokeStyle = "#ff2e55";
          ctx.fillRect(26, -14, 16, 28);
          ctx.strokeRect(26, -14, 16, 28);
        }
        ctx.restore();
      }
    }
  }

  return { Enemy, ENEMY_CONFIG };
})();
