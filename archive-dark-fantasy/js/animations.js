window.TwinBlades = window.TwinBlades || {};

if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const radius = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    this.beginPath();
    this.moveTo(x + radius, y);
    this.lineTo(x + w - radius, y);
    this.quadraticCurveTo(x + w, y, x + w, y + radius);
    this.lineTo(x + w, y + h - radius);
    this.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    this.lineTo(x + radius, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - radius);
    this.lineTo(x, y + radius);
    this.quadraticCurveTo(x, y, x + radius, y);
    this.closePath();
    return this;
  };
}

window.TwinBlades.Animations = (function () {
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawKatana(ctx, length, bladeColor, edgeColor, hiltColor, glowColor, glowStrength = 0) {
    ctx.save();
    if (glowStrength > 0) {
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 12 * glowStrength;
    }

    // Pommel & grip
    ctx.fillStyle = hiltColor;
    ctx.strokeStyle = "#09070c";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-13, -2.6, 13, 5.2, 2);
    ctx.fill();
    ctx.stroke();

    // Tsuba (handguard)
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.ellipse(1, 0, 2.6, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Curved Blade
    const grad = ctx.createLinearGradient(2, -3, length, 2);
    grad.addColorStop(0, bladeColor);
    grad.addColorStop(0.65, edgeColor);
    grad.addColorStop(1, "#ffffff");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(2, -3.2);
    ctx.quadraticCurveTo(length * 0.6, -4.4, length + 4, -1.2);
    ctx.lineTo(length, 2.2);
    ctx.quadraticCurveTo(length * 0.55, 1.8, 2, 2.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing fuller line
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(6, -0.5);
    ctx.quadraticCurveTo(length * 0.58, -1.4, length - 4, -0.6);
    ctx.stroke();

    ctx.restore();
  }

  function drawWarriorLeg(ctx, hipX, hipY, thighAngle, kneeAngle, isFront) {
    const thighLen = 17;
    const shinLen = 19;

    const kneeX = hipX + Math.sin(thighAngle) * thighLen;
    const kneeY = hipY + Math.cos(thighAngle) * thighLen;
    const footX = kneeX + Math.sin(thighAngle + kneeAngle) * shinLen;
    const footY = kneeY + Math.cos(thighAngle + kneeAngle) * shinLen;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Thigh (dark stocking + skin hint)
    ctx.strokeStyle = isFront ? "#1e1624" : "#120d16";
    ctx.lineWidth = 8.2;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.stroke();

    // White greave & black high boot
    ctx.strokeStyle = isFront ? "#0f0b12" : "#09070b";
    ctx.lineWidth = 7.6;
    ctx.beginPath();
    ctx.moveTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();

    // White armor knee-guard & crimson trim
    ctx.fillStyle = isFront ? "#f8fafc" : "#cbd5e1";
    ctx.strokeStyle = "#09070c";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(kneeX, kneeY, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red boot cuff
    const midX = lerp(kneeX, footX, 0.35);
    const midY = lerp(kneeY, footY, 0.35);
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.arc(midX, midY, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Sleek pointed boot foot
    ctx.save();
    ctx.translate(footX, footY);
    ctx.rotate(-(thighAngle + kneeAngle) * 0.25);
    ctx.fillStyle = isFront ? "#140f19" : "#0b080e";
    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(10, 1);
    ctx.lineTo(9, 4.5);
    ctx.lineTo(-5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawWarriorArm(ctx, sx, sy, upperAngle, foreAngle, swordOpts, isFront) {
    const upperLen = 13;
    const foreLen = 13;
    const elbowX = sx + Math.sin(upperAngle) * upperLen;
    const elbowY = sy + Math.cos(upperAngle) * upperLen;
    const handX = elbowX + Math.sin(upperAngle + foreAngle) * foreLen;
    const handY = elbowY + Math.cos(upperAngle + foreAngle) * foreLen;

    ctx.save();
    ctx.lineCap = "round";

    // Upper sleeve (black & skin)
    ctx.strokeStyle = isFront ? "#f5d0c5" : "#d9b0a5";
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(elbowX, elbowY);
    ctx.stroke();

    // White armored forearm gauntlet with red trim
    ctx.strokeStyle = isFront ? "#f8fafc" : "#cbd5e1";
    ctx.lineWidth = 5.8;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lerp(elbowX, handX, 0.2), lerp(elbowY, handY, 0.2));
    ctx.lineTo(lerp(elbowX, handX, 0.55), lerp(elbowY, handY, 0.55));
    ctx.stroke();

    // Hand + Sword
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(swordOpts.angle);
    drawKatana(
      ctx,
      swordOpts.length,
      swordOpts.bladeColor,
      swordOpts.edgeColor,
      swordOpts.hiltColor,
      swordOpts.glowColor,
      swordOpts.glowStrength
    );
    ctx.restore();

    // Gloved hand
    ctx.fillStyle = "#18111d";
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(handX, handY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Computes expressive pose angles for all 10+ player animation states.
   */
  function getPlayerPose(player) {
    const t = player.animTime;
    const state = player.animState;

    const pose = {
      bobY: 0,
      torsoTilt: 0,
      headTilt: 0,
      frontLeg: [0.14, -0.08],
      backLeg: [-0.16, 0.1],
      backArm: [-0.55, 0.55, -0.4], // upper, fore, swordAngle
      frontArm: [0.5, 0.45, 0.55],
      crimsonGlow: 0.25,
      ivoryGlow: 0.25,
      hairLift: 0,
      expression: "determined", // determined | battle | hurt | smile | fallen
    };

    if (state === "idle") {
      const breathe = Math.sin(t * 3.1);
      pose.bobY = breathe * 1.6;
      pose.torsoTilt = 0.04 + breathe * 0.02;
      pose.frontLeg = [0.22, -0.1];
      pose.backLeg = [-0.24, 0.14];
      pose.backArm = [-0.72 + breathe * 0.05, 0.68, -0.55];
      pose.frontArm = [0.58 - breathe * 0.05, 0.52, 0.62];
    } else if (state === "walking") {
      const c = Math.sin(t * 9);
      pose.bobY = Math.abs(Math.cos(t * 9)) * -3;
      pose.torsoTilt = 0.12;
      pose.frontLeg = [c * 0.52, c > 0 ? -0.18 : 0.45];
      pose.backLeg = [-c * 0.52, c < 0 ? -0.18 : 0.45];
      pose.backArm = [-0.55 - c * 0.22, 0.55, -0.35];
      pose.frontArm = [0.45 + c * 0.22, 0.5, 0.7];
      pose.hairLift = 0.2;
    } else if (state === "running") {
      const c = Math.sin(t * 14.5);
      pose.bobY = Math.abs(Math.cos(t * 14.5)) * -4.5;
      pose.torsoTilt = 0.28;
      pose.headTilt = -0.1;
      pose.frontLeg = [c * 0.85, c > 0 ? -0.25 : 0.72];
      pose.backLeg = [-c * 0.85, c < 0 ? -0.25 : 0.72];
      pose.backArm = [-0.95 - c * 0.25, 0.35, -1.15];
      pose.frontArm = [-0.55 + c * 0.2, 0.25, 2.2];
      pose.hairLift = 0.55;
      pose.crimsonGlow = 0.55;
      pose.ivoryGlow = 0.55;
    } else if (state === "jumping") {
      pose.torsoTilt = 0.14;
      pose.frontLeg = [0.55, 0.75];
      pose.backLeg = [-0.35, 0.55];
      pose.backArm = [-1.15, 0.4, -0.95];
      pose.frontArm = [0.95, 0.5, 0.25];
      pose.hairLift = -0.35;
    } else if (state === "falling") {
      pose.torsoTilt = -0.06;
      pose.frontLeg = [0.35, 0.45];
      pose.backLeg = [-0.25, 0.35];
      pose.backArm = [-1.45, 0.35, -1.25];
      pose.frontArm = [1.25, 0.35, -0.45];
      pose.hairLift = -0.75;
    } else if (state === "attack_left") {
      // Crimson Fang fast forward slash
      const p = Math.min(1, player.attackVisualTimer / 0.24);
      const swing = lerp(-1.8, 1.55, 1 - Math.pow(1 - p, 2));
      pose.torsoTilt = 0.32;
      pose.frontLeg = [0.65, -0.22];
      pose.backLeg = [-0.58, 0.35];
      pose.frontArm = [swing, 0.25, swing - 1.35];
      pose.backArm = [-0.9, 0.4, -0.8];
      pose.crimsonGlow = 1.6;
      pose.hairLift = 0.65;
      pose.expression = "battle";
    } else if (state === "attack_right") {
      // Ivory Gale sweeping heavy upward/cross slash
      const p = Math.min(1, player.attackVisualTimer / 0.28);
      const swing = lerp(1.5, -1.95, 1 - Math.pow(1 - p, 2));
      pose.torsoTilt = 0.22;
      pose.frontLeg = [0.55, 0.1];
      pose.backLeg = [-0.48, 0.25];
      pose.backArm = [swing, 0.2, swing - 1.25];
      pose.frontArm = [0.7, 0.55, 1.1];
      pose.ivoryGlow = 1.6;
      pose.hairLift = 0.65;
      pose.expression = "battle";
    } else if (state === "attack_dual") {
      // Special Twin Tempest whirlwind cross slash
      const p = Math.min(1, player.attackVisualTimer / 0.45);
      const spin = p * Math.PI * 2.2;
      pose.torsoTilt = 0.25;
      pose.frontLeg = [0.65, 0.35];
      pose.backLeg = [-0.55, 0.35];
      pose.frontArm = [Math.sin(spin) * 1.4, 0.2, spin - 0.6];
      pose.backArm = [-Math.sin(spin) * 1.4, 0.2, -spin + 0.6];
      pose.crimsonGlow = 2.0;
      pose.ivoryGlow = 2.0;
      pose.hairLift = 0.85;
      pose.expression = "battle";
    } else if (state === "hurt") {
      pose.torsoTilt = -0.35;
      pose.headTilt = -0.25;
      pose.frontLeg = [0.3, 0.35];
      pose.backLeg = [-0.35, 0.2];
      pose.frontArm = [1.1, 0.5, 0.8];
      pose.backArm = [-1.1, 0.5, -0.8];
      pose.expression = "hurt";
    } else if (state === "victory") {
      const sway = Math.sin(t * 2.6) * 0.06;
      pose.bobY = Math.sin(t * 2.6) * 1.8;
      pose.torsoTilt = -0.05;
      pose.frontLeg = [0.18, -0.05];
      pose.backLeg = [-0.18, 0.05];
      pose.frontArm = [1.95 + sway, 0.2, -1.65];
      pose.backArm = [-1.25, 0.45, -0.95];
      pose.crimsonGlow = 1.1;
      pose.ivoryGlow = 1.1;
      pose.expression = "smile";
    } else if (state === "defeat") {
      pose.bobY = 18;
      pose.torsoTilt = 0.95;
      pose.headTilt = 0.4;
      pose.frontLeg = [0.95, 0.8];
      pose.backLeg = [-0.85, 0.9];
      pose.frontArm = [0.4, 0.9, 1.4];
      pose.backArm = [-0.5, 0.9, -1.4];
      pose.crimsonGlow = 0;
      pose.ivoryGlow = 0;
      pose.expression = "fallen";
    }

    return pose;
  }

  function renderPlayer(ctx, player) {
    const pose = getPlayerPose(player);
    const cx = player.x + player.width * 0.5;
    const footY = player.y + player.height;
    const t = player.animTime;

    ctx.save();

    // Subtle ground shadow
    if (player.onGround) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
      ctx.beginPath();
      ctx.ellipse(cx, footY + 1, 20, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Invulnerability flicker
    if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 18) % 2 === 0) {
      ctx.globalAlpha = 0.52;
    }

    // Aura glow when Special Energy >= 50
    if (player.energy >= 50 && player.hp > 0) {
      ctx.save();
      ctx.globalAlpha = 0.22 + 0.1 * Math.sin(t * 7);
      const auraGrad = ctx.createRadialGradient(cx, footY - 38, 6, cx, footY - 38, 42);
      auraGrad.addColorStop(0, "rgba(255, 46, 85, 0.7)");
      auraGrad.addColorStop(1, "rgba(255, 46, 85, 0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, footY - 38, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.translate(cx, footY + pose.bobY);
    ctx.scale(player.facing, 1);

    const hipX = 0;
    const hipY = -36;

    // Flowing crimson waist sash ribbons (behind body)
    const ribbonWave = Math.sin(t * 8 + pose.hairLift * 3) * 6;
    ctx.save();
    ctx.fillStyle = "#be123c";
    ctx.strokeStyle = "#09070c";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, hipY - 2);
    ctx.quadraticCurveTo(-24 - pose.hairLift * 18, hipY + 8 + ribbonWave, -36 - pose.hairLift * 24, hipY + 24 - ribbonWave * 0.6);
    ctx.lineTo(-27 - pose.hairLift * 20, hipY + 28 - ribbonWave * 0.6);
    ctx.quadraticCurveTo(-15 - pose.hairLift * 10, hipY + 12 + ribbonWave * 0.5, -2, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Back Arm (Ivory Gale — white/silver sword)
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(pose.torsoTilt);
    drawWarriorArm(
      ctx,
      -5,
      -20,
      pose.backArm[0],
      pose.backArm[1],
      {
        angle: pose.backArm[2],
        length: 44,
        bladeColor: "#cbd5e1",
        edgeColor: "#ffffff",
        hiltColor: "#f8fafc",
        glowColor: "#ff2e55",
        glowStrength: pose.ivoryGlow,
      },
      false
    );
    ctx.restore();

    // Back Leg
    drawWarriorLeg(ctx, hipX - 3, hipY + 2, pose.backLeg[0], pose.backLeg[1], false);

    // Front Leg
    drawWarriorLeg(ctx, hipX + 3, hipY + 2, pose.frontLeg[0], pose.frontLeg[1], true);

    // Torso, Skirt, Scarf, Head & Hair
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(pose.torsoTilt);

    // White & black layered battle skirt / tassets with red border
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#09070c";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, -3);
    ctx.lineTo(11, -3);
    ctx.lineTo(15, 13);
    ctx.lineTo(4, 11);
    ctx.lineTo(-4, 13);
    ctx.lineTo(-16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Black front over-tasset with crimson emblem
    ctx.fillStyle = "#16111c";
    ctx.beginPath();
    ctx.moveTo(-6, -3);
    ctx.lineTo(7, -3);
    ctx.lineTo(9, 12);
    ctx.lineTo(0, 15);
    ctx.lineTo(-7, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(13, 11);
    ctx.stroke();

    // Sleek black & white bodice
    const torsoGrad = ctx.createLinearGradient(-10, -24, 10, 0);
    torsoGrad.addColorStop(0, "#1d1524");
    torsoGrad.addColorStop(0.55, "#0d0911");
    torsoGrad.addColorStop(1, "#2a1826");
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = "#08060a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-9, -23);
    ctx.lineTo(9, -23);
    ctx.lineTo(7, -3);
    ctx.lineTo(-7, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White chestplate V-collar & crimson core gem
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(-7, -23);
    ctx.lineTo(7, -23);
    ctx.lineTo(1, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ff2e55";
    ctx.beginPath();
    ctx.arc(0.5, -18, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Crimson waist belt
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(-7.5, -6, 15, 3.8);

    // Crimson & white shoulder scarf
    ctx.fillStyle = "#9f1239";
    ctx.beginPath();
    ctx.ellipse(0, -23, 10.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head & Distinctive Anime Hairstyle
    ctx.save();
    ctx.translate(1, -33);
    ctx.rotate(pose.headTilt);

    // Long flowing silvery-white ponytail with crimson streak (behind head)
    const hairWave = Math.sin(t * 7.5) * 4.5;
    ctx.save();
    const hairGrad = ctx.createLinearGradient(-4, -8, -32, 22);
    hairGrad.addColorStop(0, "#ffffff");
    hairGrad.addColorStop(0.65, "#e2e8f0");
    hairGrad.addColorStop(1, "#94a3b8");
    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = "#09070c";
    ctx.lineWidth = 1.4;

    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.quadraticCurveTo(-24 - pose.hairLift * 18, -10 + hairWave * 0.4, -36 - pose.hairLift * 24, 14 + hairWave);
    ctx.quadraticCurveTo(-24 - pose.hairLift * 14, 18 + hairWave * 0.5, -14 - pose.hairLift * 8, 8);
    ctx.quadraticCurveTo(-18, 24, -22 - pose.hairLift * 15, 26 + hairWave * 0.8);
    ctx.quadraticCurveTo(-10, 14, -5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crimson hair ribbon tie
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.arc(-7, -6, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck
    ctx.fillStyle = "#f7d4c8";
    ctx.fillRect(-2.5, 4, 5, 7);

    // Face
    ctx.fillStyle = "#fde2d8";
    ctx.strokeStyle = "#120c16";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7.5, -8);
    ctx.quadraticCurveTo(8, -10, 9.5, -1);
    ctx.quadraticCurveTo(9, 7, 2.5, 9.5);
    ctx.quadraticCurveTo(-5.5, 9, -8, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Anime Eyes (sharp crimson)
    if (pose.expression === "fallen") {
      ctx.strokeStyle = "#18101c";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(6.5, 0.5);
      ctx.stroke();
    } else if (pose.expression === "hurt") {
      ctx.strokeStyle = "#18101c";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.lineTo(6.5, 0.5);
      ctx.lineTo(2, 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(4.8, 0.5, 3, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e11d48";
      ctx.beginPath();
      ctx.ellipse(5.3, 0.5, 1.9, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(5.8, -0.3, 0.75, 0, Math.PI * 2);
      ctx.fill();

      // Upper eyelash
      ctx.strokeStyle = "#09070c";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(1.5, -1.6);
      ctx.quadraticCurveTo(5, -3.1, 8.2, -0.8);
      ctx.stroke();
    }

    // Mouth
    ctx.strokeStyle = "#9f1239";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (pose.expression === "smile") {
      ctx.arc(4.5, 4.8, 2.1, 0.1, Math.PI - 0.1);
    } else {
      ctx.moveTo(3.5, 5.4);
      ctx.lineTo(6.5, 5.1);
    }
    ctx.stroke();

    // Hair crown + spiky anime bangs + crimson-tipped lock
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#09070c";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9.5, 2);
    ctx.quadraticCurveTo(-11, -12, 1, -13);
    ctx.quadraticCurveTo(11, -12, 10.5, -2);
    ctx.lineTo(8.5, -3);
    ctx.lineTo(7, 2);
    ctx.lineTo(4.5, -3);
    ctx.lineTo(1.5, 2.5);
    ctx.lineTo(-1.5, -3);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Signature crimson hair highlight lock
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.lineTo(-1, 6);
    ctx.lineTo(-5.5, 4);
    ctx.closePath();
    ctx.fill();

    // Black & gold warrior headband crest
    ctx.strokeStyle = "#140e18";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-8.5, -5.5);
    ctx.quadraticCurveTo(1, -10.5, 9, -5.5);
    ctx.stroke();

    ctx.fillStyle = "#ff2e55";
    ctx.beginPath();
    ctx.moveTo(5.5, -8.5);
    ctx.lineTo(8.5, -6.5);
    ctx.lineTo(5.5, -4.5);
    ctx.lineTo(2.5, -6.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore(); // end head

    // Front Arm (Crimson Fang — black & crimson blade)
    drawWarriorArm(
      ctx,
      4,
      -20,
      pose.frontArm[0],
      pose.frontArm[1],
      {
        angle: pose.frontArm[2],
        length: 46,
        bladeColor: "#1a0a12",
        edgeColor: "#e11d48",
        hiltColor: "#0f0b13",
        glowColor: "#ff2e55",
        glowStrength: pose.crimsonGlow,
      },
      true
    );

    ctx.restore(); // end torso
    ctx.restore(); // end player
  }

  function renderCoin(ctx, coin, time) {
    const bob = Math.sin(time * 5 + coin.phase) * 3.5;
    const spinScale = 0.45 + 0.55 * Math.abs(Math.cos(time * 4.5 + coin.phase));
    const cx = coin.x + coin.width * 0.5;
    const cy = coin.y + coin.height * 0.5 + bob;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(spinScale, 1);

    ctx.shadowColor = "#fbbf24";
    ctx.shadowBlur = 12;

    const grad = ctx.createRadialGradient(-2, -3, 1, 0, 0, 11);
    grad.addColorStop(0, "#fef3c7");
    grad.addColorStop(0.55, "#fbbf24");
    grad.addColorStop(1, "#b45309");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(3.8, 0);
    ctx.lineTo(0, 5);
    ctx.lineTo(-3.8, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  return {
    renderPlayer,
    renderCoin,
    drawKatana,
  };
})();
