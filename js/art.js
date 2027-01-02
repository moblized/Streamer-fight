/* Illustrated fighter sprites and studio arena. Original fictional art only. */
(function (global) {
  const IDS = [
    "grubb", "vexa", "mira", "ruckus", "nyx", "hexa", "brick", "lumen", "silt", "juno",
    "cobalt", "marrow", "pippa", "otto", "kite", "nox", "vera", "dredge", "solstice", "wisp",
  ];

  const images = {
    arena: null,
    idle: {},
    attack: {},
  };
  let pending = 1 + IDS.length * 2;
  let failed = 0;

  function load(src, onload) {
    const img = new Image();
    img.onload = () => {
      onload(img);
      pending -= 1;
    };
    img.onerror = () => {
      failed += 1;
      pending -= 1;
    };
    img.src = src;
  }

  load("assets/arena.jpg", (img) => {
    images.arena = img;
  });
  IDS.forEach((id) => {
    load(`assets/fighters/${id}-idle.png`, (img) => {
      images.idle[id] = img;
    });
    load(`assets/fighters/${id}-attack.png`, (img) => {
      images.attack[id] = img;
    });
  });

  function ready() {
    return pending <= 0 && failed === 0 && images.arena;
  }

  function spriteFor(f) {
    const id = f.char.id;
    const attacking =
      ((f.state === "attack" || f.state === "special" || f.state === "grab" || f.state === "throwing" || f.state === "cinematic") &&
        (f.attack || f.state === "cinematic" || f.state === "throwing" || f.state === "grab"));
    if (attacking && images.attack[id]) return images.attack[id];
    return images.idle[id] || null;
  }

  function bodyHeight(char, look) {
    const base = (look && look.height ? look.height : 200) * 1.32;
    if (char.build === "heavy") return base * 1.05;
    if (char.build === "slim") return base * 0.97;
    return base;
  }

  function poseShift(f, t) {
    const idle = Math.sin(t * 0.08) * 1.6;
    let lean = 0;
    let bob = idle;
    let squashX = 1;
    let squashY = 1;
    let lunge = 0;
    let drop = 0;
    if (f.state === "walk") {
      bob = Math.abs(Math.sin((f.pose || t) * 0.28)) * 5;
      lean = 0.05;
    } else if (f.state === "jump") {
      lean = -0.08;
      squashY = 1.04;
    } else if (f.state === "crouch" || f.crouching) {
      squashY = 0.72;
      squashX = 1.08;
      drop = 4;
    } else if (f.state === "block" || f.state === "blockstun") {
      lean = -0.1;
      lunge = -8;
    } else if (f.state === "hitstun") {
      lean = -0.22;
      lunge = -14;
    } else if (f.state === "attack" || f.state === "special") {
      const move = f.attack;
      if (move && f.timer < move.startup) {
        lean = -0.08;
        lunge = -6;
      } else if (move && f.timer < move.startup + move.active) {
        lean = f.attackKind === "combo" ? 0.16 : 0.1;
        lunge = f.attackKind === "combo" ? 22 : 16;
        squashX = f.attackKind === "combo" ? 1.06 : 1;
      } else {
        lean = 0.03;
        lunge = 6;
      }
    } else if (f.state === "grab") {
      lean = 0.12;
      lunge = 14;
      squashX = 1.04;
    } else if (f.state === "throwing") {
      lean = 0.08 + Math.sin((f.timer || 0) * 0.3) * 0.08;
      lunge = 10;
      bob = Math.sin((f.timer || 0) * 0.25) * 6;
    } else if (f.state === "thrown") {
      lean = (f.spin || 0) * 0.4;
      drop = -(f.lift || 0);
      squashY = 0.92;
    } else if (f.state === "dizzy") {
      lean = Math.sin((f.pose || t) * 0.2) * 0.12;
      bob = Math.sin(t * 0.18) * 4;
    } else if (f.state === "cinematic") {
      lean = 0.18;
      lunge = 18;
      squashX = 1.08;
    } else if (f.state === "ko" || (f.health <= 0 && f.state !== "dizzy" && f.state !== "cinematic")) {
      lean = 1.18;
      drop = 18;
    }
    return { lean, bob, squashX, squashY, lunge, drop };
  }

  function drawArena(ctx, t, chat) {
    if (!images.arena) return false;
    ctx.drawImage(images.arena, 0, 0, 1280, 720);

    const vignette = ctx.createRadialGradient(640, 430, 180, 640, 400, 760);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = "rgba(255, 214, 150, 0.05)";
    ctx.fillRect(0, 488, 1280, 8);

    ctx.fillStyle = "rgba(8, 6, 10, 0.72)";
    ctx.fillRect(0, 688, 1280, 32);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("CHAT", 16, 708);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillText(chat[Math.floor(t / 50) % chat.length], 64, 708);

    ctx.fillStyle = "#ff3355";
    ctx.beginPath();
    ctx.arc(18, 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("LIVE  ·  THE NEST ARENA", 30, 20);
    ctx.fillStyle = "#c8b8a8";
    ctx.fillText("viewers 18,204", 1160, 20);
    return true;
  }

  function drawFighter(ctx, f, t, look, drawAttackFx) {
    const img = spriteFor(f);
    if (!img) return false;
    const pose = poseShift(f, t);
    const height = bodyHeight(f.char, look);
    const width = height * (img.width / img.height);

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    if (f.char.id === "cobalt") ctx.globalAlpha = 0.88;
    if (f.invuln > 0) ctx.globalAlpha = 0.45;
    if (f.hitFlash > 0 && Math.floor(f.hitFlash / 2) % 2 === 0) ctx.globalAlpha = 0.55;

    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(pose.lunge * 0.3, 6, Math.max(28, width * 0.28), 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(pose.lunge, pose.drop - pose.bob - (f.lift || 0));
    ctx.rotate(pose.lean + (f.spin || 0) * 0.15);
    ctx.scale(pose.squashX, pose.squashY);
    ctx.drawImage(img, -width * 0.48, -height, width, height);

    if (f.hitFlash > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.22;
      ctx.drawImage(img, -width * 0.48, -height, width, height);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }

    if (f.state === "attack" || f.state === "special" || f.state === "grab" || f.state === "throwing") {
      const move = f.attack;
      if (move && f.timer >= move.startup && f.timer < move.startup + move.active) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = f.char.color;
        ctx.lineWidth = f.attackKind === "heavy" || f.state === "special" ? 7 : 4;
        ctx.beginPath();
        ctx.arc(width * 0.18, -height * 0.58, f.attackKind === "light" ? 42 : 62, -0.95, 0.75);
        ctx.stroke();
        ctx.restore();
      }
      if (f.state === "grab" || f.state === "throwing") {
        ctx.strokeStyle = "rgba(255, 220, 140, 0.9)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(28, -height * 0.5, 26, -0.8, 0.9);
        ctx.stroke();
      }
    }
    if (f.state === "cinematic") {
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = f.char.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(10, -height * 0.55, 40 + (f.timer % 20), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (f.state === "dizzy") {
      ctx.fillStyle = "#ffd36a";
      ctx.font = "700 16px Trebuchet MS, sans-serif";
      ctx.fillText("★", -8 + Math.sin(t * 0.2) * 10, -height - 8);
    }
    if (typeof drawAttackFx === "function") {
      ctx.save();
      ctx.scale(1, height / 236);
      drawAttackFx(ctx, f);
      ctx.restore();
    }

    if (f.state === "block" || f.state === "blockstun") {
      ctx.strokeStyle = "rgba(190, 230, 255, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(36, -height * 0.55, 34, -1.2, 1.2);
      ctx.stroke();
    }
    if (f.armor > 0) {
      ctx.strokeStyle = "rgba(255, 180, 80, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -height * 0.5, height * 0.34, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  function drawPortrait(ctx, char, x, y, w, h, selected, roundRect) {
    const img = images.idle[char.id];
    if (!img) return false;
    ctx.fillStyle = selected ? "#322838" : "#1c1822";
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? char.color : "#2a2540";
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, x, y, w, h, 8);
    ctx.clip();
    const glow = ctx.createRadialGradient(x + w * 0.78, y + h * 0.42, 8, x + w * 0.78, y + h * 0.42, 64);
    glow.addColorStop(0, "rgba(255, 220, 180, 0.2)");
    glow.addColorStop(1, "rgba(255, 220, 180, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    const srcH = img.height * 0.5;
    const destH = h - 4;
    const destW = destH * (img.width / srcH);
    ctx.drawImage(img, 0, 0, img.width, srcH, x + w - destW - 2, y + 2, destW, destH);
    ctx.restore();
    const fade = ctx.createLinearGradient(x, y, x + 108, y);
    fade.addColorStop(0, "rgba(12, 10, 16, 0.88)");
    fade.addColorStop(1, "rgba(12, 10, 16, 0)");
    ctx.fillStyle = fade;
    ctx.fillRect(x + 1, y + 1, 108, h - 2);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText(char.name, x + 8, y + 18);
    ctx.fillStyle = char.color;
    ctx.font = "10px Trebuchet MS, sans-serif";
    ctx.fillText(char.ability, x + 8, y + 34);
    return true;
  }

  function drawPreview(ctx, char, x, y, scale) {
    const img = images.idle[char.id];
    if (!img) return false;
    const height = Math.min(318, 248 * scale);
    const width = height * (img.width / img.height);
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(x, y + 4, width * 0.28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(img, x - width * 0.5, y - height, width, height);
    ctx.restore();
    return true;
  }

  global.StreamerFightArt = {
    ready,
    drawArena,
    drawFighter,
    drawPortrait,
    drawPreview,
    ids: IDS,
  };
})(window);
