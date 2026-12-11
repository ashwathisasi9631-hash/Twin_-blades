window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.InputManager = (function () {
  /**
   * Independent dual-direction input controller.
   * Left Blade: WASD or Left Mouse Button.
   * Right Blade: Arrow Keys (or IJKL) or Right Mouse Button.
   */
  class InputManager {
    constructor(canvas, centerProvider) {
      this.canvas = canvas;
      this.getCenter = centerProvider;
      this.keys = new Set();

      this.leftAngle = Math.PI; // default Left
      this.rightAngle = 0; // default Right

      this.leftTriggerQueue = false;
      this.rightTriggerQueue = false;
      this.leftHeld = false;
      this.rightHeld = false;

      this.callbacks = {
        onPauseToggle: null,
        onRestart: null,
        onMuteToggle: null,
      };

      this._bindEvents();
    }

    _bindEvents() {
      window.addEventListener("keydown", (e) => {
        const code = e.code;

        if (
          code === "ArrowUp" ||
          code === "ArrowDown" ||
          code === "ArrowLeft" ||
          code === "ArrowRight" ||
          code === "Space"
        ) {
          e.preventDefault();
        }

        const wasDown = this.keys.has(code);
        this.keys.add(code);

        if (!wasDown) {
          if (code === "Escape" || code === "KeyP") {
            if (this.callbacks.onPauseToggle) this.callbacks.onPauseToggle();
            return;
          }
          if (code === "KeyR") {
            if (this.callbacks.onRestart) this.callbacks.onRestart();
            return;
          }
          if (code === "KeyM") {
            if (this.callbacks.onMuteToggle) this.callbacks.onMuteToggle();
            return;
          }
          if (code === "Space") {
            this.leftTriggerQueue = true;
            this.rightTriggerQueue = true;
            return;
          }
        }

        if (this._isLeftKey(code)) {
          const vec = this._computeLeftVector();
          if (vec) {
            this.leftAngle = Math.atan2(vec.y, vec.x);
            this.leftHeld = true;
            if (!wasDown) {
              this.leftTriggerQueue = true;
            }
          }
        }

        if (this._isRightKey(code)) {
          const vec = this._computeRightVector();
          if (vec) {
            this.rightAngle = Math.atan2(vec.y, vec.x);
            this.rightHeld = true;
            if (!wasDown) {
              this.rightTriggerQueue = true;
            }
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        const code = e.code;
        this.keys.delete(code);

        if (this._isLeftKey(code)) {
          const vec = this._computeLeftVector();
          if (vec) {
            this.leftAngle = Math.atan2(vec.y, vec.x);
            this.leftHeld = true;
          } else {
            this.leftHeld = false;
          }
        }

        if (this._isRightKey(code)) {
          const vec = this._computeRightVector();
          if (vec) {
            this.rightAngle = Math.atan2(vec.y, vec.x);
            this.rightHeld = true;
          } else {
            this.rightHeld = false;
          }
        }
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
        this.leftHeld = false;
        this.rightHeld = false;
      });

      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
      });

      this.canvas.addEventListener("mousedown", (e) => {
        const angle = this._mouseToAngle(e);
        if (e.button === 0) {
          this.leftAngle = angle;
          this.leftTriggerQueue = true;
        } else if (e.button === 2) {
          this.rightAngle = angle;
          this.rightTriggerQueue = true;
        }
      });
    }

    _mouseToAngle(e) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;
      const center = this.getCenter();
      return Math.atan2(my - center.y, mx - center.x);
    }

    _isLeftKey(code) {
      return code === "KeyW" || code === "KeyA" || code === "KeyS" || code === "KeyD";
    }

    _isRightKey(code) {
      return (
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight" ||
        code === "KeyI" ||
        code === "KeyJ" ||
        code === "KeyK" ||
        code === "KeyL"
      );
    }

    _computeLeftVector() {
      let x = 0;
      let y = 0;
      if (this.keys.has("KeyA")) x -= 1;
      if (this.keys.has("KeyD")) x += 1;
      if (this.keys.has("KeyW")) y -= 1;
      if (this.keys.has("KeyS")) y += 1;
      if (x === 0 && y === 0) return null;
      return { x, y };
    }

    _computeRightVector() {
      let x = 0;
      let y = 0;
      if (this.keys.has("ArrowLeft") || this.keys.has("KeyJ")) x -= 1;
      if (this.keys.has("ArrowRight") || this.keys.has("KeyL")) x += 1;
      if (this.keys.has("ArrowUp") || this.keys.has("KeyI")) y -= 1;
      if (this.keys.has("ArrowDown") || this.keys.has("KeyK")) y += 1;
      if (x === 0 && y === 0) return null;
      return { x, y };
    }

    consumeTriggers() {
      const left = this.leftTriggerQueue;
      const right = this.rightTriggerQueue;
      this.leftTriggerQueue = false;
      this.rightTriggerQueue = false;
      return {
        left,
        right,
        leftHeld: this.leftHeld,
        rightHeld: this.rightHeld,
        leftAngle: this.leftAngle,
        rightAngle: this.rightAngle,
      };
    }

    reset() {
      this.leftAngle = Math.PI;
      this.rightAngle = 0;
      this.leftTriggerQueue = false;
      this.rightTriggerQueue = false;
      this.leftHeld = false;
      this.rightHeld = false;
    }
  }

  return InputManager;
})();
