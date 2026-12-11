window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.InputManager = (function () {
  class InputManager {
    constructor(canvas, audio) {
      this.canvas = canvas;
      this.audio = audio;

      this.keys = Object.create(null);
      this.justPressed = Object.create(null);

      this.leftAttackPressed = false;
      this.rightAttackPressed = false;
      this.specialPressed = false;
      this.jumpPressed = false;
      this.pausePressed = false;

      this._bindEvents();
    }

    _bindEvents() {
      window.addEventListener("keydown", (e) => {
        if (this.audio) this.audio.unlock();
        const code = e.code;

        if (code === "Space" || code === "ArrowUp" || code === "ArrowDown") {
          e.preventDefault();
        }

        if (!this.keys[code]) {
          this.justPressed[code] = true;
          if (code === "KeyW" || code === "ArrowUp") this.jumpPressed = true;
          if (code === "Space") this.specialPressed = true;
          if (code === "Escape") this.pausePressed = true;
        }
        this.keys[code] = true;
      });

      window.addEventListener("keyup", (e) => {
        this.keys[e.code] = false;
      });

      window.addEventListener("blur", () => {
        this.resetAll();
      });

      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
      });

      this.canvas.addEventListener("mousedown", (e) => {
        if (this.audio) this.audio.unlock();
        if (e.button === 0) {
          this.leftAttackPressed = true;
        } else if (e.button === 2) {
          this.rightAttackPressed = true;
        }
      });
    }

    isMovingLeft() {
      return !!(this.keys["KeyA"] || this.keys["ArrowLeft"]);
    }

    isMovingRight() {
      return !!(this.keys["KeyD"] || this.keys["ArrowRight"]);
    }

    isJumpHeld() {
      return !!(this.keys["KeyW"] || this.keys["ArrowUp"]);
    }

    endFrame() {
      this.justPressed = Object.create(null);
      this.leftAttackPressed = false;
      this.rightAttackPressed = false;
      this.specialPressed = false;
      this.jumpPressed = false;
      this.pausePressed = false;
    }

    resetAll() {
      this.keys = Object.create(null);
      this.endFrame();
    }
  }

  return InputManager;
})();
