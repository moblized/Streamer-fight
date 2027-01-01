(function (global) {
  const CHAT = [
    "mod_bagel: keep it fictional",
    "lurkmode42: clean spacing",
    "clipgoblin: that heavy was rude",
    "nestfan: long live the crumbs",
    "queuegoblin: frames!!",
    "mutedchat: ...",
    "raidhorn: LETS GOOO",
    "highlightowl: clip it",
  ];

  function drawArena(ctx, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, "#1a1028");
    sky.addColorStop(0.45, "#241833");
    sky.addColorStop(1, "#120c1a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = "#2a1c22";
    ctx.fillRect(0, 0, 1280, 78);
    for (let i = 0; i < 8; i++) {
      const x = 70 + i * 150;
      ctx.fillStyle = "#3a2a30";
      ctx.fillRect(x, 18, 86, 18);
      ctx.fillStyle = `rgba(255, 214, 140, ${0.35 + Math.sin(t * 0.05 + i) * 0.08})`;
      ctx.beginPath();
      ctx.moveTo(x + 10, 36);
      ctx.lineTo(x + 76, 36);
      ctx.lineTo(x + 110, 210);
      ctx.lineTo(x - 24, 210);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "#1a1424";
    ctx.fillRect(40, 96, 1200, 168);
    for (let i = 0; i < 7; i++) {
      const x = 64 + i * 168;
      ctx.fillStyle = "#0d0b14";
      roundRect(ctx, x, 112, 148, 96, 6);
      ctx.fill();
      const glow = ctx.createLinearGradient(x, 120, x, 196);
      glow.addColorStop(0, `hsl(${(t * 0.3 + i * 28) % 360} 55% 42%)`);
      glow.addColorStop(1, "#14101c");
      ctx.fillStyle = glow;
      ctx.fillRect(x + 8, 120, 132, 72);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let s = 0; s < 6; s++) ctx.fillRect(x + 8, 124 + s * 12, 132, 1);
    }

    ctx.fillStyle = "#2a2230";
    ctx.fillRect(0, 430, 1280, 130);
    ctx.fillStyle = "#3a3040";
    ctx.fillRect(0, 430, 1280, 8);

    const floor = ctx.createLinearGradient(0, 560, 0, 720);
    floor.addColorStop(0, "#4a3a32");
    floor.addColorStop(0.18, "#3a2c28");
    floor.addColorStop(1, "#1c1412");
    ctx.fillStyle = floor;
    ctx.fillRect(0, 560, 1280, 160);
    ctx.strokeStyle = "rgba(255, 220, 180, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 572 + i * 9);
      ctx.lineTo(1280, 572 + i * 9);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 210, 140, 0.12)";
    ctx.fillRect(0, 560, 1280, 6);

    ctx.fillStyle = "rgba(8,6,10,0.55)";
    ctx.fillRect(0, 688, 1280, 32);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("CHAT", 16, 708);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillText(CHAT[Math.floor(t / 50) % CHAT.length], 64, 708);

    ctx.fillStyle = "#ff3355";
    ctx.beginPath();
    ctx.arc(18, 14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("LIVE  ·  THE NEST ARENA", 30, 18);
    ctx.fillStyle = "#c8b8a8";
    ctx.fillText("viewers 18,204", 1160, 18);
  }

  function drawHud(ctx, p1, p2, timer, roundLabel) {
    drawHealth(ctx, 40, 36, 500, p1, false);
    drawHealth(ctx, 740, 36, 500, p2, true);
    ctx.fillStyle = "#120e16";
    roundRect(ctx, 590, 30, 100, 46, 8);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 26px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(Math.max(0, Math.ceil(timer))).padStart(2, "0"), 640, 62);
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#c8b8a8";
    ctx.fillText(roundLabel, 640, 90);
    ctx.textAlign = "left";
  }

  function drawHealth(ctx, x, y, w, fighter, flip) {
    ctx.fillStyle = "#1a1420";
    roundRect(ctx, x, y, w, 26, 5);
    ctx.fill();
    const pct = fighter.health / fighter.maxHealth;
    const fillW = Math.max(0, (w - 6) * pct);
    ctx.fillStyle = pct > 0.3 ? fighter.char.color : "#ff3355";
    if (fillW > 1) {
      if (flip) roundRect(ctx, x + w - 3 - fillW, y + 3, fillW, 20, 4);
      else roundRect(ctx, x + 3, y + 3, fillW, 20, 4);
      ctx.fill();
    }
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 14px Trebuchet MS, sans-serif";
    ctx.textAlign = flip ? "right" : "left";
    ctx.fillText(`${fighter.char.name}  ·  ${fighter.char.title}`, flip ? x + w : x, y + 44);
    if (fighter.cooldown > 0) {
      ctx.fillStyle = "#9b93b8";
      ctx.font = "11px Trebuchet MS, sans-serif";
      ctx.fillText(`${fighter.char.ability} ${Math.ceil(fighter.cooldown / 60)}s`, flip ? x + w : x, y + 60);
    } else {
      ctx.fillStyle = fighter.char.color;
      ctx.font = "11px Trebuchet MS, sans-serif";
      ctx.fillText(`${fighter.char.ability} ready`, flip ? x + w : x, y + 60);
    }
    ctx.textAlign = "left";
  }

  function pose(f, t) {
    const walk = f.state === "walk" ? Math.sin(f.pose || t * 0.28) : 0;
    const idle = Math.sin(t * 0.08) * 1.4;
    let lean = 0;
    let armF = 0.35;
    let armB = -0.25;
    let legF = 0.08;
    let legB = -0.06;
    let crouch = 0;
    let head = 0;
    if (f.state === "walk") {
      armF = 0.55 * walk;
      armB = -0.55 * walk;
      legF = 0.55 * walk;
      legB = -0.55 * walk;
    } else if (f.state === "jump") {
      armF = -0.8;
      armB = 0.5;
      legF = 0.7;
      legB = 0.35;
    } else if (f.state === "crouch" || f.crouching) {
      crouch = 28;
      armF = 0.7;
      legF = 0.9;
      legB = -0.7;
    } else if (f.state === "block" || f.state === "blockstun") {
      armF = -1.15;
      armB = -0.9;
      lean = -0.08;
    } else if (f.state === "hitstun") {
      lean = -0.22;
      head = -0.25;
      armF = 0.9;
      armB = 0.6;
    } else if (f.state === "attack" || f.state === "special") {
      const move = f.attack;
      const total = move.startup + move.active + move.recovery;
      const p = f.timer / total;
      if (f.timer < move.startup) {
        armF = -0.9;
        lean = -0.1;
      } else if (f.timer < move.startup + move.active) {
        armF = 1.35;
        lean = 0.16;
      } else {
        armF = 0.5;
      }
      void p;
    } else if (f.state === "ko") {
      lean = 1.2;
    }
    return { walk, idle, lean, armF, armB, legF, legB, crouch, head };
  }

  function drawFighter(ctx, f, t) {
    const p = pose(f, t);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing * 1.28, 1.28);
    if (f.invuln > 0) ctx.globalAlpha = 0.45;
    if (f.hitFlash > 0 && Math.floor(f.hitFlash / 2) % 2 === 0) ctx.globalAlpha = 0.55;
    if (f.state === "ko" || f.health <= 0) {
      ctx.rotate(1.25);
      ctx.translate(8, 16);
    } else {
      ctx.rotate(p.lean);
      ctx.translate(0, p.idle + p.crouch);
    }

    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 6 - p.crouch, 36, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const heavy = f.char.build === "heavy";
    const slim = f.char.build === "slim";
    const torsoW = heavy ? 50 : slim ? 32 : 40;
    const torsoH = heavy ? 62 : 58;

    drawLimb(ctx, -12, -70, 14, 38, p.legB, f.char.pants);
    drawLimb(ctx, 10, -70, 14, 38, p.legF, f.char.pants);
    drawLimb(ctx, -14, -34, 13, 32, p.legB * 0.35, shade(f.char.pants, -12));
    drawLimb(ctx, 10, -34, 13, 32, p.legF * 0.3, shade(f.char.pants, -12));
    ctx.fillStyle = "#1a1410";
    ctx.fillRect(-22, -6, 18, 7);
    ctx.fillRect(6, -6, 18, 7);

    ctx.fillStyle = shade(f.char.cloth, -22);
    roundRect(ctx, -torsoW / 2, -68 - torsoH, torsoW, torsoH, 12);
    ctx.fill();
    const clothGrad = ctx.createLinearGradient(-torsoW / 2, 0, torsoW / 2, 0);
    clothGrad.addColorStop(0, shade(f.char.cloth, -10));
    clothGrad.addColorStop(0.45, f.char.cloth);
    clothGrad.addColorStop(1, shade(f.char.cloth, 18));
    ctx.fillStyle = clothGrad;
    roundRect(ctx, -torsoW / 2 + 3, -66 - torsoH, torsoW - 7, torsoH - 8, 10);
    ctx.fill();
    ctx.fillStyle = shade(f.char.cloth, -30);
    ctx.fillRect(-torsoW / 2 + 6, -78, torsoW - 12, 6);

    drawLimb(ctx, -torsoW / 2 - 5, -118, 12, 36, p.armB, f.char.cloth);
    drawLimb(ctx, torsoW / 2 - 4, -118, 12, 38, p.armF, f.char.skin);
    ctx.fillStyle = f.char.skin;
    ctx.beginPath();
    ctx.arc(torsoW / 2 + 8, -86, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = shade(f.char.skin, -18);
    ctx.fillRect(-5, -128, 10, 10);
    ctx.fillStyle = f.char.skin;
    ctx.beginPath();
    ctx.ellipse(0, -146 + p.head * 8, slim ? 16 : 18, 21, p.head, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shade(f.char.skin, -28);
    ctx.beginPath();
    ctx.ellipse(5, -142, 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1210";
    ctx.beginPath();
    ctx.arc(7, -150, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4efe8";
    ctx.beginPath();
    ctx.arc(7.6, -150.4, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = shade(f.char.skin, -40);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(4, -138);
    ctx.quadraticCurveTo(8, -135, 12, -138);
    ctx.stroke();

    drawHairAndProp(ctx, f, t);
    if (f.state === "block" || f.state === "blockstun") {
      ctx.strokeStyle = "rgba(190, 230, 255, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(22, -96, 26, -1.15, 1.15);
      ctx.stroke();
    }
    if (f.armor > 0) {
      ctx.strokeStyle = "rgba(255, 180, 80, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -90, 48, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLimb(ctx, x, y, w, h, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    roundRect(ctx, -w / 2, 0, w, h, 5);
    ctx.fill();
    ctx.restore();
  }

  function drawHairAndProp(ctx, f, t) {
    ctx.fillStyle = f.char.hair;
    ctx.beginPath();
    ctx.ellipse(0, -160, 17, 11, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    const prop = f.char.prop;
    if (prop === "crown") {
      ctx.fillStyle = "#d4b24a";
      ctx.fillRect(-14, -172, 28, 6);
      ctx.fillRect(-12, -182, 6, 10);
      ctx.fillRect(-3, -186, 6, 14);
      ctx.fillRect(6, -182, 6, 10);
      ctx.strokeStyle = "#cfc07a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -150);
      ctx.quadraticCurveTo(-22, -176, -12, -186);
      ctx.moveTo(8, -150);
      ctx.quadraticCurveTo(24, -174, 14, -186);
      ctx.stroke();
    } else if (prop === "visor") {
      ctx.fillStyle = "#102028";
      ctx.fillRect(-14, -140, 28, 8);
      ctx.fillStyle = "#4de0ff";
      ctx.fillRect(-11, -138, 22, 4);
    } else if (prop === "mask") {
      ctx.fillStyle = "#f7f1ff";
      ctx.beginPath();
      ctx.ellipse(0, -132, 16, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a1848";
      ctx.fillRect(-8, -136, 16, 3);
    } else if (prop === "headset") {
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc(-16, -134, 6, 0, Math.PI * 2);
      ctx.arc(16, -134, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop === "ring") {
      ctx.strokeStyle = "#ffd36a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -132, 24, 0, Math.PI * 2);
      ctx.stroke();
    } else if (prop === "antenna") {
      ctx.strokeStyle = f.char.color;
      ctx.beginPath();
      ctx.moveTo(0, -150);
      ctx.lineTo(8, -176);
      ctx.stroke();
    } else if (prop === "mic") {
      ctx.fillStyle = "#222";
      ctx.fillRect(18, -120, 6, 22);
      ctx.beginPath();
      ctx.arc(21, -124, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop === "gavel") {
      ctx.fillStyle = "#c9a227";
      ctx.fillRect(20, -118, 18, 8);
    } else if (prop === "puppet") {
      ctx.fillStyle = "#f0d0b0";
      ctx.beginPath();
      ctx.arc(-28, -100 + Math.sin(t * 0.1) * 3, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop === "crt") {
      ctx.fillStyle = "#143024";
      ctx.fillRect(-12, -142, 24, 16);
      ctx.fillStyle = "#7dff9a";
      ctx.fillRect(-9, -139, 18, 10);
    }
  }

  function shade(hex, amt) {
    const n = hex.replace("#", "");
    const num = parseInt(n.length === 3 ? n.split("").map((c) => c + c).join("") : n, 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (num & 255) + amt));
    return `rgb(${r},${g},${b})`;
  }

  function drawPortrait(ctx, char, x, y, w, h, selected) {
    ctx.fillStyle = selected ? "#2a2030" : "#16121a";
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? char.color : "#2a2540";
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, x, y, w, h, 8);
    ctx.clip();
    const fake = {
      char,
      x: 0,
      y: 0,
      facing: 1,
      state: "idle",
      timer: 0,
      crouching: false,
      hitFlash: 0,
      attack: char.light,
      pose: 0,
      invuln: 0,
      armor: 0,
      health: 1,
    };
    ctx.translate(x + w * 0.74, y + h - 4);
    ctx.scale(0.34, 0.34);
    drawFighter(ctx, fake, 0);
    ctx.restore();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText(char.name, x + 8, y + 16);
    ctx.fillStyle = char.color;
    ctx.font = "10px Trebuchet MS, sans-serif";
    ctx.fillText(char.ability, x + 8, y + 30);
  }

  function drawWorld(ctx, world) {
    for (const d of world.dust) {
      ctx.globalAlpha = d.life / 16;
      ctx.fillStyle = "#c8b8a0";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (const p of world.projectiles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.w / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const trap of world.traps) {
      ctx.fillStyle = trap.color;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(trap.x - trap.w / 2, trap.y, trap.w, trap.h);
      ctx.globalAlpha = 1;
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.max(0.1, w / 2), Math.max(0.1, h / 2));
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
    drawWorld,
    roundRect,
  };
})(window);
