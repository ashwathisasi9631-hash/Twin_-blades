window.TwinBlades = window.TwinBlades || {};

window.TwinBlades.Levels = (function () {
  const LEVELS = [
    {
      id: 1,
      name: "HAUNTED FOREST",
      subtitle: "Dark Enchanted Woods",
      difficulty: "Easy",
      theme: "forest",
      music: "forest",
      worldWidth: 2200,
      groundY: 590,
      completionBonus: 500,
      description: "Ancient mist-choked trees and crumbled ruins. Master movement and twin-blade strikes.",
      tutorials: [
        "Press A / D to Move and W to Jump (press W twice to Double Jump)",
        "Left Click: Crimson Fang | Right Click: Ivory Gale — Alternate for Cross-Slash!",
        "When Blade Energy reaches 50+, press SPACE for Twin Tempest!",
      ],
      platforms: [
        { x: 340, y: 465, width: 170, height: 18, style: "moss_stone" },
        { x: 740, y: 430, width: 190, height: 18, style: "moss_stone" },
        { x: 1180, y: 465, width: 180, height: 18, style: "moss_stone" },
        { x: 1580, y: 425, width: 190, height: 18, style: "moss_stone" },
      ],
      coins: [
        { x: 390, y: 425 }, { x: 435, y: 425 },
        { x: 795, y: 390 }, { x: 840, y: 390 },
        { x: 1235, y: 425 }, { x: 1280, y: 425 },
        { x: 1640, y: 385 }, { x: 1685, y: 385 },
      ],
      waves: [
        {
          label: "Wave 1 / 3 — Defeat Shadow Imps",
          spawns: [
            { type: "shadow_imp", offsetX: 380 },
            { type: "shadow_imp", offsetX: 520 },
            { type: "shadow_imp", offsetX: -340 },
          ],
        },
        {
          label: "Wave 2 / 3 — Forest Stalkers & Wings",
          spawns: [
            { type: "forest_beast", offsetX: 430 },
            { type: "phantom_bat", offsetX: 350, air: true },
            { type: "shadow_imp", offsetX: -360 },
            { type: "phantom_bat", offsetX: -320, air: true },
          ],
        },
        {
          label: "Wave 3 / 3 — Pack of the Cursed Woods",
          spawns: [
            { type: "forest_beast", offsetX: 420 },
            { type: "forest_beast", offsetX: -410 },
            { type: "shadow_imp", offsetX: 300 },
            { type: "phantom_bat", offsetX: 460, air: true },
          ],
        },
      ],
    },
    {
      id: 2,
      name: "FORGOTTEN VILLAGE",
      subtitle: "Ashes & Burning Lanterns",
      difficulty: "Easy – Medium",
      theme: "village",
      music: "village",
      worldWidth: 2350,
      groundY: 590,
      completionBonus: 750,
      description: "Abandoned cobblestone streets lit by dying flames and prowled by Shadow Ronin.",
      tutorials: [
        "Tip: Use platforms to evade fast Ash Sprinters and strike Crimson Wings mid-air!",
      ],
      platforms: [
        { x: 290, y: 460, width: 185, height: 18, style: "timber" },
        { x: 660, y: 405, width: 210, height: 18, style: "timber" },
        { x: 1090, y: 455, width: 195, height: 18, style: "timber" },
        { x: 1500, y: 400, width: 205, height: 18, style: "timber" },
        { x: 1860, y: 465, width: 175, height: 18, style: "timber" },
      ],
      coins: [
        { x: 355, y: 420 }, { x: 400, y: 420 },
        { x: 730, y: 365 }, { x: 775, y: 365 },
        { x: 1160, y: 415 }, { x: 1205, y: 415 },
        { x: 1575, y: 360 }, { x: 1620, y: 360 },
      ],
      waves: [
        {
          label: "Wave 1 / 3 — Village Ambuscade",
          spawns: [
            { type: "shadow_warrior", offsetX: 420 },
            { type: "feral_ghoul", offsetX: -360 },
            { type: "phantom_bat", offsetX: 360, air: true },
          ],
        },
        {
          label: "Wave 2 / 3 — Burning Street Rush",
          spawns: [
            { type: "feral_ghoul", offsetX: 370 },
            { type: "feral_ghoul", offsetX: -370 },
            { type: "shadow_warrior", offsetX: 490 },
            { type: "phantom_bat", offsetX: -310, air: true },
          ],
        },
        {
          label: "Wave 3 / 3 — Last Stand at the Square",
          spawns: [
            { type: "shadow_warrior", offsetX: 390 },
            { type: "shadow_warrior", offsetX: -390 },
            { type: "feral_ghoul", offsetX: 480 },
            { type: "phantom_bat", offsetX: 310, air: true },
            { type: "phantom_bat", offsetX: -320, air: true },
          ],
        },
      ],
    },
    {
      id: 3,
      name: "CRIMSON BATTLEFIELD",
      subtitle: "Shattered Steel & Red Skies",
      difficulty: "Medium – Hard",
      theme: "battlefield",
      music: "battlefield",
      worldWidth: 2450,
      groundY: 590,
      completionBonus: 1000,
      description: "A scarred warzone beneath blood-red clouds, held by armored vanguards and blood fiends.",
      tutorials: [
        "Armored enemies resist frontal Crimson Fang hits — break their guard with Right Click (Ivory Gale)!",
      ],
      platforms: [
        { x: 320, y: 455, width: 180, height: 18, style: "iron" },
        { x: 750, y: 405, width: 200, height: 18, style: "iron" },
        { x: 1200, y: 445, width: 210, height: 18, style: "iron" },
        { x: 1690, y: 405, width: 195, height: 18, style: "iron" },
      ],
      coins: [
        { x: 380, y: 415 }, { x: 425, y: 415 },
        { x: 820, y: 365 }, { x: 865, y: 365 },
        { x: 1275, y: 405 }, { x: 1320, y: 405 },
        { x: 1755, y: 365 }, { x: 1800, y: 365 },
      ],
      waves: [
        {
          label: "Wave 1 / 4 — Iron Vanguard",
          spawns: [
            { type: "armored_warrior", offsetX: 430 },
            { type: "feral_ghoul", offsetX: -350 },
            { type: "feral_ghoul", offsetX: 350 },
          ],
        },
        {
          label: "Wave 2 / 4 — Blood Fiend Charge",
          spawns: [
            { type: "blood_fiend", offsetX: 450 },
            { type: "shadow_warrior", offsetX: -380 },
            { type: "phantom_bat", offsetX: 320, air: true },
            { type: "feral_ghoul", offsetX: -460 },
          ],
        },
        {
          label: "Wave 3 / 4 — Phalanx & Beasts",
          spawns: [
            { type: "armored_warrior", offsetX: 390 },
            { type: "armored_warrior", offsetX: -390 },
            { type: "blood_fiend", offsetX: 520 },
            { type: "phantom_bat", offsetX: -320, air: true },
          ],
        },
        {
          label: "Wave 4 / 4 — Warlord's Remnant",
          spawns: [
            { type: "blood_fiend", offsetX: 420 },
            { type: "blood_fiend", offsetX: -420 },
            { type: "armored_warrior", offsetX: 520 },
            { type: "feral_ghoul", offsetX: -300 },
          ],
        },
      ],
    },
    {
      id: 4,
      name: "DARK CASTLE",
      subtitle: "Corridors of Obsidian & Blood",
      difficulty: "Hard",
      theme: "castle",
      music: "castle",
      worldWidth: 2400,
      groundY: 590,
      completionBonus: 1400,
      description: "Ancient stone halls lit by crimson runes. Slay the Obsidian Warden to open the Demon Realm.",
      tutorials: [
        "Beware Royal Halberdiers' energy waves and Lord Malakor's telegraphed lightning pillars!",
      ],
      platforms: [
        { x: 310, y: 450, width: 190, height: 18, style: "castle" },
        { x: 760, y: 395, width: 210, height: 18, style: "castle" },
        { x: 1260, y: 445, width: 200, height: 18, style: "castle" },
        { x: 1720, y: 395, width: 205, height: 18, style: "castle" },
      ],
      coins: [
        { x: 375, y: 410 }, { x: 420, y: 410 },
        { x: 830, y: 355 }, { x: 875, y: 355 },
        { x: 1330, y: 405 }, { x: 1375, y: 405 },
        { x: 1795, y: 355 }, { x: 1840, y: 355 },
      ],
      waves: [
        {
          label: "Wave 1 / 4 — Castle Sentinels",
          spawns: [
            { type: "castle_guard", offsetX: 430 },
            { type: "elite_shadow", offsetX: -360 },
            { type: "elite_shadow", offsetX: 340 },
          ],
        },
        {
          label: "Wave 2 / 4 — Obsidian Rampage",
          spawns: [
            { type: "obsidian_juggernaut", offsetX: 460 },
            { type: "castle_guard", offsetX: -410 },
            { type: "phantom_bat", offsetX: 340, air: true },
          ],
        },
        {
          label: "Wave 3 / 4 — Inner Sanctum Guard",
          spawns: [
            { type: "obsidian_juggernaut", offsetX: -440 },
            { type: "castle_guard", offsetX: 400 },
            { type: "elite_shadow", offsetX: 490 },
            { type: "elite_shadow", offsetX: -320 },
          ],
        },
        {
          label: "MINI-BOSS — LORD MALAKOR, OBSIDIAN WARDEN",
          bossMusic: true,
          spawns: [
            { boss: "mini_boss", offsetX: 440 },
          ],
        },
      ],
    },
    {
      id: 5,
      name: "DEMON KINGDOM",
      subtitle: "Throne of the Burning Abyss",
      difficulty: "Final Boss",
      theme: "demon",
      music: "demon",
      worldWidth: 2000,
      groundY: 590,
      completionBonus: 2500,
      description: "Beneath a burning crimson sky stands the Ancient Throne. Defeat Vaelgor, The Demon King!",
      tutorials: [
        "Final Battle! Watch Vaelgor's windup glow, jump shockwaves with W, and unleash Twin Tempest!",
      ],
      platforms: [
        { x: 260, y: 455, width: 175, height: 18, style: "obsidian" },
        { x: 660, y: 400, width: 195, height: 18, style: "obsidian" },
        { x: 1120, y: 400, width: 195, height: 18, style: "obsidian" },
        { x: 1540, y: 455, width: 175, height: 18, style: "obsidian" },
      ],
      coins: [
        { x: 320, y: 415 }, { x: 365, y: 415 },
        { x: 730, y: 360 }, { x: 775, y: 360 },
        { x: 1190, y: 360 }, { x: 1235, y: 360 },
        { x: 1600, y: 415 }, { x: 1645, y: 415 },
      ],
      waves: [
        {
          label: "Wave 1 / 2 — Royal Demon Vanguard",
          spawns: [
            { type: "elite_shadow", offsetX: 380 },
            { type: "blood_fiend", offsetX: -390 },
            { type: "castle_guard", offsetX: 480 },
          ],
        },
        {
          label: "FINAL BOSS — VAELGOR, THE DEMON KING",
          bossMusic: true,
          spawns: [
            { boss: "demon_king", offsetX: 420 },
          ],
        },
      ],
    },
  ];

  function renderBackground(ctx, level, cameraX, viewWidth, viewHeight, time) {
    const theme = level.theme;

    // 1. Sky / Backdrop Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, viewHeight);
    if (theme === "forest") {
      sky.addColorStop(0, "#070b14");
      sky.addColorStop(0.55, "#111b26");
      sky.addColorStop(1, "#0b1215");
    } else if (theme === "village") {
      sky.addColorStop(0, "#0b0812");
      sky.addColorStop(0.55, "#23111c");
      sky.addColorStop(1, "#12090d");
    } else if (theme === "battlefield") {
      sky.addColorStop(0, "#1c040b");
      sky.addColorStop(0.55, "#5c0a1c");
      sky.addColorStop(1, "#17060a");
    } else if (theme === "castle") {
      sky.addColorStop(0, "#08060f");
      sky.addColorStop(0.55, "#1a0b24");
      sky.addColorStop(1, "#0b0710");
    } else {
      sky.addColorStop(0, "#210308");
      sky.addColorStop(0.5, "#6b0a18");
      sky.addColorStop(1, "#160409");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewWidth, viewHeight);

    // 2. Celestial / Atmospheric Centerpiece
    ctx.save();
    if (theme === "forest" || theme === "village") {
      const mx = viewWidth * 0.76 - cameraX * 0.04;
      const my = 128;
      const moonGlow = ctx.createRadialGradient(mx, my, 18, mx, my, 150);
      moonGlow.addColorStop(0, theme === "forest" ? "rgba(226, 232, 240, 0.9)" : "rgba(254, 205, 211, 0.85)");
      moonGlow.addColorStop(0.35, theme === "forest" ? "rgba(148, 163, 184, 0.25)" : "rgba(225, 29, 72, 0.3)");
      moonGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(mx, my, 150, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme === "forest" ? "#e2e8f0" : "#ffe4e6";
      ctx.beginPath();
      ctx.arc(mx, my, 42, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "battlefield" || theme === "demon") {
      const sx = viewWidth * 0.5 - cameraX * 0.05;
      const sy = theme === "demon" ? 175 : 150;
      const sunGlow = ctx.createRadialGradient(sx, sy, 20, sx, sy, 240);
      sunGlow.addColorStop(0, "rgba(255, 77, 109, 0.92)");
      sunGlow.addColorStop(0.4, "rgba(225, 29, 72, 0.35)");
      sunGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sx, sy, 240, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#140408";
      ctx.strokeStyle = "#ff2e55";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sx, sy, 66, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 3. Far Parallax Layer
    ctx.save();
    if (theme === "forest") {
      _drawForestParallax(ctx, cameraX, viewWidth, level.groundY, time);
    } else if (theme === "village") {
      _drawVillageParallax(ctx, cameraX, viewWidth, level.groundY, time);
    } else if (theme === "battlefield") {
      _drawBattlefieldParallax(ctx, cameraX, viewWidth, level.groundY, time);
    } else if (theme === "castle") {
      _drawCastleParallax(ctx, cameraX, viewWidth, level.groundY, time);
    } else {
      _drawDemonParallax(ctx, cameraX, viewWidth, level.groundY, time);
    }
    ctx.restore();
  }

  function _drawForestParallax(ctx, camX, vw, groundY, time) {
    // Distant silhouetted ridges
    ctx.fillStyle = "#0b141b";
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= vw + 80; x += 80) {
      const wx = x + camX * 0.15;
      const h = 210 + Math.sin(wx * 0.004) * 55 + Math.cos(wx * 0.01) * 28;
      ctx.lineTo(x, groundY - h);
    }
    ctx.lineTo(vw, groundY);
    ctx.closePath();
    ctx.fill();

    // Gnarled ancient trees, canopy silhouettes & mossy ruins
    const step = 225;
    const startIdx = Math.floor((camX * 0.45) / step) - 1;
    for (let i = startIdx; i < startIdx + 9; i++) {
      const tx = i * step - camX * 0.45;
      const treeH = 310 + ((Math.abs(i * 37) % 5) * 24);
      const lean = ((i % 3) - 1) * 14;

      // Gnarled tapered trunk + roots
      ctx.fillStyle = "#080d12";
      ctx.beginPath();
      ctx.moveTo(tx - 28, groundY);
      ctx.quadraticCurveTo(tx - 14, groundY - 40, tx - 12 + lean * 0.5, groundY - treeH * 0.6);
      ctx.lineTo(tx - 6 + lean, groundY - treeH);
      ctx.lineTo(tx + 9 + lean, groundY - treeH);
      ctx.lineTo(tx + 15 + lean * 0.5, groundY - treeH * 0.55);
      ctx.quadraticCurveTo(tx + 18, groundY - 36, tx + 32, groundY);
      ctx.closePath();
      ctx.fill();

      // Crooked boughs + dark canopy clusters
      ctx.strokeStyle = "#080d12";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx + lean * 0.6, groundY - treeH * 0.68);
      ctx.quadraticCurveTo(tx - 48, groundY - treeH * 0.85, tx - 86, groundY - treeH * 0.72);
      ctx.moveTo(tx + lean * 0.7, groundY - treeH * 0.56);
      ctx.quadraticCurveTo(tx + 54, groundY - treeH * 0.76, tx + 88, groundY - treeH * 0.64);
      ctx.stroke();

      ctx.fillStyle = "rgba(10, 18, 22, 0.92)";
      const canopies = [
        [tx + lean, groundY - treeH, 48],
        [tx - 68, groundY - treeH * 0.74, 34],
        [tx + 72, groundY - treeH * 0.66, 36],
      ];
      for (let c = 0; c < canopies.length; c++) {
        ctx.beginPath();
        ctx.arc(canopies[c][0], canopies[c][1], canopies[c][2], 0, Math.PI * 2);
        ctx.fill();
      }

      // Ancient ruined stone arch / pillar every second tree
      if (i % 2 === 0) {
        ctx.fillStyle = "#19222d";
        ctx.fillRect(tx + 82, groundY - 122, 26, 122);
        ctx.fillRect(tx + 76, groundY - 128, 38, 10);
        ctx.fillStyle = "#e11d48";
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 3 + i);
        ctx.fillRect(tx + 92, groundY - 84, 6, 20);
        ctx.globalAlpha = 1;
      }
    }

    // Layered eerie ground fog
    const fog = ctx.createLinearGradient(0, groundY - 135, 0, groundY);
    fog.addColorStop(0, "rgba(148, 163, 184, 0)");
    fog.addColorStop(1, "rgba(148, 163, 184, 0.24)");
    ctx.fillStyle = fog;
    ctx.fillRect(0, groundY - 135, vw, 135);
  }

  function _drawVillageParallax(ctx, camX, vw, groundY, time) {
    const step = 260;
    const startIdx = Math.floor((camX * 0.45) / step) - 1;
    for (let i = startIdx; i < startIdx + 8; i++) {
      const bx = i * step - camX * 0.45;
      const ruinedH = 155 + ((Math.abs(i) * 43) % 60);
      // Ruined house silhouette
      ctx.fillStyle = "#120c14";
      ctx.fillRect(bx, groundY - ruinedH, 130, ruinedH);
      // Broken pitched roof
      ctx.fillStyle = "#1d1018";
      ctx.beginPath();
      ctx.moveTo(bx - 12, groundY - ruinedH);
      ctx.lineTo(bx + 52, groundY - ruinedH - 62);
      ctx.lineTo(bx + 92, groundY - ruinedH - 30);
      ctx.lineTo(bx + 142, groundY - ruinedH);
      ctx.closePath();
      ctx.fill();

      // Glowing/burning window & hanging lantern
      const flicker = 0.65 + 0.35 * Math.sin(time * 11 + i * 2);
      ctx.fillStyle = `rgba(255, 90, 50, ${flicker * 0.75})`;
      ctx.fillRect(bx + 28, groundY - ruinedH + 34, 24, 30);

      // Street torch post
      ctx.fillStyle = "#292028";
      ctx.fillRect(bx + 165, groundY - 98, 7, 98);
      ctx.fillStyle = `rgba(251, 191, 36, ${flicker})`;
      ctx.shadowColor = "#ff4d2e";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(bx + 168, groundY - 104, 7 * flicker + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function _drawBattlefieldParallax(ctx, camX, vw, groundY, time) {
    // Distant siege silhouettes
    const step = 240;
    const startIdx = Math.floor((camX * 0.42) / step) - 1;
    for (let i = startIdx; i < startIdx + 9; i++) {
      const sx = i * step - camX * 0.42;
      // Ruined battlement
      ctx.fillStyle = "#19070d";
      ctx.fillRect(sx, groundY - 140, 75, 140);
      ctx.fillRect(sx + 10, groundY - 165, 22, 25);

      // Broken swords & spears stuck into the earth
      ctx.strokeStyle = "#3f1d28";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx + 135, groundY);
      ctx.lineTo(sx + 150, groundY - 78);
      ctx.moveTo(sx + 138, groundY - 58);
      ctx.lineTo(sx + 158, groundY - 62);
      ctx.stroke();

      // Tattered crimson war banner
      const wave = Math.sin(time * 4 + i) * 7;
      ctx.fillStyle = "#880e29";
      ctx.beginPath();
      ctx.moveTo(sx + 195, groundY - 150);
      ctx.lineTo(sx + 195, groundY);
      ctx.moveTo(sx + 195, groundY - 146);
      ctx.quadraticCurveTo(sx + 225, groundY - 135 + wave, sx + 216, groundY - 95);
      ctx.lineTo(sx + 195, groundY - 108);
      ctx.closePath();
      ctx.fill();
    }
  }

  function _drawCastleParallax(ctx, camX, vw, groundY, time) {
    // Interior gothic stone hall & vaulted pillars
    ctx.fillStyle = "#0e0a16";
    ctx.fillRect(0, 0, vw, groundY);

    const step = 250;
    const startIdx = Math.floor((camX * 0.5) / step) - 1;
    for (let i = startIdx; i < startIdx + 8; i++) {
      const px = i * step - camX * 0.5;

      // Arched stained-red window between pillars
      const wx = px + 95;
      const winGrad = ctx.createLinearGradient(wx, 120, wx, 380);
      winGrad.addColorStop(0, "#7f0a24");
      winGrad.addColorStop(1, "#1e0713");
      ctx.fillStyle = winGrad;
      ctx.beginPath();
      ctx.moveTo(wx, 380);
      ctx.lineTo(wx, 200);
      ctx.quadraticCurveTo(wx + 45, 110, wx + 90, 200);
      ctx.lineTo(wx + 90, 380);
      ctx.closePath();
      ctx.fill();

      // Stone pillar
      ctx.fillStyle = "#191524";
      ctx.fillRect(px, 0, 56, groundY);
      ctx.fillStyle = "#272138";
      ctx.fillRect(px + 8, 0, 12, groundY);

      // Glowing red crystal sconce
      const pulse = 0.7 + 0.3 * Math.sin(time * 4.5 + i);
      ctx.fillStyle = `rgba(255, 46, 85, ${pulse})`;
      ctx.shadowColor = "#ff2e55";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(px + 28, 250);
      ctx.lineTo(px + 37, 266);
      ctx.lineTo(px + 28, 282);
      ctx.lineTo(px + 19, 266);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function _drawDemonParallax(ctx, camX, vw, groundY, time) {
    // Jagged obsidian spires
    const step = 210;
    const startIdx = Math.floor((camX * 0.4) / step) - 1;
    for (let i = startIdx; i < startIdx + 9; i++) {
      const sx = i * step - camX * 0.4;
      const h = 230 + ((Math.abs(i) * 53) % 95);
      ctx.fillStyle = "#16050c";
      ctx.beginPath();
      ctx.moveTo(sx, groundY);
      ctx.lineTo(sx + 38, groundY - h);
      ctx.lineTo(sx + 76, groundY);
      ctx.closePath();
      ctx.fill();
    }

    // Ancient Demon Throne centerpiece in arena center
    const throneX = 1000 - camX * 0.75;
    ctx.save();
    ctx.translate(throneX, groundY);
    ctx.fillStyle = "#12040a";
    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 2.5;
    // Throne dais & spiked backrest
    ctx.fillRect(-130, -24, 260, 24);
    ctx.beginPath();
    ctx.moveTo(-72, -24);
    ctx.lineTo(-92, -210);
    ctx.lineTo(-42, -165);
    ctx.lineTo(0, -255);
    ctx.lineTo(42, -165);
    ctx.lineTo(92, -210);
    ctx.lineTo(72, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing demonic sigil behind throne
    ctx.globalAlpha = 0.45 + 0.25 * Math.sin(time * 3);
    ctx.strokeStyle = "#ff2e55";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -145, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function renderForegroundTerrain(ctx, level, cameraX, viewWidth, viewHeight) {
    const gy = level.groundY;
    const theme = level.theme;

    // Ground slab
    const gGrad = ctx.createLinearGradient(0, gy, 0, viewHeight);
    if (theme === "forest") {
      gGrad.addColorStop(0, "#1c2623");
      gGrad.addColorStop(0.15, "#111618");
      gGrad.addColorStop(1, "#06080a");
    } else if (theme === "village") {
      gGrad.addColorStop(0, "#2b2029");
      gGrad.addColorStop(0.16, "#161016");
      gGrad.addColorStop(1, "#070508");
    } else if (theme === "battlefield") {
      gGrad.addColorStop(0, "#3b121c");
      gGrad.addColorStop(0.16, "#1d090f");
      gGrad.addColorStop(1, "#090406");
    } else if (theme === "castle") {
      gGrad.addColorStop(0, "#241f33");
      gGrad.addColorStop(0.16, "#120f1c");
      gGrad.addColorStop(1, "#06050a");
    } else {
      gGrad.addColorStop(0, "#420916");
      gGrad.addColorStop(0.18, "#1b050b");
      gGrad.addColorStop(1, "#080204");
    }

    ctx.fillStyle = gGrad;
    ctx.fillRect(0, gy, level.worldWidth, viewHeight - gy);

    // Top trim edge
    ctx.strokeStyle = theme === "demon" || theme === "battlefield" ? "#e11d48" : "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(level.worldWidth, gy);
    ctx.stroke();

    // Platforms
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      ctx.save();
      ctx.fillStyle = theme === "village" ? "#2e1f1c" : theme === "demon" ? "#290913" : "#1c1926";
      ctx.strokeStyle = theme === "demon" || theme === "castle" ? "#e11d48" : "#cbd5e1";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.width, p.height, 4);
      ctx.fill();
      ctx.stroke();

      // Subtle glowing trim
      ctx.fillStyle = "rgba(225, 29, 72, 0.35)";
      ctx.fillRect(p.x + 6, p.y + p.height - 4, p.width - 12, 2);
      ctx.restore();
    }
  }

  return {
    LEVELS,
    getLevel(id) {
      return LEVELS.find((l) => l.id === id) || LEVELS[0];
    },
    renderBackground,
    renderForegroundTerrain,
  };
})();
