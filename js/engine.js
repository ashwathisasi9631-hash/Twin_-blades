window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.GameEngine = (function () {
  const {
    InputManager,
    AudioManager,
    Collision,
    ParticleSystem,
    Player,
    Entities,
    Levels,
    UI,
  } = window.TwinBlades;

  class GameEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = canvas.width;
      this.height = canvas.height;
      this.centerX = this.width / 2;
      this.centerY = 398;

      this.audio = new AudioManager();
      this.particles = new ParticleSystem();
      this.player = new Player(this.centerX, this.centerY);

      this.input = new InputManager(canvas, () => ({
        x: this.centerX,
        y: this.centerY,
      }));

      this.ui = new UI({
        onStartLevel: (id) => this.startLevel(id),
        onPauseToggle: () => this.togglePause(),
        onResume: () => this.resume(),
        onRestart: () => this.restartLevel(),
        onMainMenu: () => this.goToMenu(),
        onMuteToggle: () => this.toggleMute(),
      });

      this.input.callbacks.onPauseToggle = () => this.togglePause();
      this.input.callbacks.onRestart = () => {
        if (this.gameState !== "menu") this.restartLevel();
      };
      this.input.callbacks.onMuteToggle = () => this.toggleMute();

      // State: "menu" | "playing" | "paused" | "ended"
      this.gameState = "menu";
      this.currentLevelId = 1;
      this.levelConfig = Levels.getLevel(1);

      this.entities = [];
      this.score = 0;
      this.combo = 1;
      this.bestCombo = 1;
      this.dualHits = 0;
      this.timeLeft = 90;

      // Level progression tracking
      this.stageIndex = 0;
      this.pairIndex = 0;
      this.waveTime = 0;
      this.spawnedHazardIndices = new Set();

      this.bannerText = "";
      this.bannerTimer = 0;
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.lastTime = performance.now();

      this.ambientStars = this._createAmbientStars(32);
      this.ui.showScreen("menu");
    }

    _createAmbientStars(count) {
      const list = [];
      for (let i = 0; i < count; i++) {
        list.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
        });
      }
      return list;
    }

    start() {
      this.lastTime = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.update(dt);
        this.render();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    toggleMute() {
      const muted = this.audio.toggleMute();
      this.ui.setMuted(muted);
    }

    goToMenu() {
      this.gameState = "menu";
      this.entities.length = 0;
      this.particles.clear();
      this.input.reset();
      this.ui.showScreen("menu");
    }

    togglePause() {
      if (this.gameState === "playing") {
        this.gameState = "paused";
        this.ui.showScreen("paused");
      } else if (this.gameState === "paused") {
        this.resume();
      }
    }

    resume() {
      if (this.gameState !== "paused") return;
      // Discard any blade triggers queued while paused so resuming does not phantom-slash
      this.input.consumeTriggers();
      this.gameState = "playing";
      this.ui.showScreen("playing");
    }

    restartLevel() {
      this.startLevel(this.currentLevelId);
    }

    startLevel(levelId) {
      this.currentLevelId = levelId;
      this.levelConfig = Levels.getLevel(levelId);

      this.player.reset(this.centerX, this.centerY);
      this.input.reset();
      this.particles.clear();
      this.entities.length = 0;

      this.score = 0;
      this.combo = 1;
      this.bestCombo = 1;
      this.dualHits = 0;
      this.timeLeft = this.levelConfig.timeLimit;
      this.stageIndex = 0;
      this.pairIndex = 0;
      this.waveTime = 0;
      this.spawnedHazardIndices.clear();
      this.shakeTimer = 0;

      this.gameState = "playing";
      this.ui.showScreen("playing");

      if (levelId === 1) {
        this._spawnLevel1Stage(0);
      } else {
        this._spawnLevel2Wave(0);
      }
      this._syncHud();
    }

    _showBanner(text, duration = 2.0) {
      this.bannerText = text;
      this.bannerTimer = duration;
    }

    _spawnLevel1Stage(stepIdx) {
      this.stageIndex = stepIdx;
      this.pairIndex = 0;
      const step = this.levelConfig.steps[stepIdx];
      this.entities.length = 0;

      if (step.type === "static_single") {
        this._showBanner("STEP 1: STATIC OBSTACLES — AIM EACH BLADE!", 2.4);
        for (const s of step.spawns) {
          this.entities.push(
            Entities.createStaticObstacle({
              cx: this.centerX,
              cy: this.centerY,
              angle: s.angle,
              distance: s.distance,
              blade: s.blade,
              hint: s.hint,
            })
          );
        }
      } else if (step.type === "static_pairs") {
        this._showBanner("STEP 2: DUAL STATIC SEALS — STRIKE TWO ANGLES!", 2.4);
        this._spawnLevel1Pair(0);
      }
    }

    _spawnLevel1Pair(pairIdx) {
      const step = this.levelConfig.steps[1];
      const pair = step.pairs[pairIdx];
      if (!pair) return;

      this.entities.push(
        Entities.createStaticObstacle({
          cx: this.centerX,
          cy: this.centerY,
          angle: pair.left.angle,
          distance: pair.left.distance,
          blade: "left",
          pairId: pair.pairId,
          hint: `CRIMSON · ${pair.left.hint}`,
        }),
        Entities.createStaticObstacle({
          cx: this.centerX,
          cy: this.centerY,
          angle: pair.right.angle,
          distance: pair.right.distance,
          blade: "right",
          pairId: pair.pairId,
          hint: `AZURE · ${pair.right.hint}`,
        })
      );
    }

    _spawnLevel2Wave(waveIdx) {
      this.stageIndex = waveIdx;
      this.pairIndex = 0;
      this.waveTime = 0;
      this.spawnedHazardIndices.clear();

      const wave = this.levelConfig.waves[waveIdx];
      this._showBanner(`${wave.stepLabel}: DUAL TARGETS & HAZARDS!`, 2.3);
      this._spawnLevel2Pair(0);
    }

    _spawnLevel2Pair(pairIdx) {
      const wave = this.levelConfig.waves[this.stageIndex];
      const pair = wave.dualPairs[pairIdx];
      if (!pair) return;

      this.entities.push(
        Entities.createDualTarget({
          cx: this.centerX,
          cy: this.centerY,
          angle: pair.left.angle,
          distance: pair.left.distance,
          angularSpeed: pair.left.angularSpeed,
          blade: "left",
          pairId: pair.pairId,
        }),
        Entities.createDualTarget({
          cx: this.centerX,
          cy: this.centerY,
          angle: pair.right.angle,
          distance: pair.right.distance,
          angularSpeed: pair.right.angularSpeed,
          blade: "right",
          pairId: pair.pairId,
        })
      );
    }

    update(dt) {
      this.particles.update(dt);

      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      if (this.bannerTimer > 0) {
        this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      }

      if (this.gameState !== "playing") return;

      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this._finishLevel(false, "Time expired before completing the arena.");
        return;
      }

      const inputState = this.input.consumeTriggers();
      this.player.update(dt, inputState, this.audio);

      // Spawn scheduled dynamic hazards in Level 2
      if (this.currentLevelId === 2) {
        this.waveTime += dt;
        const wave = this.levelConfig.waves[this.stageIndex];
        wave.hazards.forEach((h, idx) => {
          if (!this.spawnedHazardIndices.has(idx) && this.waveTime >= h.delay) {
            this.spawnedHazardIndices.add(idx);
            this.entities.push(
              Entities.createDynamicHazard({
                cx: this.centerX,
                cy: this.centerY,
                angle: h.angle,
                speed: h.speed,
                blade: h.blade,
                swirl: h.swirl || 0,
              })
            );
          }
        });
      }

      // Update entities
      for (const e of this.entities) {
        if (e.alive) Entities.updateEntity(e, dt);
      }

      // Check blade attacks against entities
      this._resolveBladeHits(this.player.leftBlade);
      this._resolveBladeHits(this.player.rightBlade);

      // Check dynamic hazard collisions with player body
      for (const e of this.entities) {
        if (!e.alive || e.kind !== "dynamic_hazard" || e.telegraph > 0) continue;
        if (
          Collision.circleIntersectsCircle(
            this.player.x,
            this.player.y,
            this.player.radius,
            e.x,
            e.y,
            e.radius
          )
        ) {
          e.alive = false;
          const hurt = this.player.takeDamage(1);
          if (hurt) {
            this.combo = 1;
            this.audio.playDamage();
            this._triggerShake(0.22, 8);
            this.particles.spawnBurst(this.player.x, this.player.y, "#ef4444", 18, 240);
            this.particles.spawnText(this.player.x, this.player.y - 36, "-1 HP", "#ff5577", 1.15);
            if (this.player.hp <= 0) {
              this._finishLevel(false, "Your guard was broken by incoming hazards.");
              return;
            }
          }
        }
      }

      // Clean up dead entities
      this.entities = this.entities.filter((e) => e.alive);

      // Check step / wave / level progression
      this._checkProgression();
      this._syncHud();
    }

    _resolveBladeHits(blade) {
      if (blade.slashTimer <= 0) return;

      for (const e of this.entities) {
        if (!e.alive || blade.hitTargets.has(e.id)) continue;

        const hit = Collision.bladeHitsCircle(
          this.player.x,
          this.player.y,
          blade.angle,
          this.player.reachMin,
          this.player.reachMax,
          this.player.halfCone,
          e.x,
          e.y,
          e.radius
        );

        if (!hit) continue;
        blade.hitTargets.add(e.id);

        if (e.blade !== "any" && e.blade !== blade.side) {
          e.wrongFlash = 0.22;
          this.combo = 1;
          this.audio.playDeflect();
          const msg = e.blade === "left" ? "USE CRIMSON!" : "USE AZURE!";
          this.particles.spawnText(e.x, e.y - 26, msg, "#f8fafc", 0.9);
          continue;
        }

        if (e.kind === "dynamic_hazard") {
          e.alive = false;
          const pts = 120 * this.combo;
          this.score += pts;
          this.combo += 1;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          this.audio.playHit(false);
          this.particles.spawnBurst(e.x, e.y, blade.primaryColor, 14, 210);
          this.particles.spawnRing(e.x, e.y, 44, blade.primaryColor, 3);
          this.particles.spawnText(e.x, e.y - 22, `PARRY +${pts}`, "#fde047", 1.0);
          continue;
        }

        if (e.shatterOnSingle) {
          e.alive = false;
          const pts = 100 * this.combo;
          this.score += pts;
          this.combo += 1;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          this.audio.playHit(false);
          this.particles.spawnBurst(e.x, e.y, blade.primaryColor, 16, 220);
          this.particles.spawnRing(e.x, e.y, 48, blade.primaryColor, 3.5);
          this.particles.spawnText(e.x, e.y - 24, `+${pts}`, blade.highlightColor, 1.05);
          continue;
        }

        // Paired obstacle or dual simultaneous target
        const partner = this.entities.find(
          (other) => other.alive && other.id !== e.id && other.pairId === e.pairId
        );

        if (partner && partner.primedTimer > 0) {
          e.alive = false;
          partner.alive = false;
          this.dualHits += 1;
          this.combo += 1;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          const pts = 250 * this.combo;
          this.score += pts;

          this.audio.playHit(true);
          this._triggerShake(0.14, 5);
          this.particles.spawnSyncBeam(e.x, e.y, partner.x, partner.y);
          this.particles.spawnBurst(e.x, e.y, "#ff3358", 16, 240);
          this.particles.spawnBurst(partner.x, partner.y, "#22d3ee", 16, 240);
          this.particles.spawnRing(e.x, e.y, 56, "#fde047", 4);
          this.particles.spawnRing(partner.x, partner.y, 56, "#fde047", 4);
          this.particles.spawnText(
            (e.x + partner.x) / 2,
            (e.y + partner.y) / 2 - 20,
            `DUAL SYNC +${pts}!`,
            "#fde047",
            1.2
          );
        } else {
          e.primedTimer = e.primedMax;
          this.audio.playHit(false);
          this.particles.spawnRing(e.x, e.y, 42, "#fde047", 3);
          this.particles.spawnText(e.x, e.y - 24, "PRIMED!", "#fde047", 0.95);
        }
      }
    }

    _checkProgression() {
      if (this.currentLevelId === 1) {
        const remainingObstacles = this.entities.filter((e) => e.kind === "static_obstacle");
        if (remainingObstacles.length > 0) return;

        if (this.stageIndex === 0) {
          this.audio.playStepClear();
          this._spawnLevel1Stage(1);
        } else {
          const step2 = this.levelConfig.steps[1];
          this.pairIndex += 1;
          if (this.pairIndex < step2.pairs.length) {
            this._spawnLevel1Pair(this.pairIndex);
          } else {
            this.score += Math.round(this.timeLeft * 10);
            this._finishLevel(true);
          }
        }
      } else {
        const remainingTargets = this.entities.filter((e) => e.kind === "dual_target");
        if (remainingTargets.length > 0) return;

        const wave = this.levelConfig.waves[this.stageIndex];
        this.pairIndex += 1;
        if (this.pairIndex < wave.dualPairs.length) {
          this._spawnLevel2Pair(this.pairIndex);
        } else {
          // Advance wave once dual pairs are cleared (clear leftover hazards smoothly)
          this.entities.length = 0;
          if (this.stageIndex + 1 < this.levelConfig.waves.length) {
            this.audio.playStepClear();
            this._spawnLevel2Wave(this.stageIndex + 1);
          } else {
            this.score += Math.round(this.timeLeft * 12);
            this._finishLevel(true);
          }
        }
      }
    }

    _finishLevel(won, reason = "") {
      this.gameState = "ended";
      if (won) this.audio.playWin();
      else this.audio.playLose();

      this._syncHud();
      this.ui.showEndScreen({
        won,
        levelId: this.currentLevelId,
        reason,
        score: this.score,
        timeLeft: this.timeLeft,
        dualHits: this.dualHits,
        bestCombo: this.bestCombo,
      });
    }

    _syncHud() {
      const stage =
        this.currentLevelId === 1
          ? this.levelConfig.steps[this.stageIndex]
          : this.levelConfig.waves[this.stageIndex];

      this.ui.updateHud({
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        leftAngle: this.player.leftBlade.angle,
        rightAngle: this.player.rightBlade.angle,
        leftSlashing: this.player.leftBlade.slashTimer > 0,
        rightSlashing: this.player.rightBlade.slashTimer > 0,
        levelId: this.currentLevelId,
        levelName: this.levelConfig.name,
        stepLabel: stage ? stage.stepLabel : "",
        objective: stage ? stage.objective : "",
        timeLeft: this.timeLeft,
        score: this.score,
        combo: this.combo,
      });
    }

    _triggerShake(duration, intensity) {
      this.shakeTimer = Math.max(this.shakeTimer, duration);
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }

    render() {
      const ctx = this.ctx;
      ctx.save();

      if (this.shakeTimer > 0) {
        const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
        const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
        ctx.translate(sx, sy);
      }

      // Single-screen arena backdrop
      const bgGrad = ctx.createRadialGradient(
        this.centerX,
        this.centerY,
        40,
        this.centerX,
        this.centerY,
        620
      );
      bgGrad.addColorStop(0, this.currentLevelId === 1 ? "#121b33" : "#1a1333");
      bgGrad.addColorStop(1, "#060912");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Subtle starfield
      const nowSec = performance.now() * 0.001;
      for (const s of this.ambientStars) {
        const a = 0.2 + 0.25 * Math.sin(nowSec * 1.5 + s.phase);
        ctx.fillStyle = `rgba(226, 232, 240, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Arena concentric guide rings & 8-way compass ticks
      this._renderArenaFloor(ctx);

      if (this.gameState !== "menu") {
        Entities.renderPairTethers(ctx, this.entities);
        for (const e of this.entities) {
          Entities.renderEntity(ctx, e);
        }
        this.player.render(ctx);
      } else {
        this.player.render(ctx);
      }

      this.particles.render(ctx);

      // Step/Wave announcement banner
      if (this.bannerTimer > 0 && this.gameState === "playing") {
        const alpha = Math.min(1, this.bannerTimer * 1.6);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
        ctx.lineWidth = 1.5;
        const bw = 540;
        const bh = 42;
        const bx = this.centerX - bw / 2;
        const by = 112;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 10);
        ctx.fill();
        ctx.stroke();

        ctx.font = '800 16px "Segoe UI", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fde047";
        ctx.fillText(this.bannerText, this.centerX, by + bh / 2);
        ctx.restore();
      }

      ctx.restore();
    }

    _renderArenaFloor(ctx) {
      ctx.save();
      ctx.translate(this.centerX, this.centerY);

      const radii = [90, 158, 215, 310];
      radii.forEach((r, idx) => {
        ctx.strokeStyle =
          idx === 2 ? "rgba(148, 163, 184, 0.18)" : "rgba(148, 163, 184, 0.09)";
        ctx.lineWidth = idx === 2 ? 1.5 : 1;
        ctx.setLineDash(idx === 2 ? [6, 8] : []);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // 8-direction radial axis lines
      ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 48, Math.sin(a) * 48);
        ctx.lineTo(Math.cos(a) * 310, Math.sin(a) * 310);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  return GameEngine;
})();
