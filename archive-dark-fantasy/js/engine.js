window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.GameEngine = (function () {
  const {
    AudioManager,
    ParticleSystem,
    Collision,
    InputManager,
    Animations,
    Player,
    Enemies,
    Bosses,
    Levels,
    UI,
  } = window.TwinBlades;

  class GameEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.viewWidth = canvas.width;
      this.viewHeight = canvas.height;

      this.audio = new AudioManager();
      this.particles = new ParticleSystem();
      this.input = new InputManager(canvas, this.audio);
      this.ui = new UI(this.audio, Levels.LEVELS);

      this.player = new Player(260, 480);

      // Game State: "menu" | "playing" | "paused" | "victory_pose" | "defeat_pose" | "ended"
      this.gameState = "menu";
      this.currentLevel = Levels.getLevel(1);
      this.waveIndex = 0;
      this.waveDelayTimer = 0;
      this.endDelayTimer = 0;

      this.enemies = [];
      this.activeBoss = null;
      this.projectiles = [];
      this.coinsList = [];

      this.score = 0;
      this.coins = 0;
      this.levelKills = 0;
      this.cameraX = 0;
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.globalTime = 0;
      this.lastFrameTime = performance.now();

      this._bindUICallbacks();
      this.ui.showScreen("main");
    }

    _bindUICallbacks() {
      this.ui.callbacks = {
        onStartLevel: (levelId, resetRunStats) => {
          this.ui.fadeTransition(() => this.startLevel(levelId, resetRunStats));
        },
        onPauseToggle: () => {
          if (this.gameState === "playing") this.pauseGame();
          else if (this.gameState === "paused") this.resumeGame();
        },
        onResume: () => this.resumeGame(),
        onRestartLevel: () => {
          this.ui.fadeTransition(() => this.startLevel(this.currentLevel.id, false));
        },
        onNextLevel: () => {
          const nextId = Math.min(5, this.currentLevel.id + 1);
          this.ui.fadeTransition(() => this.startLevel(nextId, false));
        },
        onMainMenu: () => {
          this.ui.fadeTransition(() => this.goToMainMenu());
        },
      };
    }

    start() {
      this.lastFrameTime = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
        this.lastFrameTime = now;
        this.update(dt);
        this.render();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    goToMainMenu() {
      this.gameState = "menu";
      this.enemies.length = 0;
      this.projectiles.length = 0;
      this.coinsList.length = 0;
      this.activeBoss = null;
      this.particles.clear();
      this.ui.hidePause();
      this.ui.showScreen("main");
      this.audio.startMusic("menu");
    }

    startLevel(levelId, resetRunStats = false) {
      this.currentLevel = Levels.getLevel(levelId);
      if (resetRunStats) {
        this.score = 0;
        this.coins = 0;
      }
      this.levelKills = 0;
      this.waveIndex = 0;
      this.waveDelayTimer = 0.45;
      this.endDelayTimer = 0;

      this.enemies.length = 0;
      this.projectiles.length = 0;
      this.coinsList.length = 0;
      this.activeBoss = null;
      this.particles.clear();

      const startX = Math.round(this.currentLevel.worldWidth * 0.25);
      this.player.resetForLevel(startX, this.currentLevel.groundY - this.player.height, !resetRunStats && levelId > 1);
      this.cameraX = Math.max(0, Math.min(this.currentLevel.worldWidth - this.viewWidth, startX - this.viewWidth * 0.4));

      // Place world coins on platforms
      this.currentLevel.coins.forEach((c, idx) => {
        this.coinsList.push({
          x: c.x,
          y: c.y,
          width: 20,
          height: 20,
          vx: 0,
          vy: 0,
          staticItem: true,
          phase: idx * 0.7,
        });
      });

      this.gameState = "playing";
      this.ui.hidePause();
      this.ui.showScreen(null);
      this.audio.startMusic(this.currentLevel.music);

      if (this.currentLevel.tutorials && this.currentLevel.tutorials.length > 0) {
        this.ui.showToast(this.currentLevel.tutorials[0], 4500);
      }

      this._spawnCurrentWave();
    }

    _spawnCurrentWave() {
      const wave = this.currentLevel.waves[this.waveIndex];
      if (!wave) return;

      if (wave.bossMusic) {
        this.audio.startMusic("boss");
        this.audio.playBossRoar();
      }

      if (this.currentLevel.tutorials && this.currentLevel.tutorials[this.waveIndex]) {
        this.ui.showToast(this.currentLevel.tutorials[this.waveIndex], 4200);
      }

      const pcx = this.player.x + this.player.width * 0.5;

      wave.spawns.forEach((sp) => {
        const spawnX = Math.max(
          75,
          Math.min(this.currentLevel.worldWidth - 130, pcx + sp.offsetX)
        );
        if (sp.boss) {
          const boss = new Bosses.Boss(sp.boss, spawnX, this.currentLevel.groundY - 170);
          this.activeBoss = boss;
          this.enemies.push(boss);
          this.particles.addShockwave(spawnX + boss.width * 0.5, this.currentLevel.groundY, "#ff2e55", 140, 0.45, true);
        } else {
          const cfg = Enemies.ENEMY_CONFIG[sp.type];
          const spawnY = sp.air
            ? this.currentLevel.groundY - 220 - Math.random() * 60
            : this.currentLevel.groundY - cfg.height;
          const enemy = new Enemies.Enemy(sp.type, spawnX, spawnY);
          this.enemies.push(enemy);
          this.particles.addHitBurst(spawnX + enemy.width * 0.5, spawnY + enemy.height * 0.5, "#e11d48", 8, false);
        }
      });
    }

    pauseGame() {
      if (this.gameState !== "playing") return;
      this.gameState = "paused";
      this.input.resetAll();
      this.ui.showPause(this.currentLevel);
    }

    resumeGame() {
      if (this.gameState !== "paused") return;
      this.gameState = "playing";
      this.input.resetAll();
      this.ui.hidePause();
    }

    addShake(intensity, duration) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeTimer = Math.max(this.shakeTimer, duration);
    }

    update(dt) {
      this.globalTime += dt;

      // ESC pause toggle
      if (this.input.pausePressed) {
        if (this.gameState === "playing") this.pauseGame();
        else if (this.gameState === "paused") this.resumeGame();
      }

      if (this.gameState === "menu" || this.gameState === "paused" || this.gameState === "ended") {
        // Gentle ambient particles on menu backdrop
        if (this.gameState === "menu") {
          this.cameraX = (Math.sin(this.globalTime * 0.15) * 0.5 + 0.5) * (this.currentLevel.worldWidth - this.viewWidth);
          this.particles.update(dt, this.cameraX, this.viewWidth, this.viewHeight, this.currentLevel.theme);
        }
        this.input.endFrame();
        return;
      }

      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.shakeTimer <= 0) this.shakeIntensity = 0;
      }

      // Update Player
      this.player.update(dt, this.input, this.currentLevel, this.particles, this.audio, this.projectiles);

      // Check player death transition
      if (this.player.hp <= 0 && this.gameState === "playing") {
        this.gameState = "defeat_pose";
        this.endDelayTimer = 1.25;
        this.audio.stopMusic();
        this.audio.playDefeat();
      }

      if (this.gameState === "defeat_pose") {
        this.endDelayTimer -= dt;
        this.particles.update(dt, this.cameraX, this.viewWidth, this.viewHeight, this.currentLevel.theme);
        if (this.endDelayTimer <= 0) {
          this.gameState = "ended";
          this.ui.showGameOver(this.currentLevel, this.coins, this.score);
        }
        this.input.endFrame();
        return;
      }

      if (this.gameState === "victory_pose") {
        this.endDelayTimer -= dt;
        this.particles.update(dt, this.cameraX, this.viewWidth, this.viewHeight, this.currentLevel.theme);
        if (this.endDelayTimer <= 0) {
          this.gameState = "ended";
          if (this.currentLevel.id === 5) {
            this.ui.showFinalVictory(this.coins, this.score);
          } else {
            this.ui.showLevelComplete(this.currentLevel, this.levelKills, this.coins, this.score);
          }
        }
        this.input.endFrame();
        return;
      }

      // Resolve player melee attacks against enemies & boss
      const atkBox = this.player.getAttackHitbox();
      if (atkBox && this.player.activeAttack) {
        const atk = this.player.activeAttack;
        for (let i = 0; i < this.enemies.length; i++) {
          const en = this.enemies[i];
          if (en.dead || en.state === "dying" || atk.hitIds.has(en.id)) continue;
          if (Collision.rectsOverlap(atkBox, en)) {
            atk.hitIds.add(en.id);
            const result = en.takeDamage(atk.damage, this.player.x + this.player.width * 0.5, atk, this.particles, this.audio);
            if (result) {
              this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + atk.energyGain);
              if (atk.isCombo || atk.type === "special") {
                this.addShake(atk.type === "special" ? 9 : 5, 0.14);
              }
              if (result === "killed") {
                this._onEnemyKilled(en);
              }
            }
          }
        }
      }

      // Update Enemies & Boss
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const en = this.enemies[i];
        en.update(dt, this.player, this.currentLevel, this.particles, this.audio, this.projectiles);
        if (en.dead) {
          if (en === this.activeBoss) this.activeBoss = null;
          this.enemies.splice(i, 1);
        }
      }

      // Update Projectiles
      this._updateProjectiles(dt);

      // Update & Collect Coins
      this._updateCoins(dt);

      // Wave Progression Check
      if (this.enemies.length === 0 && this.gameState === "playing") {
        if (this.waveIndex < this.currentLevel.waves.length - 1) {
          this.waveDelayTimer -= dt;
          if (this.waveDelayTimer <= 0) {
            this.waveIndex++;
            this.waveDelayTimer = 0.9;
            // Small inter-wave heal
            if (this.player.hp < this.player.maxHp) {
              this.player.hp = Math.min(this.player.maxHp, this.player.hp + 15);
              this.particles.addDamageNumber(this.player.x + 20, this.player.y - 12, "+15 HP", "heal");
            }
            this._spawnCurrentWave();
          }
        } else {
          // All waves & any boss defeated -> Complete Level!
          this._completeCurrentLevel();
        }
      }

      // Smooth 2D Camera Follow
      const targetCamX = Math.max(
        0,
        Math.min(
          this.currentLevel.worldWidth - this.viewWidth,
          this.player.x + this.player.width * 0.5 - this.viewWidth * 0.45
        )
      );
      this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8);

      // Particles
      this.particles.update(dt, this.cameraX, this.viewWidth, this.viewHeight, this.currentLevel.theme);

      // HUD
      const wave = this.currentLevel.waves[this.waveIndex];
      const remaining = this.enemies.filter((e) => e.state !== "dying").length;
      const objText = this.activeBoss
        ? `${wave.label}`
        : `${wave ? wave.label : "Area Clear"} (${remaining} remaining)`;
      this.ui.updateHUD(this.player, this.currentLevel, objText, this.coins, this.score, this.activeBoss);

      this.input.endFrame();
    }

    _onEnemyKilled(enemy) {
      this.levelKills++;
      this.score += enemy.scoreValue;

      // Drop coins
      const cx = enemy.x + enemy.width * 0.5;
      const cy = enemy.y + enemy.height * 0.4;
      for (let c = 0; c < enemy.coinCount; c++) {
        this.coinsList.push({
          x: cx - 10,
          y: cy,
          width: 20,
          height: 20,
          vx: (Math.random() - 0.5) * 230,
          vy: -220 - Math.random() * 180,
          staticItem: false,
          phase: Math.random() * 6,
        });
      }
    }

    _updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.life -= dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;

        if (pr.life <= 0 || pr.x < -80 || pr.x > this.currentLevel.worldWidth + 80) {
          this.projectiles.splice(i, 1);
          continue;
        }

        if (pr.kind === "player_wave") {
          for (let j = 0; j < this.enemies.length; j++) {
            const en = this.enemies[j];
            if (en.dead || en.state === "dying" || pr.hitIds.has(en.id)) continue;
            if (Collision.rectsOverlap(pr, en)) {
              pr.hitIds.add(en.id);
              const res = en.takeDamage(
                pr.damage,
                pr.x,
                { type: "special", isCombo: true, breaksArmor: true, knockbackX: 240, knockbackY: -120 },
                this.particles,
                this.audio
              );
              if (res === "killed") this._onEnemyKilled(en);
            }
          }
        } else {
          // Enemy / Boss projectile
          if (Collision.rectsOverlap(pr, this.player)) {
            this.player.takeDamage(pr.damage, pr.x, this.particles, this.audio);
            this.particles.addHitBurst(pr.x + pr.width * 0.5, pr.y + pr.height * 0.5, "#ff2e55", 8, false);
            this.projectiles.splice(i, 1);
          }
        }
      }
    }

    _updateCoins(dt) {
      const pcx = this.player.x + this.player.width * 0.5;
      const pcy = this.player.y + this.player.height * 0.5;

      for (let i = this.coinsList.length - 1; i >= 0; i--) {
        const c = this.coinsList[i];
        if (!c.staticItem) {
          c.vy += 1100 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.vx *= 0.96;

          if (c.y + c.height >= this.currentLevel.groundY) {
            c.y = this.currentLevel.groundY - c.height;
            c.vy = -c.vy * 0.42;
            if (Math.abs(c.vy) < 40) c.vy = 0;
          }
          c.x = Math.max(20, Math.min(this.currentLevel.worldWidth - 40, c.x));
        }

        // Gentle magnet when player is close
        const dx = pcx - (c.x + c.width * 0.5);
        const dy = pcy - (c.y + c.height * 0.5);
        const dist = Math.hypot(dx, dy);
        if (dist < 85 && dist > 1) {
          c.x += (dx / dist) * 320 * dt;
          c.y += (dy / dist) * 320 * dt;
        }

        if (Collision.rectsOverlap(c, this.player)) {
          this.coins += 1;
          this.score += 35;
          this.audio.playCoin();
          this.particles.addHitBurst(c.x + 10, c.y + 10, "#fbbf24", 6, false);
          this.particles.addDamageNumber(c.x + 10, c.y - 6, "+1 ◆", "coin");
          this.coinsList.splice(i, 1);
        }
      }
    }

    _completeCurrentLevel() {
      this.gameState = "victory_pose";
      this.player.victoryLocked = true;
      this.endDelayTimer = 1.45;
      this.score += this.currentLevel.completionBonus;
      this.ui.markLevelCompleted(this.currentLevel.id, this.score);
      this.audio.stopMusic();
      this.audio.playVictory();
      this.particles.addShockwave(
        this.player.x + this.player.width * 0.5,
        this.player.y + this.player.height * 0.5,
        "#ffffff",
        180,
        0.5
      );
    }

    render() {
      const ctx = this.ctx;
      ctx.save();

      // Clear
      ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);

      // Screen Shake
      let sx = 0;
      let sy = 0;
      if (this.shakeTimer > 0) {
        sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
        sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      }

      // 1. Background & Parallax
      Levels.renderBackground(
        ctx,
        this.currentLevel,
        this.cameraX + sx * 0.3,
        this.viewWidth,
        this.viewHeight,
        this.globalTime
      );

      // 2. World-space Entities
      ctx.save();
      ctx.translate(-this.cameraX + sx, sy);

      // Ambient motes behind entities
      this.particles.renderAmbient(ctx);

      // Terrain & Platforms
      Levels.renderForegroundTerrain(ctx, this.currentLevel, this.cameraX, this.viewWidth, this.viewHeight);

      if (this.gameState !== "menu") {
        // Coins
        for (let i = 0; i < this.coinsList.length; i++) {
          Animations.renderCoin(ctx, this.coinsList[i], this.globalTime);
        }

        // Enemies & Boss
        for (let i = 0; i < this.enemies.length; i++) {
          this.enemies[i].render(ctx);
        }

        // Player
        this.player.render(ctx);

        // Projectiles
        this._renderProjectiles(ctx);

        // Foreground VFX (slash arcs, red lightning, sparks, damage numbers)
        this.particles.renderEffects(ctx);
      }

      ctx.restore();
      ctx.restore();
    }

    _renderProjectiles(ctx) {
      for (let i = 0; i < this.projectiles.length; i++) {
        const pr = this.projectiles[i];
        const cx = pr.x + pr.width * 0.5;
        const cy = pr.y + pr.height * 0.5;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pr.facing, 1);

        if (pr.kind === "player_wave") {
          ctx.shadowColor = "#ff2e55";
          ctx.shadowBlur = 18;
          ctx.strokeStyle = "#ff2e55";
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(-10, 0, 28, -1.05, 1.05);
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(-7, 0, 28, -0.95, 0.95);
          ctx.stroke();
        } else if (pr.kind === "boss_fireball") {
          ctx.shadowColor = "#ff2e55";
          ctx.shadowBlur = 16;
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 14);
          grad.addColorStop(0, "#fef3c7");
          grad.addColorStop(0.5, "#ff2e55");
          grad.addColorStop(1, "rgba(127, 10, 36, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // enemy_wave / boss_wave
          ctx.shadowColor = "#e11d48";
          ctx.shadowBlur = 14;
          ctx.fillStyle = "#ff2e55";
          ctx.beginPath();
          ctx.moveTo(-12, -20);
          ctx.quadraticCurveTo(16, 0, -12, 20);
          ctx.quadraticCurveTo(2, 0, -12, -20);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  return GameEngine;
})();
