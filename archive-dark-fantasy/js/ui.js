window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.UI = (function () {
  const PROGRESS_KEY = "twin_blades_progress_v1";

  class UIManager {
    constructor(audio, levelsData) {
      this.audio = audio;
      this.levels = levelsData;
      this.callbacks = {};

      this.progress = this._loadProgress();
      this._cacheElements();
      this._bindControls();
      this.syncAudioControls();
      this.refreshProgressDisplays();
    }

    _loadProgress() {
      const defaults = { unlockedLevel: 1, completedLevels: [], bestScore: 0 };
      try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1)),
          completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
          bestScore: Number(parsed.bestScore) || 0,
        };
      } catch (_) {
        return defaults;
      }
    }

    _saveProgress() {
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(this.progress));
      } catch (_) {
        // Ignore storage errors
      }
    }

    markLevelCompleted(levelId, score) {
      if (!this.progress.completedLevels.includes(levelId)) {
        this.progress.completedLevels.push(levelId);
      }
      if (levelId < 5 && this.progress.unlockedLevel < levelId + 1) {
        this.progress.unlockedLevel = levelId + 1;
      }
      if (score > this.progress.bestScore) {
        this.progress.bestScore = score;
      }
      this._saveProgress();
      this.refreshProgressDisplays();
    }

    resetProgress() {
      this.progress = { unlockedLevel: 1, completedLevels: [], bestScore: 0 };
      this._saveProgress();
      this.refreshProgressDisplays();
      this.renderLevelCards();
    }

    _cacheElements() {
      this.screens = {
        main: document.getElementById("screen-main-menu"),
        levels: document.getElementById("screen-level-select"),
        controls: document.getElementById("screen-controls"),
        settings: document.getElementById("screen-settings"),
        pause: document.getElementById("screen-pause"),
        complete: document.getElementById("screen-level-complete"),
        gameOver: document.getElementById("screen-game-over"),
        finalVictory: document.getElementById("screen-final-victory"),
      };

      this.curtain = document.getElementById("transition-curtain");
      this.hud = document.getElementById("hud");
      this.hpFill = document.getElementById("hud-hp-fill");
      this.hpLag = document.getElementById("hud-hp-lag");
      this.hpText = document.getElementById("hud-hp-text");
      this.energyFill = document.getElementById("hud-energy-fill");
      this.energyText = document.getElementById("hud-energy-text");

      this.pillLeft = document.getElementById("pill-left-blade");
      this.pillRight = document.getElementById("pill-right-blade");
      this.pillSpecial = document.getElementById("pill-special");
      this.cdLeft = document.getElementById("cd-left-blade");
      this.cdRight = document.getElementById("cd-right-blade");
      this.cdSpecial = document.getElementById("cd-special");

      this.levelTitle = document.getElementById("hud-level-title");
      this.objectiveBanner = document.getElementById("hud-objective");
      this.coinsEl = document.getElementById("hud-coins");
      this.scoreEl = document.getElementById("hud-score");
      this.toastEl = document.getElementById("hud-toast");

      this.bossHud = document.getElementById("boss-hud");
      this.bossName = document.getElementById("boss-name");
      this.bossPhase = document.getElementById("boss-phase");
      this.bossHpFill = document.getElementById("boss-hp-fill");
      this.bossHpLag = document.getElementById("boss-hp-lag");
      this.bossHpText = document.getElementById("boss-hp-text");

      this.levelCardsGrid = document.getElementById("level-cards-grid");
      this.menuProgressSummary = document.getElementById("menu-progress-summary");
      this.pauseLevelLabel = document.getElementById("pause-level-label");

      this.sliderMusic = document.getElementById("slider-music");
      this.sliderSfx = document.getElementById("slider-sfx");
      this.valMusic = document.getElementById("val-music");
      this.valSfx = document.getElementById("val-sfx");
      this.btnMuteToggle = document.getElementById("btn-mute-toggle");

      this.pauseSliderMusic = document.getElementById("pause-slider-music");
      this.pauseSliderSfx = document.getElementById("pause-slider-sfx");
      this.pauseValMusic = document.getElementById("pause-val-music");
      this.pauseValSfx = document.getElementById("pause-val-sfx");
    }

    _bindControls() {
      const click = (id, fn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("click", () => {
          this.audio.playUiClick();
          fn();
        });
      };

      click("btn-start-game", () => {
        const startLvl = Math.min(5, this.progress.unlockedLevel);
        if (this.callbacks.onStartLevel) this.callbacks.onStartLevel(startLvl, true);
      });
      click("btn-level-select", () => {
        this.renderLevelCards();
        this.showScreen("levels");
      });
      click("btn-controls", () => this.showScreen("controls"));
      click("btn-settings", () => this.showScreen("settings"));
      click("btn-back-from-levels", () => this.showScreen("main"));
      click("btn-back-from-controls", () => this.showScreen("main"));
      click("btn-back-from-settings", () => this.showScreen("main"));
      click("btn-reset-progress", () => this.resetProgress());

      click("btn-hud-pause", () => {
        if (this.callbacks.onPauseToggle) this.callbacks.onPauseToggle();
      });
      click("btn-resume", () => {
        if (this.callbacks.onResume) this.callbacks.onResume();
      });
      click("btn-restart-level", () => {
        if (this.callbacks.onRestartLevel) this.callbacks.onRestartLevel();
      });
      click("btn-pause-main-menu", () => {
        if (this.callbacks.onMainMenu) this.callbacks.onMainMenu();
      });

      click("btn-next-level", () => {
        if (this.callbacks.onNextLevel) this.callbacks.onNextLevel();
      });
      click("btn-replay-completed", () => {
        if (this.callbacks.onRestartLevel) this.callbacks.onRestartLevel();
      });
      click("btn-complete-menu", () => {
        if (this.callbacks.onMainMenu) this.callbacks.onMainMenu();
      });

      click("btn-retry-level", () => {
        if (this.callbacks.onRestartLevel) this.callbacks.onRestartLevel();
      });
      click("btn-gameover-menu", () => {
        if (this.callbacks.onMainMenu) this.callbacks.onMainMenu();
      });

      click("btn-play-again", () => {
        if (this.callbacks.onStartLevel) this.callbacks.onStartLevel(1, true);
      });
      click("btn-victory-levels", () => {
        this.renderLevelCards();
        this.showScreen("levels");
      });
      click("btn-victory-menu", () => {
        if (this.callbacks.onMainMenu) this.callbacks.onMainMenu();
      });

      const bindMusicSlider = (slider) => {
        slider.addEventListener("input", (e) => {
          this.audio.unlock();
          this.audio.setMusicVolume(Number(e.target.value) / 100);
          this.syncAudioControls();
        });
      };
      const bindSfxSlider = (slider) => {
        slider.addEventListener("input", (e) => {
          this.audio.unlock();
          this.audio.setSfxVolume(Number(e.target.value) / 100);
          this.syncAudioControls();
        });
      };
      bindMusicSlider(this.sliderMusic);
      bindMusicSlider(this.pauseSliderMusic);
      bindSfxSlider(this.sliderSfx);
      bindSfxSlider(this.pauseSliderSfx);

      this.btnMuteToggle.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.syncAudioControls();
      });
    }

    syncAudioControls() {
      const mPct = Math.round(this.audio.musicVolume * 100);
      const sPct = Math.round(this.audio.sfxVolume * 100);
      this.sliderMusic.value = mPct;
      this.pauseSliderMusic.value = mPct;
      this.valMusic.textContent = `${mPct}%`;
      this.pauseValMusic.textContent = `${mPct}%`;

      this.sliderSfx.value = sPct;
      this.pauseSliderSfx.value = sPct;
      this.valSfx.textContent = `${sPct}%`;
      this.pauseValSfx.textContent = `${sPct}%`;

      this.btnMuteToggle.textContent = this.audio.muted ? "Muted" : "Unmuted";
    }

    refreshProgressDisplays() {
      const count = this.progress.completedLevels.length;
      const unlocked = this.progress.unlockedLevel;
      this.menuProgressSummary.textContent =
        `Progress: Level ${unlocked} of 5 Unlocked • Realms Conquered: ${count}/5 • Best Score: ${this.progress.bestScore}`;
    }

    renderLevelCards() {
      this.levelCardsGrid.innerHTML = "";
      this.levels.forEach((lvl) => {
        const unlocked = lvl.id <= this.progress.unlockedLevel;
        const completed = this.progress.completedLevels.includes(lvl.id);

        const card = document.createElement("button");
        card.className = `level-card ${unlocked ? "unlocked" : "locked"}`;
        card.disabled = !unlocked;
        card.innerHTML = `
          <div>
            <div class="level-card-num">LEVEL ${lvl.id} • ${lvl.difficulty.toUpperCase()}</div>
            <div class="level-card-title">${lvl.name}</div>
            <div class="level-card-desc">${lvl.description}</div>
          </div>
          <div class="level-card-meta">
            <span class="${completed ? "badge-done" : unlocked ? "badge-open" : "badge-lock"}">
              ${completed ? "✓ Completed" : unlocked ? "⚔ Playable" : "🔒 Locked"}
            </span>
            <span>${unlocked ? "Enter ➔" : ""}</span>
          </div>
        `;
        if (unlocked) {
          card.addEventListener("click", () => {
            this.audio.playUiClick();
            if (this.callbacks.onStartLevel) this.callbacks.onStartLevel(lvl.id, true);
          });
        }
        this.levelCardsGrid.appendChild(card);
      });
    }

    showScreen(name) {
      Object.keys(this.screens).forEach((key) => {
        this.screens[key].classList.toggle("active", key === name);
      });
      if (name === null) {
        this.hud.classList.remove("hidden");
      } else {
        this.hud.classList.add("hidden");
      }
    }

    fadeTransition(midCallback) {
      this.curtain.classList.add("active");
      setTimeout(() => {
        if (midCallback) midCallback();
        setTimeout(() => {
          this.curtain.classList.remove("active");
        }, 120);
      }, 240);
    }

    showToast(text, durationMs = 3400) {
      if (!text) {
        this.toastEl.classList.add("hidden");
        return;
      }
      this.toastEl.textContent = text;
      this.toastEl.classList.remove("hidden");
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, durationMs);
    }

    updateHUD(player, level, objectiveText, coins, score, activeBoss) {
      const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
      this.hpFill.style.width = `${hpPct}%`;
      this.hpLag.style.width = `${hpPct}%`;
      this.hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;

      const enPct = Math.max(0, Math.min(100, (player.energy / player.maxEnergy) * 100));
      this.energyFill.style.width = `${enPct}%`;
      this.energyText.textContent = `${Math.floor(player.energy)} / ${player.maxEnergy}`;

      this.cdLeft.style.width = `${(player.leftCooldown / player.leftMaxCooldown) * 100}%`;
      this.cdRight.style.width = `${(player.rightCooldown / player.rightMaxCooldown) * 100}%`;
      this.cdSpecial.style.width = `${(player.specialCooldown / player.specialMaxCooldown) * 100}%`;

      this.pillLeft.classList.toggle("ready", player.leftCooldown <= 0);
      this.pillRight.classList.toggle("ready", player.rightCooldown <= 0);
      this.pillSpecial.classList.toggle("ready", player.energy >= 50 && player.specialCooldown <= 0);

      this.levelTitle.textContent = `LEVEL ${level.id} — ${level.name}`;
      this.objectiveBanner.textContent = objectiveText;
      this.coinsEl.textContent = coins;
      this.scoreEl.textContent = score;

      if (activeBoss && !activeBoss.dead) {
        this.bossHud.classList.remove("hidden");
        this.bossName.textContent = activeBoss.name;
        this.bossPhase.textContent = activeBoss.getPhaseLabel();
        const bPct = Math.max(0, Math.min(100, (activeBoss.hp / activeBoss.maxHp) * 100));
        this.bossHpFill.style.width = `${bPct}%`;
        this.bossHpLag.style.width = `${bPct}%`;
        this.bossHpText.textContent = `${Math.ceil(activeBoss.hp)} / ${activeBoss.maxHp}`;
      } else {
        this.bossHud.classList.add("hidden");
      }
    }

    showPause(level) {
      this.pauseLevelLabel.textContent = `Level ${level.id} — ${level.name}`;
      this.syncAudioControls();
      this.screens.pause.classList.add("active");
    }

    hidePause() {
      this.screens.pause.classList.remove("active");
    }

    showLevelComplete(level, kills, coins, score) {
      document.getElementById("complete-title").textContent = `LEVEL ${level.id} COMPLETED`;
      document.getElementById("complete-subtitle").textContent =
        `${level.name} has been cleared. Level ${Math.min(5, level.id + 1)} is now unlocked!`;
      document.getElementById("comp-kills").textContent = kills;
      document.getElementById("comp-coins").textContent = coins;
      document.getElementById("comp-bonus").textContent = `+${level.completionBonus}`;
      document.getElementById("comp-score").textContent = score;
      this.showScreen("complete");
    }

    showGameOver(level, coins, score) {
      document.getElementById("go-level").textContent = `Level ${level.id} — ${level.name}`;
      document.getElementById("go-coins").textContent = coins;
      document.getElementById("go-score").textContent = score;
      this.showScreen("gameOver");
    }

    showFinalVictory(coins, score) {
      document.getElementById("fv-coins").textContent = coins;
      document.getElementById("fv-score").textContent = score;
      let rank = "A — SHADOW SLAYER";
      if (score >= 9000) rank = "S+ — ETERNAL TWIN-BLADE SOVEREIGN";
      else if (score >= 6500) rank = "S — CRIMSON LEGEND";
      else if (score >= 4500) rank = "A — DEMON VANQUISHER";
      document.getElementById("fv-rank").textContent = rank;
      this.showScreen("finalVictory");
    }
  }

  return UIManager;
})();
