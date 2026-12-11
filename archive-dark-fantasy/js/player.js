window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Player = (function () {
  const { Collision, Animations } = window.TwinBlades;

  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.width = 40;
      this.height = 76;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;

      this.maxHp = 120;
      this.hp = 120;
      this.energy = 35; // Start with some blade energy
      this.maxEnergy = 100;

      // Movement tuning
      this.maxSpeed = 345;
      this.accel = 2400;
      this.friction = 2100;
      this.gravity = 1520;
      this.jumpForce = -610;
      this.doubleJumpForce = -545;
      this.jumpsRemaining = 2;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;

      // Independent twin-blade cooldowns & state
      this.leftCooldown = 0;
      this.leftMaxCooldown = 0.24;
      this.rightCooldown = 0;
      this.rightMaxCooldown = 0.34;
      this.specialCooldown = 0;
      this.specialMaxCooldown = 0.85;

      this.lastBladeUsed = null; // "left" | "right"
      this.comboWindow = 0;
      this.leftSwingToggle = 0;

      // Active attack windows (for engine hit resolution)
      this.activeAttack = null;
      this.attackVisualTimer = 0;
      this.hurtTimer = 0;
      this.invulnTimer = 0;

      // Animation state
      this.animState = "idle";
      this.animTime = 0;
      this.victoryLocked = false;
      this._dt = 0;
    }

    resetForLevel(x, y, keepEnergy = false) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.hp = this.maxHp;
      if (!keepEnergy) {
        this.energy = 35;
      } else {
        this.energy = Math.max(35, this.energy);
      }
      this.leftCooldown = 0;
      this.rightCooldown = 0;
      this.specialCooldown = 0;
      this.activeAttack = null;
      this.attackVisualTimer = 0;
      this.hurtTimer = 0;
      this.invulnTimer = 0;
      this.victoryLocked = false;
      this.animState = "idle";
    }

    update(dt, input, level, particles, audio, projectiles) {
      this._dt = dt;
      this.animTime += dt;

      if (this.victoryLocked) {
        this.vx *= 0.85;
        this.vy += this.gravity * dt;
        Collision.resolveHorizontal(this, level.platforms, level.worldWidth);
        Collision.resolveVertical(this, level.platforms, level.groundY);
        this.animState = "victory";
        return;
      }

      if (this.hp <= 0) {
        this.vx *= 0.88;
        this.vy += this.gravity * dt;
        Collision.resolveHorizontal(this, level.platforms, level.worldWidth);
        Collision.resolveVertical(this, level.platforms, level.groundY);
        this.animState = "defeat";
        return;
      }

      // Tick timers
      if (this.leftCooldown > 0) this.leftCooldown = Math.max(0, this.leftCooldown - dt);
      if (this.rightCooldown > 0) this.rightCooldown = Math.max(0, this.rightCooldown - dt);
      if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);
      if (this.comboWindow > 0) this.comboWindow = Math.max(0, this.comboWindow - dt);
      if (this.hurtTimer > 0) this.hurtTimer = Math.max(0, this.hurtTimer - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.attackVisualTimer > 0) this.attackVisualTimer = Math.max(0, this.attackVisualTimer - dt);

      // Passive slight blade energy regen
      this.energy = Math.min(this.maxEnergy, this.energy + dt * 2.2);

      // Horizontal movement
      let moveDir = 0;
      if (input.isMovingLeft()) moveDir -= 1;
      if (input.isMovingRight()) moveDir += 1;

      if (moveDir !== 0) {
        this.facing = moveDir;
        this.vx += moveDir * this.accel * dt;
        if (Math.abs(this.vx) > this.maxSpeed) {
          this.vx = Math.sign(this.vx) * this.maxSpeed;
        }
      } else {
        const drop = this.friction * dt;
        if (Math.abs(this.vx) <= drop) this.vx = 0;
        else this.vx -= Math.sign(this.vx) * drop;
      }

      // Coyote time & jump buffering
      if (this.onGround) {
        this.coyoteTimer = 0.11;
        this.jumpsRemaining = 2;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (input.jumpPressed) {
        this.jumpBufferTimer = 0.12;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }

      if (this.jumpBufferTimer > 0) {
        if (this.coyoteTimer > 0) {
          this.vy = this.jumpForce;
          this.onGround = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.jumpsRemaining = 1;
          audio.playJump();
          particles.addDust(this.x + this.width * 0.5, this.y + this.height, 7);
        } else if (this.jumpsRemaining > 0) {
          this.vy = this.doubleJumpForce;
          this.jumpsRemaining = 0;
          this.jumpBufferTimer = 0;
          audio.playJump();
          particles.addShockwave(this.x + this.width * 0.5, this.y + this.height, "#ff2e55", 34, 0.2, true);
        }
      }

      // Variable jump height on release
      if (!input.isJumpHeld() && this.vy < -220) {
        this.vy += this.gravity * 1.45 * dt;
      } else {
        this.vy += this.gravity * dt;
      }
      if (this.vy > 980) this.vy = 980;

      // Twin-blade Combat Inputs
      if (input.specialPressed && this.specialCooldown <= 0 && this.energy >= 50) {
        this._triggerSpecial(particles, audio, projectiles);
      } else if (input.leftAttackPressed && this.leftCooldown <= 0) {
        this._triggerLeftBlade(particles, audio);
      } else if (input.rightAttackPressed && this.rightCooldown <= 0) {
        this._triggerRightBlade(particles, audio);
      }

      // Resolve world & platform collisions
      Collision.resolveHorizontal(this, level.platforms, level.worldWidth);
      const wasOnGround = this.onGround;
      Collision.resolveVertical(this, level.platforms, level.groundY);
      if (!wasOnGround && this.onGround) {
        particles.addDust(this.x + this.width * 0.5, this.y + this.height, 6);
      }

      // Update active attack hitbox timer
      if (this.activeAttack) {
        this.activeAttack.timer -= dt;
        if (this.activeAttack.timer <= 0) {
          this.activeAttack = null;
        }
      }

      // Determine animation state cleanly
      if (this.hurtTimer > 0) {
        this.animState = "hurt";
      } else if (this.attackVisualTimer > 0 && this.lastVisualAnim) {
        this.animState = this.lastVisualAnim;
      } else if (!this.onGround) {
        this.animState = this.vy < 0 ? "jumping" : "falling";
      } else if (Math.abs(this.vx) > 210) {
        this.animState = "running";
      } else if (Math.abs(this.vx) > 15) {
        this.animState = "walking";
      } else {
        this.animState = "idle";
      }
    }

    _triggerLeftBlade(particles, audio) {
      const isCombo = this.lastBladeUsed === "right" && this.comboWindow > 0;
      this.leftCooldown = this.leftMaxCooldown;
      this.lastBladeUsed = "left";
      this.comboWindow = 0.62;
      this.leftSwingToggle = 1 - this.leftSwingToggle;

      this.attackVisualTimer = 0.22;
      this.lastVisualAnim = "attack_left";
      this.vx += this.facing * 115;

      const cx = this.x + this.width * 0.5 + this.facing * 20;
      const cy = this.y + this.height * 0.48;

      particles.addSlashArc({
        x: cx,
        y: cy,
        radius: isCombo ? 74 : 62,
        startAngle: this.leftSwingToggle === 0 ? -1.1 : 1.0,
        endAngle: this.leftSwingToggle === 0 ? 1.1 : -1.0,
        facing: this.facing,
        primaryColor: "#ff2e55",
        coreColor: "#ffffff",
        thickness: isCombo ? 17 : 13,
        life: 0.2,
      });

      if (isCombo) {
        particles.addLightning(
          cx,
          cy - 22,
          cx + this.facing * 78,
          cy + 16,
          "#ff2e55",
          0.2,
          2
        );
      }

      audio.playSlashLeft();

      this.activeAttack = {
        id: Math.random(),
        type: "left",
        isCombo,
        damage: isCombo ? 33 : 24,
        reach: isCombo ? 94 : 82,
        height: 70,
        offsetY: -4,
        knockbackX: isCombo ? 240 : 155,
        knockbackY: -90,
        energyGain: isCombo ? 16 : 12,
        timer: 0.14,
        hitIds: new Set(),
      };
    }

    _triggerRightBlade(particles, audio) {
      const isCombo = this.lastBladeUsed === "left" && this.comboWindow > 0;
      this.rightCooldown = this.rightMaxCooldown;
      this.lastBladeUsed = "right";
      this.comboWindow = 0.62;

      this.attackVisualTimer = 0.27;
      this.lastVisualAnim = "attack_right";
      this.vx += this.facing * 140;

      const cx = this.x + this.width * 0.5 + this.facing * 22;
      const cy = this.y + this.height * 0.46;

      particles.addSlashArc({
        x: cx,
        y: cy,
        radius: isCombo ? 82 : 70,
        startAngle: 1.25,
        endAngle: -1.35,
        facing: this.facing,
        primaryColor: "#e2e8f0",
        coreColor: "#ff4d6d",
        thickness: isCombo ? 19 : 15,
        life: 0.24,
      });

      if (isCombo) {
        particles.addLightning(
          cx - this.facing * 10,
          cy + 24,
          cx + this.facing * 88,
          cy - 34,
          "#ff2e55",
          0.22,
          3
        );
      }

      audio.playSlashRight();

      this.activeAttack = {
        id: Math.random(),
        type: "right",
        isCombo,
        damage: isCombo ? 44 : 33,
        reach: isCombo ? 104 : 92,
        height: 84,
        offsetY: -8,
        knockbackX: isCombo ? 310 : 230,
        knockbackY: -185,
        energyGain: isCombo ? 20 : 15,
        breaksArmor: true,
        timer: 0.17,
        hitIds: new Set(),
      };
    }

    _triggerSpecial(particles, audio, projectiles) {
      this.energy = Math.max(0, this.energy - 50);
      this.specialCooldown = this.specialMaxCooldown;
      this.invulnTimer = Math.max(this.invulnTimer, 0.45);
      this.attackVisualTimer = 0.45;
      this.lastVisualAnim = "attack_dual";
      this.vx += this.facing * 220;

      const cx = this.x + this.width * 0.5;
      const cy = this.y + this.height * 0.48;

      // Dual overlapping crescent storms + red lightning
      particles.addSlashArc({
        x: cx,
        y: cy,
        radius: 105,
        startAngle: -2.4,
        endAngle: 2.4,
        facing: this.facing,
        primaryColor: "#ff1e4d",
        coreColor: "#ffffff",
        thickness: 24,
        life: 0.34,
      });
      particles.addSlashArc({
        x: cx,
        y: cy,
        radius: 92,
        startAngle: 2.2,
        endAngle: -2.2,
        facing: -this.facing,
        primaryColor: "#f8fafc",
        coreColor: "#ff2e55",
        thickness: 18,
        life: 0.32,
      });

      particles.addShockwave(cx, cy, "#ff2e55", 165, 0.36);
      for (let i = 0; i < 4; i++) {
        const ang = (Math.PI * 2 * i) / 4 + 0.3;
        particles.addLightning(
          cx,
          cy,
          cx + Math.cos(ang) * 145,
          cy + Math.sin(ang) * 115,
          "#ff2e55",
          0.26,
          3
        );
      }

      // Twin piercing blade energy projectiles
      projectiles.push({
        kind: "player_wave",
        x: cx + this.facing * 24,
        y: cy - 28,
        width: 44,
        height: 60,
        vx: this.facing * 680,
        vy: 0,
        facing: this.facing,
        damage: 42,
        life: 0.85,
        maxLife: 0.85,
        pierce: true,
        hitIds: new Set(),
      });

      audio.playSpecialAttack();

      this.activeAttack = {
        id: Math.random(),
        type: "special",
        isCombo: true,
        damage: 62,
        reach: 210,
        height: 150,
        offsetY: -10,
        centered: true,
        knockbackX: 340,
        knockbackY: -220,
        energyGain: 0,
        breaksArmor: true,
        timer: 0.25,
        hitIds: new Set(),
      };
    }

    getAttackHitbox() {
      if (!this.activeAttack) return null;
      const a = this.activeAttack;
      if (a.centered) {
        return {
          x: this.x + this.width * 0.5 - a.reach * 0.5,
          y: this.y + this.height * 0.5 - a.height * 0.5 + a.offsetY,
          width: a.reach,
          height: a.height,
        };
      }
      return Collision.getMeleeHitbox(this, a.reach, a.height, a.offsetY);
    }

    takeDamage(amount, sourceX, particles, audio) {
      if (this.invulnTimer > 0 || this.hp <= 0 || this.victoryLocked) return false;
      this.hp = Math.max(0, this.hp - amount);
      this.hurtTimer = 0.25;
      this.invulnTimer = 0.75;
      const dir = this.x + this.width * 0.5 >= sourceX ? 1 : -1;
      this.vx = dir * 240;
      this.vy = -210;

      particles.addHitBurst(this.x + this.width * 0.5, this.y + this.height * 0.45, "#ef4444", 12, false);
      particles.addDamageNumber(this.x + this.width * 0.5, this.y - 8, amount, "playerHit");
      audio.playHurt();
      return true;
    }

    render(ctx) {
      Animations.renderPlayer(ctx, this);
    }
  }

  return Player;
})();
