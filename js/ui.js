window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.UI = (function () {
  const { Collision } = window.TwinBlades;

  class UI {
    constructor(callbacks) {
      this.callbacks = callbacks;

      this.hud = document.getElementById("hud");
      this.hpFill = document.getElementById("hud-hp-fill");
      this.hpText = document.getElementById("hud-hp-text");

      this.badgeLeft = document.getElementById("badge-left-blade");
      this.badgeRight = document.getElementById("badge-right-blade");
      this.leftCompass = document.getElementById("hud-left-compass");
      this.rightCompass = document.getElementById("hud-right-compass");

      this.levelBadge = document.getElementById("hud-level-badge");
      this.stepBadge = document.getElementById("hud-step-badge");
      this.objectiveText = document.getElementById("hud-objective");

      this.timerEl = document.getElementById("hud-timer");
      this.scoreEl = document.getElementById("hud-score");
      this.comboEl = document.getElementById("hud-combo");

      this.btnMute = document.getElementById("btn-mute");
      this.btnRestartHud = document.getElementById("btn-restart-hud");
      this.btnPause = document.getElementById("btn-pause");

      this.overlayMenu = document.getElementById("overlay-menu");
      this.overlayPause = document.getElementById("overlay-pause");
      this.overlayEnd = document.getElementById("overlay-end");

      this.endStatusPill = document.getElementById("end-status-pill");
      this.endTitle = document.getElementById("end-title");
      this.endSubtitle = document.getElementById("end-subtitle");
      this.endScore = document.getElementById("end-score");
      this.endTime = document.getElementById("end-time");
      this.endDual = document.getElementById("end-dual");
      this.endCombo = document.getElementById("end-combo");
      this.btnNextLevel = document.getElementById("btn-next-level");

      this._bindButtons();
    }

    _bindButtons() {
      document.getElementById("btn-start-l1").addEventListener("click", () => {
        this.callbacks.onStartLevel(1);
      });
      document.getElementById("btn-start-l2").addEventListener("click", () => {
        this.callbacks.onStartLevel(2);
      });

      this.btnMute.addEventListener("click", () => {
        this.callbacks.onMuteToggle();
      });
      this.btnRestartHud.addEventListener("click", () => {
        this.callbacks.onRestart();
      });
      this.btnPause.addEventListener("click", () => {
        this.callbacks.onPauseToggle();
      });

      document.getElementById("btn-resume").addEventListener("click", () => {
        this.callbacks.onResume();
      });
      document.getElementById("btn-restart-pause").addEventListener("click", () => {
        this.callbacks.onRestart();
      });
      document.getElementById("btn-menu-pause").addEventListener("click", () => {
        this.callbacks.onMainMenu();
      });

      this.btnNextLevel.addEventListener("click", () => {
        this.callbacks.onStartLevel(2);
      });
      document.getElementById("btn-restart-end").addEventListener("click", () => {
        this.callbacks.onRestart();
      });
      document.getElementById("btn-menu-end").addEventListener("click", () => {
        this.callbacks.onMainMenu();
      });
    }

    setMuted(muted) {
      this.btnMute.textContent = muted ? "🔇" : "🔊";
    }

    showScreen(screen) {
      this.overlayMenu.classList.add("hidden");
      this.overlayPause.classList.add("hidden");
      this.overlayEnd.classList.add("hidden");

      if (screen === "menu") {
        this.hud.classList.add("hidden");
        this.overlayMenu.classList.remove("hidden");
      } else if (screen === "playing") {
        this.hud.classList.remove("hidden");
      } else if (screen === "paused") {
        this.hud.classList.remove("hidden");
        this.overlayPause.classList.remove("hidden");
      } else if (screen === "end") {
        this.hud.classList.remove("hidden");
        this.overlayEnd.classList.remove("hidden");
      }
    }

    formatTime(seconds) {
      const clamped = Math.max(0, Math.ceil(seconds));
      const m = Math.floor(clamped / 60);
      const s = clamped % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    updateHud(state) {
      const hpPct = (state.hp / state.maxHp) * 100;
      this.hpFill.style.width = `${hpPct}%`;
      this.hpText.textContent = `${state.hp} / ${state.maxHp}`;

      this.leftCompass.textContent = Collision.directionArrow(state.leftAngle);
      this.rightCompass.textContent = Collision.directionArrow(state.rightAngle);

      this.badgeLeft.classList.toggle("active", state.leftSlashing);
      this.badgeRight.classList.toggle("active", state.rightSlashing);

      this.levelBadge.textContent = `LEVEL ${state.levelId} / 2 · ${state.levelName.toUpperCase()}`;
      this.stepBadge.textContent = state.stepLabel;
      this.objectiveText.textContent = state.objective;

      this.timerEl.textContent = this.formatTime(state.timeLeft);
      this.timerEl.classList.toggle("low", state.timeLeft <= 15);
      this.scoreEl.textContent = state.score.toLocaleString();
      this.comboEl.textContent = `x${state.combo}`;
    }

    showEndScreen({ won, levelId, reason, score, timeLeft, dualHits, bestCombo }) {
      this.showScreen("end");

      this.endStatusPill.classList.remove("tag-win", "tag-lose");
      if (won) {
        this.endStatusPill.classList.add("tag-win");
        this.endStatusPill.textContent = levelId === 1 ? "LEVEL 1 CLEARED" : "ALL LEVELS CLEARED";
        this.endTitle.textContent = levelId === 1 ? "SANCTUM CLEARED!" : "VICTORY!";
        this.endSubtitle.textContent =
          levelId === 1
            ? "Two-step static obstacles mastered. Ready for Astral Crossfire!"
            : "You conquered dual simultaneous targets and dynamic hazards!";
      } else {
        this.endStatusPill.classList.add("tag-lose");
        this.endStatusPill.textContent = "LEVEL FAILED";
        this.endTitle.textContent = "DEFEAT";
        this.endSubtitle.textContent = reason || "Try again and control both blades independently!";
      }

      this.endScore.textContent = score.toLocaleString();
      this.endTime.textContent = this.formatTime(timeLeft);
      this.endDual.textContent = String(dualHits);
      this.endCombo.textContent = `x${bestCombo}`;

      if (won && levelId === 1) {
        this.btnNextLevel.classList.remove("hidden");
      } else {
        this.btnNextLevel.classList.add("hidden");
      }
    }
  }

  return UI;
})();
