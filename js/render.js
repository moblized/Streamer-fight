(function (global) {
  const CHAT = [
    "mod_bagel: keep it fictional",
    "lurkmode42: POG stage lights",
    "clipgoblin: that heavy was rude",
    "nestfan: long live the crumbs",
    "queuegoblin: frames!!",
    "mutedchat: ...",
    "raidhorn: LETS GOOO",
    "highlightowl: clip it",
  ];

  function drawArena(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, "#140c24");
    g.addColorStop(0.55, "#1a1230");
    g.addColorStop(1, "#0b0814");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = "#22183a";
    ctx.fillRect(0, 0, 1280, 28);
    ctx.fillStyle = "#ff3355";
    ctx.beginPath();
    ctx.arc(18, 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("LIVE  ·  THE NEST ARENA", 30, 18);
    ctx.fillStyle = "#9b93b8";
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillText("viewers 12,408", 1160, 18);

    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 190;
      ctx.fillStyle = i % 2 ? "#2a1d48" : "#24183f";
      roundRect(ctx, x, 118, 150, 92, 8);
      ctx.fill();
      ctx.fillStyle = `hsl(${(t * 0.4 + i * 40) % 360} 80% 60%)`;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x + 10, 130, 130, 68);
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = "#2c2148";
    ctx.fillRect(0, 560, 1280, 160);
    ctx.fillStyle = "#3a2c5c";
    ctx.fillRect(0, 560, 1280, 10);
    ctx.fillStyle = "#ff4d8d";
    ctx.globalAlpha = 0.35 + Math.sin(t * 0.08) * 0.1;
    ctx.fillRect(0, 568, 1280, 3);
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(8,6,16,0.72)";
    ctx.fillRect(0, 688, 1280, 32);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("CHAT", 16, 708);
    ctx.font = "12px Trebuchet MS, sans-serif";
    const chatLine = CHAT[Math.floor(t / 50) % CHAT.length];
    ctx.fillStyle = "#d7cfff";
    ctx.fillText(chatLine, 64, 708);
  }

  function drawHud(ctx, p1, p2, timer, roundLabel) {
    drawHealth(ctx, 40, 40, 500, p1, false);
    drawHealth(ctx, 740, 40, 500, p2, true);
    ctx.fillStyle = "#0b0814";
    roundRect(ctx, 590, 34, 100, 46, 8);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 26px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(Math.max(0, Math.ceil(timer))).padStart(2, "0"), 640, 66);
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#9b93b8";
    ctx.fillText(roundLabel, 640, 94);
    ctx.textAlign = "left";
  }

  function drawHealth(ctx, x, y, w, fighter, flip) {
    ctx.fillStyle = "#1a1428";
    roundRect(ctx, x, y, w, 28, 6);
    ctx.fill();
    const pct = fighter.health / fighter.maxHealth;
    const fillW = Math.max(0, (w - 6) * pct);
    ctx.fillStyle = pct > 0.3 ? fighter.char.color : "#ff3355";
    if (flip) {
      roundRect(ctx, x + w - 3 - fillW, y + 3, fillW, 22, 4);
    } else {
      roundRect(ctx, x + 3, y + 3, fillW, 22, 4);
    }
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 14px Trebuchet MS, sans-serif";
    ctx.textAlign = flip ? "right" : "left";
    ctx.fillText(`${fighter.char.name}  ·  ${fighter.char.title}`, flip ? x + w : x, y + 48);
    ctx.textAlign = "left";
  }

  function drawFighter(ctx, f, t) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing * 1.65, 1.65);
    if (f.hitFlash > 0 && Math.floor(f.hitFlash / 2) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    const bob = f.state === "walk" ? Math.sin(t * 0.35) * 3 : 0;
    const crouch = f.crouching || f.state === "crouch" ? 22 : 0;
    ctx.translate(0, bob + crouch);
    if (f.state === "ko" || f.health <= 0) {
      ctx.rotate(1.15);
      ctx.translate(10, 18);
    }

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 4 - crouch, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.char.id === "grubb") drawGrubb(ctx, f, t);
    else if (f.char.id === "vexa") drawVexa(ctx, f, t);
    else if (f.char.id === "mira") drawMira(ctx, f, t);
    else if (f.char.id === "ruckus") drawRuckus(ctx, f, t);
    else drawNyx(ctx, f, t);

    if (f.state === "block" || f.state === "blockstun") {
      ctx.strokeStyle = "rgba(180, 230, 255, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(18, -70, 28, -1.1, 1.1);
      ctx.stroke();
    }

    ctx.restore();
  }

  function limb(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
  }

  function attackArm(f) {
    if (f.state !== "attack") return 0;
    const move = f.attack;
    if (f.timer < move.startup) return 8;
    if (f.timer < move.startup + move.active) return 28;
    return 10;
  }

  function drawGrubb(ctx, f, t) {
    const reach = attackArm(f);
    limb(ctx, -18, -38, 16, 38, "#3d4a22");
    limb(ctx, 4, -38, 16, 38, "#3d4a22");
    ctx.fillStyle = "#6d7a38";
    roundRect(ctx, -34, -92, 68, 58, 16);
    ctx.fill();
    ctx.fillStyle = "#4e5a28";
    ctx.fillRect(-30, -70, 60, 10);
    ctx.fillStyle = f.char.skin;
    ctx.beginPath();
    ctx.arc(0, -108, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d7ff6a";
    ctx.beginPath();
    ctx.arc(-8, -110, 5, 0, Math.PI * 2);
    ctx.arc(9, -110, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#cfc07a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -128);
    ctx.quadraticCurveTo(-28, -156, -18, -168);
    ctx.moveTo(10, -128);
    ctx.quadraticCurveTo(30, -154, 22, -170);
    ctx.stroke();
    ctx.fillStyle = "#c9a227";
    ctx.fillRect(-16, -138, 32, 8);
    ctx.fillStyle = "#e8d48a";
    ctx.fillRect(-20, -150, 12, 12);
    ctx.fillRect(-4, -154, 12, 16);
    ctx.fillRect(10, -148, 12, 12);
    limb(ctx, -46, -86, 16, 34, "#6d7a38");
    limb(ctx, 28 + reach, -84, 18, 16, "#6d7a38");
    ctx.fillStyle = "#8a5a2a";
    ctx.fillRect(42 + reach, -90, 16, 22);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#3a2a12";
      ctx.beginPath();
      ctx.ellipse(-40 + i * 18, -8 + Math.sin(t * 0.2 + i) * 2, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawVexa(ctx, f) {
    const reach = attackArm(f);
    limb(ctx, -14, -40, 12, 40, "#1b4d5c");
    limb(ctx, 4, -40, 12, 40, "#1b4d5c");
    ctx.fillStyle = "#1f6f86";
    roundRect(ctx, -22, -100, 44, 62, 10);
    ctx.fill();
    ctx.fillStyle = f.char.skin;
    ctx.beginPath();
    ctx.arc(0, -116, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#102028";
    roundRect(ctx, -16, -124, 32, 12, 4);
    ctx.fill();
    ctx.fillStyle = "#4de0ff";
    ctx.fillRect(-12, -121, 24, 6);
    limb(ctx, -34, -94, 12, 30, "#1f6f86");
    limb(ctx, 20 + reach, -92, 22, 12, "#4de0ff");
    ctx.fillStyle = "#ff4d8d";
    ctx.fillRect(38 + reach, -94, 8, 8);
  }

  function drawMira(ctx, f, t) {
    const reach = attackArm(f);
    limb(ctx, -14, -40, 12, 40, "#4a3470");
    limb(ctx, 4, -40, 12, 40, "#4a3470");
    ctx.fillStyle = "#6b4aa0";
    roundRect(ctx, -24, -102, 48, 64, 12);
    ctx.fill();
    ctx.fillStyle = "#f4eeff";
    ctx.beginPath();
    ctx.ellipse(0, -118, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1848";
    ctx.fillRect(-10, -122, 20, 4);
    ctx.fillStyle = "rgba(215,184,255,0.7)";
    ctx.beginPath();
    ctx.arc(26, -140 + Math.sin(t * 0.1) * 3, 7, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, -36, -96, 12, 30, "#6b4aa0");
    limb(ctx, 22 + reach, -94, 20, 12, "#d7b8ff");
  }

  function drawRuckus(ctx, f) {
    const reach = attackArm(f);
    limb(ctx, -22, -42, 18, 42, "#7a3b10");
    limb(ctx, 6, -42, 18, 42, "#7a3b10");
    ctx.fillStyle = "#d46a1c";
    roundRect(ctx, -38, -108, 76, 70, 14);
    ctx.fill();
    ctx.fillStyle = f.char.skin;
    ctx.beginPath();
    ctx.arc(0, -126, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a180c";
    ctx.fillRect(-16, -130, 10, 6);
    ctx.fillRect(6, -130, 10, 6);
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(-22, -128, 8, 0, Math.PI * 2);
    ctx.arc(22, -128, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff9a3c";
    ctx.fillRect(-8, -150, 16, 10);
    limb(ctx, -52, -100, 16, 36, "#d46a1c");
    limb(ctx, 34 + reach, -98, 20, 16, "#d46a1c");
    ctx.fillStyle = "#444";
    ctx.fillRect(50 + reach, -112, 10, 36);
    ctx.fillRect(42 + reach, -118, 26, 12);
  }

  function drawNyx(ctx, f, t) {
    const reach = attackArm(f);
    limb(ctx, -13, -42, 11, 42, "#6a2044");
    limb(ctx, 4, -42, 11, 42, "#6a2044");
    ctx.fillStyle = "#b8326c";
    roundRect(ctx, -22, -104, 44, 64, 12);
    ctx.fill();
    ctx.fillStyle = f.char.skin;
    ctx.beginPath();
    ctx.arc(0, -120, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1020";
    ctx.beginPath();
    ctx.moveTo(-18, -128);
    ctx.quadraticCurveTo(0, -150, 20, -126);
    ctx.lineTo(16, -112);
    ctx.quadraticCurveTo(0, -124, -16, -112);
    ctx.fill();
    ctx.strokeStyle = "#ffd36a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -118, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 211, 106, ${0.25 + Math.sin(t * 0.12) * 0.1})`;
    ctx.beginPath();
    ctx.arc(0, -118, 30, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, -34, -98, 12, 30, "#b8326c");
    limb(ctx, 20 + reach, -96, 24, 12, "#ff4d8d");
  }

  function drawPortrait(ctx, char, x, y, w, h, selected) {
    ctx.fillStyle = selected ? "#2a1848" : "#161222";
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? char.color : "#2a2540";
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, x, y, w, h, 12);
    ctx.clip();
    const fake = {
      char,
      facing: 1,
      state: "idle",
      timer: 0,
      crouching: false,
      hitFlash: 0,
      attack: char.light,
    };
    ctx.translate(x + w / 2, y + h - 18);
    ctx.scale(0.95, 0.95);
    if (char.id === "grubb") drawGrubb(ctx, fake, 0);
    else if (char.id === "vexa") drawVexa(ctx, fake, 0);
    else if (char.id === "mira") drawMira(ctx, fake, 0);
    else if (char.id === "ruckus") drawRuckus(ctx, fake, 0);
    else drawNyx(ctx, fake, 0);
    ctx.restore();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 16px Trebuchet MS, sans-serif";
    ctx.fillText(char.name, x + 12, y + 24);
    ctx.fillStyle = char.color;
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillText(char.title, x + 12, y + 42);
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawHitSparks(ctx, sparks) {
    for (const s of sparks) {
      ctx.globalAlpha = s.life / 12;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  global.StreamerFightRender = {
    drawArena,
    drawHud,
    drawFighter,
    drawPortrait,
    drawHitSparks,
    roundRect,
  };
})(window);
