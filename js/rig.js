/* Articulated low-poly fighters. Original fictional roster only. */
(function (global) {
  const TEAR = {
    grubb: "leg", vexa: "leg", mira: "arm", ruckus: "arm", nyx: "leg",
    hexa: "leg", brick: "arm", lumen: "leg", silt: "leg", juno: "leg",
    cobalt: "arm", marrow: "leg", pippa: "leg", otto: "arm", kite: "leg",
    nox: "arm", vera: "leg", dredge: "leg", solstice: "arm", wisp: "leg",
  };

  const DRAW = 1.28;

  function lookOf(char) {
    const looks = global.StreamerFightRender && global.StreamerFightRender.LOOKS;
    return (looks && looks[char.id]) || (looks && looks.vexa) || null;
  }

  function shade(hex, amt) {
    const n = String(hex || "#888888").replace("#", "");
    const full = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
    const num = parseInt(full, 16);
    const clamp = (v) => Math.max(0, Math.min(255, v));
    return `rgb(${clamp((num >> 16) + amt)},${clamp(((num >> 8) & 255) + amt)},${clamp((num & 255) + amt)})`;
  }

  function dims(char, look) {
    const build = char.build === "heavy" ? 1.08 : char.build === "slim" ? 0.94 : 1;
    const h = look.height * build * DRAW;
    return {
      h,
      shoulder: look.shoulder * DRAW,
      hip: look.hip * DRAW,
      upper: h * 0.205,
      fore: h * 0.192,
      thigh: h * 0.248,
      shin: h * 0.232,
      armW: Math.max(9, look.arm * DRAW * 0.92),
      legW: Math.max(10, look.leg * DRAW * 0.92),
      headW: look.headW * DRAW * 1.12,
      headH: look.headH * DRAW * 1.12,
      neck: look.neck * DRAW,
    };
  }

  function halfWidth(char) {
    const look = lookOf(char);
    if (!look) return 42;
    return look.shoulder * DRAW * 0.5 + 14;
  }

  function pairGap(a, b) {
    if (!a || !b) return 220;
    return Math.ceil(halfWidth(a.char) + halfWidth(b.char) + 86);
  }

  function holdGap(a, b) {
    if (!a || !b) return 118;
    return Math.ceil(halfWidth(a.char) + halfWidth(b.char) + 28);
  }

  function chestPoint(f) {
    const look = lookOf(f.char);
    const h = look ? look.height * DRAW : 250;
    const lift = f.lift || 0;
    return {
      x: f.x - f.facing * (look ? look.shoulder * DRAW * 0.18 : 8),
      y: f.y - h * 0.6 - lift,
    };
  }

  function setGrip(grabber, victim, close, reach) {
    if (!grabber || !victim) return;
    const chest = chestPoint(victim);
    grabber.gripClose = close;
    grabber.gripReach = reach == null ? 1 : reach;
    grabber.gripX = chest.x;
    grabber.gripY = chest.y;
    grabber.gripOn = true;
  }

  function clearGrip(f) {
    if (!f) return;
    f.gripOn = false;
    f.gripClose = 0;
    f.gripReach = 0;
  }

  function solveArm(sx, sy, tx, ty, upper, fore, bend) {
    let dx = tx - sx;
    let dy = ty - sy;
    const dist = Math.hypot(dx, dy) || 0.001;
    const max = upper + fore - 2;
    const min = Math.abs(upper - fore) + 2;
    const reach = Math.max(min, Math.min(max, dist));
    const ux = dx / dist;
    const uy = dy / dist;
    const hx = sx + ux * reach;
    const hy = sy + uy * reach;
    const base = Math.atan2(hy - sy, hx - sx);
    const cos = (upper * upper + reach * reach - fore * fore) / (2 * upper * reach);
    const off = Math.acos(Math.max(-1, Math.min(1, cos)));
    const ang = base + bend * off;
    return {
      ex: sx + Math.cos(ang) * upper,
      ey: sy + Math.sin(ang) * upper,
      hx,
      hy,
      reached: dist <= max + 1,
    };
  }

  function prism(ctx, x1, y1, x2, y2, w1, w2, color) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * w1, y1 + ny * w1);
    ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
    ctx.lineTo(x2 - nx * w2, y2 - ny * w2);
    ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x1 + nx * w1, y1 + ny * w1);
    ctx.lineTo(x2 + nx * w2, y2 + ny * w2);
    ctx.lineTo(x2 + nx * w2 * 0.12, y2 + ny * w2 * 0.12);
    ctx.lineTo(x1 + nx * w1 * 0.12, y1 + ny * w1 * 0.12);
    ctx.closePath();
    ctx.fillStyle = shade(color, 26);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x1 - nx * w1, y1 - ny * w1);
    ctx.lineTo(x2 - nx * w2, y2 - ny * w2);
    ctx.lineTo(x2 - nx * w2 * 0.18, y2 - ny * w2 * 0.18);
    ctx.lineTo(x1 - nx * w1 * 0.18, y1 - ny * w1 * 0.18);
    ctx.closePath();
    ctx.fillStyle = shade(color, -32);
    ctx.fill();
  }

  function poly(ctx, pts, color) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function joint(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.86, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.86, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawHand(ctx, x, y, ang, close, skin, shadeSkin) {
    const open = 1 - Math.max(0, Math.min(1, close || 0));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    poly(ctx, [[-8, -9], [11, -8], [12, 8], [-7, 9]], skin);
    poly(ctx, [[-6, 1], [9, 2], [8, 8], [-5, 8]], shadeSkin);
    for (let i = 0; i < 4; i++) {
      const fy = -8 + i * 4.1;
      const curl = 3 + open * 12;
      const drop = (1 - open) * (2.2 + i * 0.45);
      poly(ctx, [[9, fy], [9 + curl, fy + drop], [9 + curl, fy + 2.8 + drop], [9, fy + 2.8]], i % 2 ? shadeSkin : skin);
    }
    poly(ctx, [[0, 6], [8, 11 + open * 3], [2, 13], [-4, 8]], shadeSkin);
    ctx.restore();
  }

  function drawHandOutlined(ctx, x, y, ang, close, skin, shadeSkin) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.strokeStyle = "rgba(20, 12, 10, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-8, -9, 22, 20);
    ctx.restore();
    drawHand(ctx, x, y, ang, close, skin, shadeSkin);
  }

  function localTarget(f, wx, wy) {
    return { x: (wx - f.x) * f.facing, y: wy - (f.y - (f.lift || 0)) };
  }

  function poseOf(f, t) {
    const walk = f.state === "walk" ? Math.sin(f.pose || 0) : 0;
    const idle = Math.sin((t || 0) * 0.07);
    const p = {
      hipDrop: 0,
      chest: 0,
      head: 0,
      lean: 0,
      armF: -0.08,
      armB: 0.14,
      elbowF: 0.42,
      elbowB: 0.34,
      legF: -0.08,
      legB: 0.12,
      kneeF: 0.16,
      kneeB: 0.12,
      handClose: 0.22,
      weight: 0,
    };
    if (f.state === "walk") {
      p.armF = 0.55 * walk;
      p.armB = -0.55 * walk;
      p.elbowF = 0.38;
      p.elbowB = 0.38;
      p.legF = -0.58 * walk;
      p.legB = 0.58 * walk;
      p.kneeF = 0.18 + Math.max(0, walk) * 0.62;
      p.kneeB = 0.18 + Math.max(0, -walk) * 0.62;
      p.hipDrop = Math.abs(walk) * 4;
      p.weight = walk * 3;
    } else if (f.state === "jump" || (!f.onGround && f.state !== "thrown" && f.state !== "hitstun")) {
      p.armF = -0.7;
      p.armB = 0.55;
      p.elbowF = 0.5;
      p.legF = -0.48;
      p.legB = 0.36;
      p.kneeF = 0.95;
      p.kneeB = 0.62;
      p.hipDrop = -2;
    } else if (f.state === "crouch" || f.crouching) {
      p.hipDrop = 28;
      p.legF = -0.78;
      p.legB = 0.64;
      p.kneeF = 1.2;
      p.kneeB = 1.08;
      p.armF = -0.35;
      p.elbowF = 0.85;
    } else if (f.state === "block" || f.state === "blockstun") {
      p.armF = -1.15;
      p.armB = -0.85;
      p.elbowF = 1.2;
      p.elbowB = 1.05;
      p.lean = -0.05;
      p.handClose = 0.75;
      p.hipDrop = 4;
    } else if (f.state === "hitstun") {
      p.lean = -0.14;
      p.head = -0.18;
      p.armF = 0.4;
      p.armB = 0.62;
      p.elbowF = 0.28;
      p.legB = 0.26;
      p.hipDrop = 6;
    } else if (f.state === "attack" || f.state === "special") {
      const move = f.attack;
      if (move && f.timer < move.startup) {
        p.armF = 0.55;
        p.elbowF = 1.15;
        p.lean = -0.08;
        p.chest = -5;
        p.weight = -4;
        p.hipDrop = 3;
      } else if (move && f.timer < move.startup + move.active) {
        p.armF = -1.48;
        p.elbowF = 0.08;
        p.lean = 0.1;
        p.chest = 8;
        p.weight = 6;
        p.legF = -0.26;
        p.handClose = 0.4;
      } else {
        p.armF = -0.35;
        p.elbowF = 0.48;
        p.chest = 2;
      }
    } else if (f.state === "grab") {
      const move = f.attack;
      const u = move ? Math.min(1, f.timer / Math.max(1, move.startup + 2)) : 1;
      p.armF = -0.2 - u * 1.15;
      p.armB = -0.05 - u * 0.95;
      p.elbowF = 0.9 - u * 0.35;
      p.elbowB = 0.75 - u * 0.25;
      p.chest = 7 * u;
      p.lean = 0.07;
      p.weight = 5 * u;
      p.legF = -0.2;
      p.kneeB = 0.3;
      p.hipDrop = 3;
      p.handClose = 0.15 + u * 0.4;
    } else if (f.state === "throwing") {
      const tt = f.timer || 0;
      const lift = tt >= 16 && tt < 28;
      p.chest = tt < 16 ? 8 : lift ? 2 : 6;
      p.lean = tt < 16 ? 0.06 : lift ? -0.04 : 0.04;
      p.weight = tt < 16 ? 4 : lift ? -2 : 3;
      p.legF = -0.32;
      p.legB = 0.28;
      p.kneeF = lift ? 0.55 : 0.38;
      p.kneeB = 0.24;
      p.hipDrop = lift ? -6 : 4;
      p.handClose = tt < 27 ? 1 : Math.max(0, 1 - (tt - 27) / 5);
    } else if (f.state === "thrown") {
      const lift = f.lift || 0;
      const held = f.throwPartner && f.throwPartner.state === "throwing" && (f.throwPartner.timer || 0) < 28;
      if (held) {
        const resist = Math.sin((f.timer || 0) * 0.72) * 0.1;
        p.lean = -0.12 + resist;
        p.head = -0.16;
        p.armF = -0.55;
        p.armB = -0.25;
        p.elbowF = 0.95;
        p.elbowB = 0.8;
        p.handClose = 0.55;
        p.legF = lift > 10 ? -0.08 : -0.28;
        p.legB = lift > 10 ? 0.18 : 0.32;
        p.kneeF = lift > 10 ? 0.7 : 0.4;
        p.kneeB = lift > 10 ? 0.55 : 0.32;
        p.hipDrop = lift > 10 ? -2 : 5;
      } else if (lift > 8) {
        p.lean = -0.06;
        p.armF = 0.45;
        p.armB = 0.7;
        p.elbowF = 0.4;
        p.legF = -0.22;
        p.legB = 0.34;
        p.kneeF = 0.55;
        p.kneeB = 0.48;
      } else {
        p.hipDrop = 18;
        p.kneeF = 1.02;
        p.kneeB = 0.9;
        p.legF = -0.48;
        p.legB = 0.42;
        p.armF = 0.2;
        p.armB = 0.4;
        p.lean = -0.04;
      }
    } else if (f.state === "dizzy") {
      p.head = Math.sin((f.pose || t) * 0.18) * 0.16;
      p.hipDrop = 5 + idle;
      p.armF = 0.1;
      p.armB = 0.22;
    } else if (f.state === "cinematic") {
      if (f.cinematicRole === "victim") {
        p.lean = -0.1;
        p.armF = 0.35;
        p.armB = 0.55;
        p.hipDrop = 4;
      } else {
        p.armF = -1.25;
        p.elbowF = 0.22;
        p.chest = 6;
        p.handClose = 0.45;
        p.weight = 4;
      }
    } else if (f.state === "ko" || (f.health <= 0 && f.state !== "cinematic" && f.state !== "thrown")) {
      p.hipDrop = 36;
      p.lean = 0.22;
      p.legF = -0.85;
      p.legB = 0.18;
      p.kneeF = 1.15;
      p.armF = 0.35;
      p.armB = 0.7;
      p.head = 0.28;
    } else {
      p.hipDrop = idle * 1.4;
      p.armF = -0.06 + idle * 0.03;
      p.armB = 0.12;
      p.elbowF = 0.4;
    }
    return p;
  }

  function drawLeg(ctx, d, look, x, hip, ang, knee, front, hide) {
    if (hide) return null;
    const pants = front ? look.pants : shade(look.pants, -18);
    const kx = x - Math.sin(ang) * d.thigh;
    const ky = hip + Math.cos(ang) * d.thigh;
    prism(ctx, x, hip, kx, ky, d.legW * 0.52, d.legW * 0.4, pants);
    joint(ctx, kx, ky, d.legW * 0.34, shade(pants, -6));
    const shinAng = ang + knee;
    const fx = kx - Math.sin(shinAng) * d.shin;
    const fy = ky + Math.cos(shinAng) * d.shin;
    prism(ctx, kx, ky, fx, fy, d.legW * 0.38, d.legW * 0.28, shade(pants, -8));
    poly(ctx, [[fx - 8, fy - 3], [fx + 14, fy - 2], [fx + 13, fy + 6], [fx - 7, fy + 6]], look.shoe);
    poly(ctx, [[fx + 4, fy - 2], [fx + 14, fy - 1], [fx + 13, fy + 3], [fx + 5, fy + 2]], shade(look.shoe, 18));
    return { x: fx, y: fy };
  }

  function drawArmChain(ctx, d, look, sx, sy, poseAng, elbow, front, target, close, missing) {
    if (missing) return null;
    const sleeveBare = look.sleeve === "bare" || look.sleeve === "vest" || look.sleeve === "crop";
    const upperCol = sleeveBare ? look.skin : front ? look.cloth : shade(look.cloth, -16);
    const foreCol = sleeveBare || look.sleeve === "tank" ? look.skin : shade(upperCol, -8);
    let ex;
    let ey;
    let hx;
    let hy;
    let ang;
    if (target) {
      const solved = solveArm(sx, sy, target.x, target.y, d.upper, d.fore, front ? -1 : 1);
      ex = solved.ex;
      ey = solved.ey;
      hx = solved.hx;
      hy = solved.hy;
      ang = Math.atan2(hy - ey, hx - ex);
    } else {
      ang = poseAng;
      ex = sx - Math.sin(ang) * d.upper;
      ey = sy + Math.cos(ang) * d.upper;
      const fang = ang - elbow;
      hx = ex - Math.sin(fang) * d.fore;
      hy = ey + Math.cos(fang) * d.fore;
      ang = Math.atan2(hy - ey, hx - ex);
    }
    prism(ctx, sx, sy, ex, ey, d.armW * 0.5, d.armW * 0.38, upperCol);
    joint(ctx, ex, ey, d.armW * 0.34, shade(upperCol, -8));
    prism(ctx, ex, ey, hx, hy, d.armW * 0.36, d.armW * 0.26, foreCol);
    if (target) drawHandOutlined(ctx, hx, hy, ang, close, look.skin, look.skinShade);
    else drawHand(ctx, hx, hy, ang, close, look.skin, look.skinShade);
    return { x: hx, y: hy, ex, ey };
  }

  function drawHairBack(ctx, look, d) {
    const hair = look.hair;
    const style = look.hairStyle;
    if (style === "hidden") return;
    if (style === "long" || style === "flow") {
      poly(ctx, [[-d.headW * 0.9, -d.headH * 0.2], [-d.headW * 1.15, d.headH * 0.9], [-d.headW * 0.2, d.headH * 1.05], [d.headW * 0.15, 4]], hair);
    } else if (style === "pony") {
      poly(ctx, [[-d.headW * 0.7, -2], [-d.headW - 12, 18], [-d.headW + 2, 16]], hair);
    } else if (style === "puff") {
      poly(ctx, [[-d.headW - 6, -d.headH * 0.4], [-d.headW - 2, d.headH * 0.2], [-4, -2]], hair);
    }
  }

  function drawHairFront(ctx, look, d) {
    const hair = look.hair;
    const style = look.hairStyle;
    if (style === "hidden") return;
    if (style === "long" || style === "flow") {
      poly(ctx, [[-d.headW, -d.headH * 0.55], [d.headW * 0.7, -d.headH * 0.7], [d.headW * 0.2, -d.headH * 0.15], [-d.headW * 0.85, -d.headH * 0.05]], hair);
    } else if (style === "pony") {
      poly(ctx, [[-d.headW, -d.headH * 0.62], [d.headW * 0.8, -d.headH * 0.5], [d.headW * 0.3, -d.headH * 0.08], [-d.headW * 0.9, -2]], hair);
    } else if (style === "puff") {
      poly(ctx, [[-d.headW - 3, -d.headH * 0.85], [d.headW + 2, -d.headH * 0.9], [d.headW * 0.4, -d.headH * 0.2], [-d.headW, -d.headH * 0.15]], hair);
    } else if (style === "spikes") {
      poly(ctx, [[-10, -d.headH * 0.35], [-4, -d.headH - 10], [1, -d.headH * 0.25], [7, -d.headH - 8], [13, -d.headH * 0.2], [-12, -2]], hair);
    } else if (style === "wild") {
      poly(ctx, [[-d.headW - 2, -d.headH * 0.7], [d.headW, -d.headH - 2], [d.headW + 3, -2], [-d.headW, 0]], hair);
      poly(ctx, [[-d.headW - 6, -4], [-d.headW + 2, 10], [-d.headW + 6, -2]], hair);
    } else if (style === "bowl" || style === "tufts") {
      poly(ctx, [[-d.headW - 1, -d.headH * 0.25], [-d.headW * 0.2, -d.headH * 0.85], [d.headW, -d.headH * 0.4], [d.headW * 0.5, -2], [-d.headW * 0.7, 0]], hair);
    } else {
      poly(ctx, [[-d.headW, -d.headH * 0.28], [d.headW * 0.15, -d.headH * 0.78], [d.headW * 0.85, -d.headH * 0.35], [d.headW * 0.4, -2], [-d.headW * 0.75, -1]], hair);
    }
  }

  function drawHead(ctx, f, look, d, p, neckX, neckY) {
    const hx = neckX + look.hunch * 0.12;
    const hy = neckY - d.headH * 0.62;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(p.head * 0.35);
    if (look.face === "crt") {
      poly(ctx, [[-18, -16], [18, -16], [20, 14], [-20, 14]], "#2a3038");
      poly(ctx, [[-13, -11], [13, -11], [14, 9], [-14, 9]], "#143024");
      ctx.fillStyle = "#7dffb0";
      ctx.fillRect(-8, -4, 6, 3);
      ctx.fillRect(3, -4, 6, 3);
      ctx.strokeStyle = "#9ad7b0";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, 5);
      ctx.lineTo(7, 5);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (f.char.id === "otto") {
      poly(ctx, [[-17, -18], [17, -18], [18, 13], [-18, 13]], "#d5dde6");
      poly(ctx, [[-12, -8], [12, -8], [12, 6], [-12, 6]], "#8aa0b4");
      ctx.strokeStyle = look.cloth;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -1, 8, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();
      return;
    }
    drawHairBack(ctx, look, d);
    poly(ctx, [
      [-d.headW * 0.92, -d.headH * 0.55],
      [d.headW * 0.55, -d.headH * 0.72],
      [d.headW * 0.95, -d.headH * 0.1],
      [d.headW * 0.72, d.headH * 0.42],
      [d.headW * 0.1, d.headH * 0.62],
      [-d.headW * 0.7, d.headH * 0.38],
      [-d.headW, 0],
    ], look.skin);
    poly(ctx, [[-d.headW * 0.85, 0], [-d.headW * 0.15, d.headH * 0.5], [-d.headW * 0.55, d.headH * 0.28]], look.skinShade);
    poly(ctx, [[d.headW * 0.35, -2], [d.headW * 0.95, 1], [d.headW * 0.55, 6]], look.skinShade);
    if (look.face !== "mask") {
      ctx.fillStyle = "#f7f2ea";
      ctx.fillRect(d.headW * 0.08, -d.headH * 0.16, 5.2, 4.2);
      ctx.fillRect(d.headW * 0.4, -d.headH * 0.18, 5.2, 4.2);
      ctx.fillStyle = "#1a1210";
      ctx.fillRect(d.headW * 0.2, -d.headH * 0.12, 2.8, 3.2);
      ctx.fillRect(d.headW * 0.52, -d.headH * 0.14, 2.8, 3.2);
      poly(ctx, [[d.headW * 0.55, -1], [d.headW * 0.92, 2], [d.headW * 0.5, 6]], look.skinShade);
      ctx.fillStyle = shade(look.skin, -50);
      ctx.fillRect(d.headW * 0.16, d.headH * 0.24, 8, 1.8);
    }
    if (look.face === "mask") {
      poly(ctx, [[-d.headW * 0.15, -2], [d.headW * 0.85, -4], [d.headW * 0.7, 9], [-d.headW * 0.05, 8]], "#f4eefc");
      poly(ctx, [[-d.headW * 0.95, -d.headH * 0.7], [d.headW * 0.2, -d.headH * 0.85], [d.headW * 0.55, -d.headH * 0.2], [-d.headW * 0.7, -d.headH * 0.05]], look.cloth2);
    }
    if (look.face === "beard" || look.face === "fullbeard" || look.face === "stubble") {
      const deep = look.face === "stubble" ? shade(look.hair, 20) : look.hair;
      poly(ctx, [[-d.headW * 0.15, 4], [d.headW * 0.78, 3], [d.headW * 0.4, d.headH * 0.7], [-d.headW * 0.2, d.headH * 0.42]], deep);
    }
    if (look.face === "glasses" || look.face === "lens") {
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(d.headW * 0.05, -d.headH * 0.2, 7, 5.5);
      ctx.strokeRect(d.headW * 0.38, -d.headH * 0.22, 7, 5.5);
    }
    if (look.face === "liner") {
      ctx.strokeStyle = "#2a1020";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(d.headW * 0.08, -d.headH * 0.16);
      ctx.lineTo(d.headW * 0.55, -d.headH * 0.2);
      ctx.stroke();
    }
    drawHairFront(ctx, look, d);
    drawHeadProp(ctx, f, look, d);
    ctx.restore();
  }

  function drawHeadProp(ctx, f, look, d) {
    const id = f.char.id;
    if (id === "grubb") {
      poly(ctx, [[-11, -d.headH * 0.7], [0, -d.headH - 8], [11, -d.headH * 0.7], [6, -d.headH * 0.55], [-6, -d.headH * 0.55]], "#e0c040");
      ctx.strokeStyle = "#2a2414";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -d.headH * 0.7);
      ctx.lineTo(-9, -d.headH - 12);
      ctx.moveTo(4, -d.headH * 0.7);
      ctx.lineTo(10, -d.headH - 11);
      ctx.stroke();
    } else if (id === "vexa") {
      poly(ctx, [[-d.headW * 0.7, -4], [d.headW * 0.85, -5], [d.headW * 0.75, 3], [-d.headW * 0.6, 4]], "#4de0ff");
    } else if (id === "ruckus") {
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -2, d.headW * 0.85, Math.PI * 1.02, Math.PI * 1.98);
      ctx.stroke();
      poly(ctx, [[d.headW * 0.7, -1], [d.headW * 0.95, 2], [d.headW * 0.88, 8], [d.headW * 0.62, 6]], "#222");
    } else if (id === "lumen") {
      ctx.strokeStyle = "#f2e2a0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(d.headW * 0.95, -1, 8, 0, Math.PI * 2);
      ctx.stroke();
    } else if (id === "brick") {
      poly(ctx, [[-d.headW, -d.headH * 0.2], [d.headW, -d.headH * 0.25], [d.headW * 0.9, d.headH * 0.15], [-d.headW * 0.9, d.headH * 0.2]], shade(look.skin, -8));
    }
  }

  function drawProp(ctx, f, look, d, shY) {
    const id = f.char.id;
    if (id === "nyx") {
      prism(ctx, -4, shY + 10, 30, shY - 40, 2.2, 2.2, "#d8d0c4");
      ctx.strokeStyle = "#ff4d8d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(32, shY - 44, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (id === "silt") {
      poly(ctx, [[-d.shoulder * 0.72, shY + 6], [d.shoulder * 0.1, shY - 8], [d.shoulder * 0.16, shY + 30], [-d.shoulder * 0.58, shY + 34]], "#1f6a62");
    } else if (id === "dredge") {
      poly(ctx, [[-d.shoulder * 0.9, shY + 2], [-d.shoulder * 0.48, shY - 10], [-d.shoulder * 0.28, shY + 16]], look.skinShade);
      ctx.fillStyle = "#1a1210";
      ctx.fillRect(-d.shoulder * 0.74, shY - 1, 2.2, 2.2);
    } else if (id === "solstice") {
      prism(ctx, 8, shY + 2, 24, shY - 30, 2.1, 3, "#c8b070");
      poly(ctx, [[16, shY - 36], [32, shY - 31], [29, shY - 24], [14, shY - 28]], "#d8c48a");
    } else if (id === "kite") {
      poly(ctx, [[8, shY + 12], [24, shY + 10], [26, shY + 32], [10, shY + 34]], "#efe6c8");
    } else if (id === "marrow") {
      prism(ctx, 8, shY + 8, 18, shY - 12, 2, 2.4, "#222");
    } else if (id === "pippa") {
      prism(ctx, 6, shY + 6, 20, shY - 10, 1.6, 1.6, "#d0d4dc");
    } else if (id === "brick") {
      poly(ctx, [[8, shY + 12], [18, shY + 12], [18, shY + 20], [8, shY + 20]], "#ff3355");
    } else if (id === "juno") {
      ctx.fillStyle = "#f4f0ff";
      ctx.fillRect(-1, shY + 14, 9, 2.2);
      ctx.fillRect(2.4, shY + 10, 2.2, 9);
    } else if (id === "grubb") {
      poly(ctx, [[-d.shoulder * 0.2, shY + 16], [d.shoulder * 0.35, shY + 20], [d.shoulder * 0.1, shY + 42], [-d.shoulder * 0.25, shY + 38]], shade(look.cloth, -12));
    }
  }

  function drawRobe(ctx, look, d, hip) {
    poly(ctx, [[-d.hip * 0.62, hip - 4], [d.hip * 0.58, hip - 6], [d.hip * 0.95, 1], [-d.hip * 1.02, 2]], look.cloth2);
    poly(ctx, [[-d.hip * 0.2, hip], [d.hip * 0.15, hip + 2], [d.hip * 0.35, 0], [-d.hip * 0.45, 1]], shade(look.cloth2, 16));
    poly(ctx, [[-10, -1], [-2, 4], [-14, 4]], look.shoe);
    poly(ctx, [[6, -1], [16, 4], [2, 4]], look.shoe);
  }

  function drawTorso(ctx, look, d, p, sh, hip, chestX) {
    const sw = d.shoulder;
    const hw = d.hip;
    poly(ctx, [
      [-sw * 0.52 + chestX, sh + 2],
      [sw * 0.5 + chestX, sh],
      [hw * 0.46, hip + 2],
      [-hw * 0.5, hip + 4],
    ], look.cloth);
    poly(ctx, [
      [sw * 0.08 + chestX, sh + 1],
      [sw * 0.5 + chestX, sh],
      [hw * 0.46, hip + 2],
      [hw * 0.04, hip + 3],
    ], shade(look.cloth, 20));
    poly(ctx, [
      [-sw * 0.52 + chestX, sh + 2],
      [-sw * 0.18 + chestX, sh + 4],
      [-hw * 0.16, hip + 2],
      [-hw * 0.5, hip + 4],
    ], shade(look.cloth, -18));
    if (look.torso === "tank" || look.sleeve === "bare") {
      poly(ctx, [[-sw * 0.28 + chestX, sh + 8], [sw * 0.3 + chestX, sh + 6], [sw * 0.22 + chestX, sh + 22], [-sw * 0.2 + chestX, sh + 24]], look.skin);
    }
    if (look.belly) {
      poly(ctx, [[-10, sh + 24], [look.belly * 0.85, sh + 30], [8, hip - 1], [-12, hip - 4]], shade(look.cloth, -12));
    }
    poly(ctx, [[-hw * 0.42, hip - 2], [hw * 0.4, hip - 4], [hw * 0.36, hip + 10], [-hw * 0.4, hip + 12]], shade(look.pants || look.cloth2, -4));
  }

  function drawFighter(ctx, f, t) {
    const look = lookOf(f.char);
    if (!look) return false;
    const d = dims(f.char, look);
    const p = poseOf(f, t);
    const tear = f.dismembered ? TEAR[f.char.id] : null;
    const lift = f.state === "thrown" || f.state === "hitstun" ? f.lift || 0 : 0;

    ctx.save();
    ctx.translate(f.x, f.y - lift);
    ctx.scale(f.facing, 1);
    if (f.char.id === "cobalt") ctx.globalAlpha = 0.86;
    if (f.invuln > 0) ctx.globalAlpha = 0.45;
    if (f.hitFlash > 0 && Math.floor(f.hitFlash / 2) % 2 === 0) ctx.globalAlpha = 0.55;

    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(p.weight, 6 + lift * 0.15, Math.max(28, d.shoulder * 0.62), 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const hip = -d.h * 0.46 + p.hipDrop;
    const sh = -d.h * 0.73 + look.hunch * DRAW * 0.32 + p.hipDrop * 0.4;
    const chestX = p.chest + p.lean * 16 + p.weight * 0.35;

    if (!look.hideLegs) {
      drawLeg(ctx, d, look, -look.stance * DRAW * 0.34, hip, p.legB, p.kneeB, false, tear === "leg");
      drawLeg(ctx, d, look, look.stance * DRAW * 0.36, hip, p.legF, p.kneeF, true, false);
    } else {
      drawRobe(ctx, look, d, hip);
    }
    if (tear === "leg" && !look.hideLegs) {
      joint(ctx, look.stance * DRAW * 0.36, hip + 6, 10, "#5a0a14");
      joint(ctx, look.stance * DRAW * 0.36, hip + 6, 5.5, "#c41830");
    }

    let gripTarget = null;
    let gripTargetB = null;
    if (f.gripOn && (f.state === "grab" || f.state === "throwing")) {
      const local = localTarget(f, f.gripX, f.gripY);
      const reach = f.gripReach == null ? 1 : f.gripReach;
      const restX = chestX + 18;
      const restY = sh + 16;
      gripTarget = {
        x: restX + (local.x - restX) * reach,
        y: restY + (local.y - restY) * reach,
      };
      gripTargetB = { x: gripTarget.x - 4, y: gripTarget.y + 18 };
    }

    const close = f.gripOn ? f.gripClose || 0 : p.handClose;
    drawArmChain(ctx, d, look, -d.shoulder * 0.4 + chestX * 0.15, sh + 10, p.armB, p.elbowB, false, gripTargetB, close * 0.9, false);

    drawTorso(ctx, look, d, p, sh, hip, chestX);
    prism(ctx, chestX * 0.25, sh - 1, chestX * 0.18, sh - 13, d.neck * 0.42, d.neck * 0.36, look.skin);
    drawHead(ctx, f, look, d, p, chestX * 0.22, sh - 6);
    drawProp(ctx, f, look, d, sh);

    const frontMissing = tear === "arm";
    drawArmChain(
      ctx,
      d,
      look,
      d.shoulder * 0.38 + chestX,
      sh + 9,
      p.armF,
      p.elbowF,
      true,
      gripTarget,
      close,
      frontMissing
    );
    if (frontMissing) {
      joint(ctx, d.shoulder * 0.38 + chestX, sh + 11, 9, "#5a0a14");
      joint(ctx, d.shoulder * 0.38 + chestX, sh + 11, 5, "#c41830");
    }

    if (f.state === "block" || f.state === "blockstun") {
      ctx.strokeStyle = "rgba(190, 230, 255, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(30, sh + 18, 26, -1.1, 1.1);
      ctx.stroke();
    }
    if (f.armor > 0) {
      ctx.strokeStyle = "rgba(255, 180, 80, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -d.h * 0.5, d.h * 0.32, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (f.state === "dizzy") {
      ctx.fillStyle = "#ffd36a";
      ctx.font = "700 16px Trebuchet MS, sans-serif";
      ctx.fillText("★", -6, -d.h - 8);
    }
    ctx.restore();
    return true;
  }

  function drawDetachedLimb(ctx, f, t) {
    if (!f || !f.dismembered) return false;
    const look = lookOf(f.char);
    if (!look) return false;
    const d = dims(f.char, look);
    const kind = TEAR[f.char.id] || "arm";
    const fly = Math.max(0, f.dismemberT || 0);
    const dx = f.facing * (36 + Math.min(120, fly * 1.7));
    const dy = -90 - Math.min(70, fly * 1.2) + Math.min(40, Math.max(0, fly - 50) * 0.4);
    ctx.save();
    ctx.translate(f.x + dx, f.y + dy);
    ctx.rotate(Math.min(0.8, fly * 0.02) * f.facing);
    if (kind === "leg") {
      prism(ctx, 0, -28, 4, 8, d.legW * 0.45, d.legW * 0.34, look.pants);
      prism(ctx, 4, 8, 6, 36, d.legW * 0.34, d.legW * 0.28, shade(look.pants, -8));
      poly(ctx, [[-2, 34], [16, 35], [15, 42], [-3, 41]], look.shoe);
      joint(ctx, 0, -28, 6, "#c41830");
    } else {
      const sleeve = look.sleeve === "bare" || look.sleeve === "vest" ? look.skin : look.cloth;
      prism(ctx, 0, -8, 22, 6, d.armW * 0.46, d.armW * 0.36, sleeve);
      prism(ctx, 22, 6, 40, 16, d.armW * 0.36, d.armW * 0.28, look.skin);
      drawHand(ctx, 42, 17, 0.4, 0.2, look.skin, look.skinShade);
      joint(ctx, 0, -8, 6, "#c41830");
    }
    ctx.restore();
    return true;
  }

  function fakeFighter(char) {
    return {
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
      onGround: true,
      lift: 0,
    };
  }

  function drawPortrait(ctx, char, x, y, w, h, selected, roundRect) {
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
    ctx.translate(x + w * 0.7, y + h + 8);
    ctx.scale(0.3, 0.3);
    drawFighter(ctx, fakeFighter(char), 0);
    ctx.restore();
    ctx.fillStyle = "rgba(12, 10, 16, 0.78)";
    ctx.fillRect(x + 1, y + 1, w - 2, 36);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText(char.name, x + 8, y + 16);
    ctx.fillStyle = char.color;
    ctx.font = "10px Trebuchet MS, sans-serif";
    ctx.fillText(char.ability, x + 8, y + 30);
    return true;
  }

  function drawPreview(ctx, char, x, y, scale, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawFighter(ctx, fakeFighter(char), t || 0);
    ctx.restore();
    return true;
  }

  global.StreamerFightRig = {
    drawFighter,
    drawDetachedLimb,
    drawPortrait,
    drawPreview,
    pairGap,
    holdGap,
    halfWidth,
    setGrip,
    clearGrip,
    chestPoint,
    tearKind(id) {
      return TEAR[id] || "arm";
    },
  };
})(window);
