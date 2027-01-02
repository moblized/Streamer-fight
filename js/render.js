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

  const LOOKS = {
    grubb: {
      height: 168, hunch: 18, belly: 22, shoulder: 50, hip: 44, neck: 13,
      headW: 22, headH: 23, jaw: 18, nose: 9, brow: 3.2, eye: 2.4,
      skin: "#8d7a52", skinShade: "#6a5a38", hair: "#2a2214", hairStyle: "tufts",
      face: "stubble", mouth: "smirk",
      cloth: "#5a6230", cloth2: "#3e4620", pants: "#3a3a22", shoe: "#2a2418",
      sleeve: "hoodie", torso: "hoodie", shoeStyle: "sneaker",
      arm: 15, leg: 16, stance: 18, hideLegs: false,
    },
    vexa: {
      height: 216, hunch: 2, belly: 0, shoulder: 34, hip: 28, neck: 9,
      headW: 16, headH: 21, jaw: 11, nose: 6, brow: 2, eye: 2.4,
      skin: "#e2b89a", skinShade: "#c49274", hair: "#1a2430", hairStyle: "undercut",
      face: "sharp", mouth: "flat",
      cloth: "#1a6f86", cloth2: "#0e3c4c", pants: "#123844", shoe: "#0c1820",
      sleeve: "suit", torso: "racer", shoeStyle: "boot",
      arm: 10, leg: 11, stance: 12, hideLegs: false,
    },
    mira: {
      height: 210, hunch: 0, belly: 0, shoulder: 34, hip: 30, neck: 8,
      headW: 16, headH: 21, jaw: 11, nose: 5, brow: 1.5, eye: 2.2,
      skin: "#f0e4f4", skinShade: "#d2c0dc", hair: "#efe6ff", hairStyle: "long",
      face: "mask", mouth: "none",
      cloth: "#6a4a9c", cloth2: "#3d2a62", pants: "#3d2a62", shoe: "#2a1c44",
      sleeve: "robe", torso: "robe", shoeStyle: "slipper",
      arm: 11, leg: 10, stance: 11, hideLegs: true,
    },
    ruckus: {
      height: 208, hunch: 4, belly: 10, shoulder: 68, hip: 48, neck: 17,
      headW: 21, headH: 22, jaw: 19, nose: 8, brow: 3.6, eye: 2.4,
      skin: "#c9845a", skinShade: "#a06640", hair: "#3a2414", hairStyle: "buzz",
      face: "beard", mouth: "grim",
      cloth: "#d4651c", cloth2: "#8a3c0c", pants: "#5a3014", shoe: "#2a1c12",
      sleeve: "bare", torso: "tank", shoeStyle: "boot",
      arm: 20, leg: 18, stance: 22, hideLegs: false,
    },
    nyx: {
      height: 218, hunch: 0, belly: 0, shoulder: 32, hip: 30, neck: 8,
      headW: 16, headH: 21, jaw: 11, nose: 6, brow: 2, eye: 2.5,
      skin: "#d2a070", skinShade: "#b07e52", hair: "#2a1020", hairStyle: "pony",
      face: "liner", mouth: "lip",
      cloth: "#b8326c", cloth2: "#6a183c", pants: "#241018", shoe: "#1a0c12",
      sleeve: "jacket", torso: "crop", shoeStyle: "heel",
      arm: 9, leg: 11, stance: 12, hideLegs: false,
    },
    hexa: {
      height: 204, hunch: 3, belly: 0, shoulder: 36, hip: 32, neck: 9,
      headW: 16, headH: 21, jaw: 12, nose: 6, brow: 2.2, eye: 2.4,
      skin: "#e6d6f2", skinShade: "#c4b0d4", hair: "#f0e8ff", hairStyle: "wild",
      face: "sharp", mouth: "lip",
      cloth: "#5b3aa8", cloth2: "#2c1c58", pants: "#241848", shoe: "#1a1030",
      sleeve: "coat", torso: "coat", shoeStyle: "boot",
      arm: 11, leg: 11, stance: 13, hideLegs: false,
    },
    brick: {
      height: 200, hunch: 0, belly: 2, shoulder: 62, hip: 54, neck: 12,
      headW: 18, headH: 18, jaw: 16, nose: 5, brow: 2, eye: 2,
      skin: "#c8c2b8", skinShade: "#a8a298", hair: "#3a3e44", hairStyle: "short",
      face: "flat", mouth: "flat",
      cloth: "#6d7380", cloth2: "#3a3f48", pants: "#3a3f48", shoe: "#22262c",
      sleeve: "suit", torso: "box", shoeStyle: "dress",
      arm: 15, leg: 15, stance: 18, hideLegs: false,
    },
    lumen: {
      height: 232, hunch: 0, belly: 0, shoulder: 28, hip: 24, neck: 8,
      headW: 14, headH: 22, jaw: 10, nose: 7, brow: 1.6, eye: 2.2,
      skin: "#f0d8b0", skinShade: "#d4b488", hair: "#3a3010", hairStyle: "slick",
      face: "lens", mouth: "flat",
      cloth: "#c9a227", cloth2: "#6a5410", pants: "#3a3010", shoe: "#241c0c",
      sleeve: "coat", torso: "longcoat", shoeStyle: "dress",
      arm: 8, leg: 9, stance: 10, hideLegs: false,
    },
    silt: {
      height: 172, hunch: 14, belly: 12, shoulder: 44, hip: 42, neck: 11,
      headW: 19, headH: 20, jaw: 16, nose: 6, brow: 2, eye: 2.6,
      skin: "#b7d4cc", skinShade: "#8fb0a8", hair: "#1c3330", hairStyle: "bowl",
      face: "sleepy", mouth: "flat",
      cloth: "#2a7a72", cloth2: "#164440", pants: "#1a3c38", shoe: "#122824",
      sleeve: "turtle", torso: "turtle", shoeStyle: "sneaker",
      arm: 13, leg: 14, stance: 16, hideLegs: false,
    },
    juno: {
      height: 202, hunch: 2, belly: 0, shoulder: 38, hip: 32, neck: 9,
      headW: 16, headH: 21, jaw: 12, nose: 6, brow: 2, eye: 2.4,
      skin: "#e0b898", skinShade: "#c49474", hair: "#1c3328", hairStyle: "short",
      face: "calm", mouth: "flat",
      cloth: "#2f9a68", cloth2: "#165338", pants: "#1c3c30", shoe: "#e8e4dc",
      sleeve: "vest", torso: "vest", shoeStyle: "sneaker",
      arm: 11, leg: 12, stance: 13, hideLegs: false,
    },
    cobalt: {
      height: 212, hunch: 1, belly: 0, shoulder: 32, hip: 28, neck: 8,
      headW: 15, headH: 21, jaw: 11, nose: 6, brow: 1.6, eye: 2.6,
      skin: "#d4e4f8", skinShade: "#a8c0dc", hair: "#e8f0ff", hairStyle: "flow",
      face: "hollow", mouth: "flat",
      cloth: "#2f5fb0", cloth2: "#18325c", pants: "#18325c", shoe: "#101828",
      sleeve: "coat", torso: "ghostcoat", shoeStyle: "boot",
      arm: 9, leg: 10, stance: 12, hideLegs: false,
    },
    marrow: {
      height: 206, hunch: 3, belly: 12, shoulder: 58, hip: 46, neck: 16,
      headW: 20, headH: 22, jaw: 18, nose: 8, brow: 3.2, eye: 2.3,
      skin: "#c9a888", skinShade: "#a48464", hair: "#1c1814", hairStyle: "short",
      face: "fullbeard", mouth: "open",
      cloth: "#6a4030", cloth2: "#3a2820", pants: "#2e2a26", shoe: "#1c1814",
      sleeve: "flannel", torso: "flannel", shoeStyle: "boot",
      arm: 17, leg: 16, stance: 18, hideLegs: false,
    },
    pippa: {
      height: 194, hunch: 2, belly: 0, shoulder: 32, hip: 28, neck: 8,
      headW: 16, headH: 20, jaw: 11, nose: 5, brow: 2, eye: 2.4,
      skin: "#f0c8b8", skinShade: "#d4a494", hair: "#3a1814", hairStyle: "bob",
      face: "sharp", mouth: "flat",
      cloth: "#c45a4a", cloth2: "#6a2820", pants: "#2a1814", shoe: "#f0ece4",
      sleeve: "crop", torso: "crop", shoeStyle: "sneaker",
      arm: 9, leg: 11, stance: 12, hideLegs: false,
    },
    otto: {
      height: 200, hunch: 4, belly: 6, shoulder: 44, hip: 38, neck: 10,
      headW: 17, headH: 18, jaw: 13, nose: 6, brow: 2, eye: 2.2,
      skin: "#d8c8b0", skinShade: "#b8a890", hair: "#1a2834", hairStyle: "hidden",
      face: "tired", mouth: "flat",
      cloth: "#4a7aa8", cloth2: "#243848", pants: "#243848", shoe: "#1a2430",
      sleeve: "jumpsuit", torso: "jumpsuit", shoeStyle: "boot",
      arm: 13, leg: 13, stance: 14, hideLegs: false,
    },
    kite: {
      height: 198, hunch: 10, belly: 2, shoulder: 34, hip: 32, neck: 9,
      headW: 16, headH: 21, jaw: 12, nose: 6, brow: 1.8, eye: 2.2,
      skin: "#e8d8c0", skinShade: "#c8b498", hair: "#2a2820", hairStyle: "part",
      face: "glasses", mouth: "thin",
      cloth: "#8a8068", cloth2: "#5a5444", pants: "#3e3a30", shoe: "#2a2418",
      sleeve: "cardigan", torso: "cardigan", shoeStyle: "loafer",
      arm: 10, leg: 11, stance: 12, hideLegs: false,
    },
    nox: {
      height: 190, hunch: 10, belly: 0, shoulder: 36, hip: 28, neck: 9,
      headW: 16, headH: 20, jaw: 12, nose: 6, brow: 2, eye: 2.5,
      skin: "#e4d090", skinShade: "#c4b070", hair: "#24300c", hairStyle: "spikes",
      face: "grin", mouth: "grin",
      cloth: "#7aa022", cloth2: "#3a4c10", pants: "#2a3410", shoe: "#1c240c",
      sleeve: "hoodie", torso: "hoodie", shoeStyle: "hightop",
      arm: 12, leg: 12, stance: 14, hideLegs: false,
    },
    vera: {
      height: 202, hunch: 2, belly: 0, shoulder: 38, hip: 32, neck: 8,
      headW: 24, headH: 22, jaw: 18, nose: 0, brow: 0, eye: 0,
      skin: "#d0c8c0", skinShade: "#b0a8a0", hair: "#143024", hairStyle: "hidden",
      face: "crt", mouth: "none",
      cloth: "#2a8a52", cloth2: "#144028", pants: "#243044", shoe: "#1a1c22",
      sleeve: "wind", torso: "wind", shoeStyle: "sneaker",
      arm: 11, leg: 12, stance: 13, hideLegs: false,
    },
    dredge: {
      height: 200, hunch: 4, belly: 4, shoulder: 40, hip: 34, neck: 10,
      headW: 16, headH: 21, jaw: 13, nose: 6, brow: 2, eye: 2.3,
      skin: "#e0b090", skinShade: "#c09070", hair: "#2a1810", hairStyle: "messy",
      face: "stubble", mouth: "smirk",
      cloth: "#a85a32", cloth2: "#4a2814", pants: "#3a2418", shoe: "#241810",
      sleeve: "vest", torso: "vest", shoeStyle: "boot",
      arm: 12, leg: 12, stance: 14, hideLegs: false,
    },
    solstice: {
      height: 216, hunch: 0, belly: 0, shoulder: 42, hip: 34, neck: 10,
      headW: 16, headH: 21, jaw: 12, nose: 6, brow: 2.6, eye: 2.2,
      skin: "#d8cce8", skinShade: "#b8aac8", hair: "#141830", hairStyle: "neat",
      face: "stern", mouth: "flat",
      cloth: "#3d4ea8", cloth2: "#1c2458", pants: "#1c2458", shoe: "#12162c",
      sleeve: "robe", torso: "judge", shoeStyle: "dress",
      arm: 12, leg: 11, stance: 12, hideLegs: true,
    },
    wisp: {
      height: 196, hunch: 1, belly: 0, shoulder: 32, hip: 30, neck: 8,
      headW: 16, headH: 20, jaw: 11, nose: 5, brow: 1.8, eye: 2.5,
      skin: "#f0c0b8", skinShade: "#d49c94", hair: "#3a102c", hairStyle: "puff",
      face: "bright", mouth: "smile",
      cloth: "#c43aa0", cloth2: "#6a1854", pants: "#3a1830", shoe: "#f4e8f0",
      sleeve: "bomber", torso: "bomber", shoeStyle: "sneaker",
      arm: 9, leg: 11, stance: 12, hideLegs: false,
    },
  };

  function lookOf(char) {
    return LOOKS[char.id] || LOOKS.vexa;
  }

  function drawArena(ctx, t) {
    const Art = global.StreamerFightArt;
    if (Art && Art.ready() && Art.drawArena(ctx, t, CHAT)) return;

    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, "#100c16");
    sky.addColorStop(0.4, "#1a1424");
    sky.addColorStop(1, "#0b0910");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = "#161018";
    ctx.fillRect(0, 0, 1280, 92);
    ctx.fillStyle = "#24181c";
    ctx.fillRect(0, 88, 1280, 8);

    for (let i = 0; i < 8; i++) {
      const x = 70 + i * 150;
      ctx.fillStyle = "#2c2428";
      ctx.fillRect(x + 30, 8, 16, 22);
      ctx.fillStyle = "#3c3236";
      ctx.beginPath();
      ctx.moveTo(x + 18, 28);
      ctx.lineTo(x + 58, 28);
      ctx.lineTo(x + 66, 40);
      ctx.lineTo(x + 10, 40);
      ctx.closePath();
      ctx.fill();
      const beam = ctx.createLinearGradient(x + 38, 40, x + 38, 280);
      beam.addColorStop(0, `rgba(255, 214, 150, ${0.18 + Math.sin(t * 0.04 + i) * 0.04})`);
      beam.addColorStop(1, "rgba(255, 214, 150, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x + 16, 40);
      ctx.lineTo(x + 60, 40);
      ctx.lineTo(x + 118, 280);
      ctx.lineTo(x - 42, 280);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "#12101a";
    roundRect(ctx, 48, 104, 1184, 150, 8);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const x = 68 + i * 194;
      ctx.fillStyle = "#0a0810";
      roundRect(ctx, x, 116, 176, 104, 5);
      ctx.fill();
      const feed = ctx.createLinearGradient(x, 124, x, 208);
      feed.addColorStop(0, `hsl(${16 + ((t * 0.12 + i * 18) % 36)} 26% 26%)`);
      feed.addColorStop(1, "#161018");
      ctx.fillStyle = feed;
      ctx.fillRect(x + 8, 124, 160, 80);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for (let s = 0; s < 7; s++) ctx.fillRect(x + 8, 128 + s * 10, 160, 1);
      ctx.fillStyle = "rgba(255, 80, 90, 0.75)";
      ctx.beginPath();
      ctx.arc(x + 18, 136, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c8b8a8";
      ctx.font = "10px Trebuchet MS, sans-serif";
      ctx.fillText("CAM " + (i + 1), x + 26, 140);
    }

    ctx.fillStyle = "#221c28";
    ctx.fillRect(0, 268, 1280, 176);
    for (let row = 0; row < 3; row++) {
      const y = 286 + row * 48;
      ctx.fillStyle = row === 2 ? "#2e2634" : "#241e2a";
      ctx.fillRect(0, y + 30, 1280, 16);
      for (let i = 0; i < 26; i++) {
        const x = 22 + i * 48 + (row % 2) * 12;
        const bob = Math.sin(t * 0.045 + i * 0.6 + row) * 1.6;
        const tone = 14 + ((i * 13 + row * 7) % 18);
        ctx.fillStyle = `hsl(${18 + (i % 16)} 16% ${tone}%)`;
        ctx.beginPath();
        ctx.ellipse(x, y + 8 + bob, 8 + (i % 3), 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `hsl(${14 + (i % 12)} 14% ${tone - 3}%)`;
        ctx.beginPath();
        ctx.ellipse(x, y + 24 + bob, 12 + (i % 2), 11, 0, 0, Math.PI * 2);
        ctx.fill();
        if ((i + row) % 7 === 0) {
          ctx.strokeStyle = `hsl(${18 + (i % 16)} 16% ${tone + 6}%)`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x + 8, y + 22 + bob);
          ctx.lineTo(x + 14, y + 6 + bob);
          ctx.stroke();
        }
      }
    }

    ctx.fillStyle = "#3a2c28";
    ctx.fillRect(0, 444, 1280, 16);
    ctx.fillStyle = "#6a5244";
    ctx.fillRect(0, 444, 1280, 4);

    const floor = ctx.createLinearGradient(0, 460, 0, 720);
    floor.addColorStop(0, "#6e5648");
    floor.addColorStop(0.14, "#524034");
    floor.addColorStop(0.55, "#3a2c26");
    floor.addColorStop(1, "#181210");
    ctx.fillStyle = floor;
    ctx.fillRect(0, 460, 1280, 260);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 460, 1280, 260);
    ctx.clip();
    for (let i = 0; i < 16; i++) {
      const y = 468 + i * 15;
      ctx.strokeStyle = `rgba(255, 220, 180, ${0.045 + i * 0.004})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
    }
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = "rgba(20, 12, 8, 0.26)";
      ctx.beginPath();
      ctx.moveTo(30 + i * 72, 460);
      ctx.lineTo(-20 + i * 78, 720);
      ctx.stroke();
    }
    const gloss = ctx.createLinearGradient(0, 520, 0, 620);
    gloss.addColorStop(0, "rgba(255, 220, 170, 0.08)");
    gloss.addColorStop(1, "rgba(255, 220, 170, 0)");
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 520, 1280, 100);
    ctx.restore();

    ctx.fillStyle = "rgba(255, 210, 140, 0.18)";
    ctx.fillRect(0, 460, 1280, 5);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 552, 1280, 16);

    ctx.fillStyle = "#2a2018";
    ctx.fillRect(0, 688, 1280, 32);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("CHAT", 16, 708);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillText(CHAT[Math.floor(t / 50) % CHAT.length], 64, 708);

    ctx.fillStyle = "#ff3355";
    ctx.beginPath();
    ctx.arc(18, 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("LIVE  ·  THE NEST ARENA", 30, 20);
    ctx.fillStyle = "#c8b8a8";
    ctx.fillText("viewers 18,204", 1160, 20);
  }

  function drawHud(ctx, p1, p2, timer, roundLabel) {
    ctx.fillStyle = "rgba(10, 8, 14, 0.72)";
    ctx.fillRect(0, 24, 1280, 78);
    drawHealth(ctx, 40, 32, 500, p1, false);
    drawHealth(ctx, 740, 32, 500, p2, true);
    ctx.fillStyle = "#120e16";
    roundRect(ctx, 590, 28, 100, 46, 8);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 26px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(Math.max(0, Math.ceil(timer))).padStart(2, "0"), 640, 60);
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#c8b8a8";
    ctx.fillText(roundLabel, 640, 88);
    ctx.textAlign = "left";
  }

  function drawHealth(ctx, x, y, w, fighter, flip) {
    ctx.fillStyle = "#1a1420";
    roundRect(ctx, x, y, w, 24, 5);
    ctx.fill();
    const pct = fighter.health / fighter.maxHealth;
    const fillW = Math.max(0, (w - 6) * pct);
    ctx.fillStyle = pct > 0.3 ? fighter.char.color : "#ff3355";
    if (fillW > 1) {
      if (flip) roundRect(ctx, x + w - 3 - fillW, y + 3, fillW, 18, 4);
      else roundRect(ctx, x + 3, y + 3, fillW, 18, 4);
      ctx.fill();
    }
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 14px Trebuchet MS, sans-serif";
    ctx.textAlign = flip ? "right" : "left";
    ctx.fillText(`${fighter.char.name}  ·  ${fighter.char.title}`, flip ? x + w : x, y + 42);
    ctx.fillStyle = fighter.cooldown > 0 ? "#9b93b8" : fighter.char.color;
    ctx.font = "11px Trebuchet MS, sans-serif";
    ctx.fillText(
      fighter.cooldown > 0
        ? `${fighter.char.ability} ${Math.ceil(fighter.cooldown / 60)}s`
        : `${fighter.char.ability} ready`,
      flip ? x + w : x,
      y + 58
    );
    ctx.textAlign = "left";
  }

  function drawCombo(ctx, p1, p2, flash) {
    const show = (f, x, align) => {
      if (!f || (f.combo || 0) < 2) return;
      ctx.fillStyle = flash > 0 ? "#ffd36a" : "#f4f0ff";
      ctx.font = "700 28px Trebuchet MS, sans-serif";
      ctx.textAlign = align;
      ctx.fillText(`${f.combo} HIT`, x, 128);
      ctx.font = "13px Trebuchet MS, sans-serif";
      ctx.fillStyle = f.char.color;
      ctx.fillText(f.char.comboName || "COMBO", x, 148);
      ctx.textAlign = "left";
    };
    show(p1, 48, "left");
    show(p2, 1232, "right");
  }

  function drawCinematic(ctx, cine, t) {
    if (!cine) return;
    const v = cine.victim;
    const a = cine.attacker;
    const torn = !!v.dismembered;
    ctx.save();
    ctx.globalAlpha = torn ? 0.28 : 0.55;
    ctx.strokeStyle = cine.kind === "fatality" ? "#ff3355" : a.char.color;
    ctx.lineWidth = torn ? 3 : 5;
    ctx.beginPath();
    ctx.arc(torn ? a.x : v.x, (torn ? a.y : v.y) - 96, torn ? 28 : 48 + (cine.timer % 24) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (cine.kind === "fatality") {
      ctx.fillStyle = `rgba(180, 10, 30, ${torn ? 0.03 : 0.06 + Math.sin(t * 0.2) * 0.03})`;
      ctx.fillRect(0, 0, 1280, 720);
    }
    if (!torn) {
      for (let i = 0; i < 10; i++) {
        const ang = t * 0.08 + i;
        ctx.fillStyle = i % 2 ? a.char.color : "#ffd36a";
        ctx.beginPath();
        ctx.arc(v.x + Math.cos(ang) * (40 + i * 4), v.y - 90 + Math.sin(ang * 1.3) * 28, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function pose(f, t) {
    const walk = f.state === "walk" ? Math.sin(f.pose || t * 0.28) : 0;
    const idle = Math.sin(t * 0.08) * 1.5;
    const look = lookOf(f.char);
    let lean = look.hunch * 0.014;
    let armF = -0.38;
    let armB = 0.32;
    let elbowF = 0.62;
    let elbowB = 0.48;
    let legF = -0.14;
    let legB = 0.16;
    let kneeF = 0.2;
    let kneeB = 0.14;
    let crouch = 0;
    let head = 0;
    let hipDrop = 0;
    if (f.state === "walk") {
      armF = -0.62 * walk;
      armB = 0.62 * walk;
      elbowF = 0.5;
      elbowB = 0.5;
      legF = -0.58 * walk;
      legB = 0.58 * walk;
      kneeF = 0.28 + Math.max(0, walk) * 0.5;
      kneeB = 0.28 + Math.max(0, -walk) * 0.5;
    } else if (f.state === "jump") {
      armF = -1.15;
      armB = 0.75;
      elbowF = 0.28;
      legF = -0.72;
      legB = 0.48;
      kneeF = 0.85;
      kneeB = 0.52;
    } else if (f.state === "crouch" || f.crouching) {
      crouch = 28;
      hipDrop = 24;
      armF = -0.75;
      elbowF = 0.95;
      legF = -0.9;
      legB = 0.72;
      kneeF = 1.2;
      kneeB = 1.1;
    } else if (f.state === "block" || f.state === "blockstun") {
      armF = -1.28;
      armB = -1.02;
      elbowF = 1.2;
      elbowB = 1.1;
      lean = -0.08;
    } else if (f.state === "hitstun") {
      lean = -0.3;
      head = -0.32;
      armF = 0.75;
      armB = 0.9;
      elbowF = 0.35;
    } else if (f.state === "attack" || f.state === "special" || f.state === "grab" || f.state === "throwing") {
      const move = f.attack;
      if (f.state === "grab" || f.state === "throwing") {
        armF = -1.4;
        armB = -1.1;
        elbowF = 0.4;
        lean = 0.16;
      } else if (move && f.timer < move.startup) {
        armF = 0.95;
        elbowF = 1.25;
        lean = -0.14;
      } else if (move && f.timer < move.startup + move.active) {
        armF = -1.62;
        elbowF = 0.08;
        lean = 0.2;
        legF = -0.3;
      } else {
        armF = -0.58;
        elbowF = 0.52;
      }
    } else if (f.state === "thrown") {
      lean = Math.max(-0.16, Math.min(0.16, f.throwTilt || 0));
      armF = 0.55;
      armB = 0.7;
    } else if (f.state === "dizzy") {
      lean = Math.sin((f.pose || 0) * 0.2) * 0.1;
      head = 0.2;
    } else if (f.state === "cinematic") {
      armF = f.cinematicRole === "victim" ? 0.4 : -1.35;
      lean = f.cinematicRole === "victim" ? -0.08 : 0.12;
    } else if (f.state === "ko") {
      lean = 1.15;
    }
    return { walk, idle, lean, armF, armB, elbowF, elbowB, legF, legB, kneeF, kneeB, crouch, head, hipDrop };
  }

  function drawDetachedLimb(ctx, f, t) {
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.drawDetachedLimb) Rig.drawDetachedLimb(ctx, f, t);
  }

  function drawFighter(ctx, f, t) {
    const look = lookOf(f.char);
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.drawFighter(ctx, f, t)) {
      ctx.save();
      ctx.translate(f.x, f.y - (f.state === "thrown" ? f.lift || 0 : 0));
      ctx.scale(f.facing, 1);
      drawAttackFx(ctx, f);
      ctx.restore();
      return;
    }
    const Art = global.StreamerFightArt;
    if (Art && Art.ready() && Art.drawFighter(ctx, f, t, look, drawAttackFx)) return;
    const p = pose(f, t);
    const scale = (f.char.build === "heavy" ? 1.12 : f.char.build === "slim" ? 1.02 : 1.06) * (look.height / 200) * 1.18;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing * scale, scale);
    if (f.char.id === "cobalt") ctx.globalAlpha = 0.84;
    if (f.invuln > 0) ctx.globalAlpha = 0.45;
    if (f.hitFlash > 0 && Math.floor(f.hitFlash / 2) % 2 === 0) ctx.globalAlpha = 0.55;
    if (f.state === "ko") {
      ctx.rotate(1.2);
      ctx.translate(10, 18);
    } else {
      ctx.rotate(p.lean);
      ctx.translate(0, p.idle * 0.3 + p.crouch - (f.state === "thrown" ? f.lift || 0 : 0));
    }

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 5 - p.crouch * 0.15, look.shoulder * 0.78, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.char.id === "cobalt") drawGhostTrail(ctx, look, t);
    drawBackProps(ctx, f, look, t, p);
    if (!look.hideLegs) drawLegs(ctx, look, p);
    else drawRobeHem(ctx, look, p);
    drawTorso(ctx, f, look, p);
    drawArm(ctx, look, p, false);
    drawHead(ctx, f, look, p, t);
    drawArm(ctx, look, p, true);
    drawFrontProps(ctx, f, look, t, p);
    drawAttackFx(ctx, f);

    if (f.state === "block" || f.state === "blockstun") {
      ctx.strokeStyle = "rgba(190, 230, 255, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(30, -124, 32, -1.2, 1.2);
      ctx.stroke();
    }
    if (f.armor > 0) {
      ctx.strokeStyle = "rgba(255, 180, 80, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -116, 66, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function hipY(look, p) {
    return -look.height * 0.46 + p.hipDrop;
  }

  function shoulderY(look, p) {
    return -look.height * 0.74 + look.hunch * 0.4 + p.hipDrop * 0.4;
  }

  function drawLegs(ctx, look, p) {
    const hip = hipY(look, p);
    drawLeg(ctx, look, -look.stance * 0.38, hip, p.legB, p.kneeB, false);
    drawLeg(ctx, look, look.stance * 0.38, hip, p.legF, p.kneeF, true);
  }

  function drawLeg(ctx, look, x, hip, angle, knee, front) {
    const thigh = look.height * 0.25;
    const shin = look.height * 0.23;
    const pants = front ? look.pants : shade(look.pants, -12);
    const end = bone(ctx, x, hip, thigh, angle, look.leg, pants);
    ctx.fillStyle = shade(pants, -8);
    ctx.beginPath();
    ctx.arc(end.x, end.y, look.leg * 0.42, 0, Math.PI * 2);
    ctx.fill();
    const shinEnd = bone(ctx, end.x, end.y, shin, angle + knee, look.leg * 0.84, shade(pants, -6));
    drawShoe(ctx, look, shinEnd.x, shinEnd.y, angle + knee);
  }

  function drawRobeHem(ctx, look, p) {
    const hip = hipY(look, p);
    ctx.fillStyle = look.cloth2;
    ctx.beginPath();
    ctx.moveTo(-look.hip / 2 - 4, hip - 8);
    ctx.lineTo(-look.hip / 2 - 16, 2);
    ctx.lineTo(look.hip / 2 + 18, 2);
    ctx.lineTo(look.hip / 2 + 6, hip - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = look.shoe;
    ctx.beginPath();
    ctx.ellipse(-8, 2, 8, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(12, 2, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawShoe(ctx, look, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * 0.22);
    ctx.fillStyle = look.shoe;
    if (look.shoeStyle === "boot") {
      roundRect(ctx, -8, -12, 24, 18, 3);
      ctx.fill();
      ctx.fillStyle = shade(look.shoe, 20);
      ctx.fillRect(-7, 2, 22, 4);
    } else if (look.shoeStyle === "heel") {
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(17, -2);
      ctx.lineTo(15, 6);
      ctx.lineTo(-4, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(11, 4, 3, 9);
    } else if (look.shoeStyle === "hightop") {
      roundRect(ctx, -8, -18, 26, 24, 4);
      ctx.fill();
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(-6, 2, 22, 4);
    } else if (look.shoeStyle === "loafer" || look.shoeStyle === "dress") {
      roundRect(ctx, -7, -5, 24, 12, 3);
      ctx.fill();
    } else {
      roundRect(ctx, -8, -7, 24, 13, 4);
      ctx.fill();
      ctx.fillStyle = "#efe8dc";
      ctx.fillRect(-6, 3, 20, 3);
    }
    ctx.restore();
  }

  function drawTorso(ctx, f, look, p) {
    const hip = hipY(look, p);
    const sh = shoulderY(look, p);
    const top = sh - 4;
    const bot = hip + 10;
    const sw = look.shoulder;
    const hw = look.hip;

    if (look.torso === "box") {
      ctx.fillStyle = shade(look.cloth, -18);
      roundRect(ctx, -sw / 2 - 2, top, sw + 4, bot - top + 6, 4);
      ctx.fill();
      ctx.fillStyle = look.cloth;
      roundRect(ctx, -sw / 2 + 3, top + 4, sw - 6, bot - top - 2, 3);
      ctx.fill();
      ctx.strokeStyle = "#d0d5de";
      ctx.lineWidth = 2;
      ctx.strokeRect(-sw / 2 + 10, top + 16, sw - 20, 26);
      ctx.fillStyle = "#e8edf4";
      ctx.font = "700 9px Trebuchet MS, sans-serif";
      ctx.fillText("ALERT", -16, top + 33);
    } else {
      ctx.beginPath();
      ctx.moveTo(-sw / 2, top + 10);
      ctx.quadraticCurveTo(-sw / 2 - 6, (top + bot) / 2, -hw / 2 - 2, bot);
      ctx.lineTo(hw / 2 + look.belly, bot);
      ctx.quadraticCurveTo(sw / 2 + 8 + look.belly * 0.35, (top + bot) / 2, sw / 2, top + 10);
      ctx.quadraticCurveTo(0, top - 6, -sw / 2, top + 10);
      ctx.closePath();
      const g = ctx.createLinearGradient(-sw / 2, top, sw / 2, bot);
      g.addColorStop(0, shade(look.cloth, -18));
      g.addColorStop(0.48, look.cloth);
      g.addColorStop(1, shade(look.cloth, 16));
      ctx.fillStyle = g;
      ctx.fill();
    }

    if (look.torso === "hoodie") {
      ctx.fillStyle = look.cloth2;
      ctx.beginPath();
      ctx.ellipse(-2, top + 8, 18, 12, 0, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.strokeStyle = shade(look.cloth, -26);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, top + 18);
      ctx.lineTo(0, bot - 8);
      ctx.stroke();
      ctx.fillStyle = look.cloth2;
      roundRect(ctx, -12, bot - 22, 24, 12, 3);
      ctx.fill();
      if (f.char.id === "grubb") {
        ctx.fillStyle = "rgba(40, 30, 16, 0.4)";
        ctx.beginPath();
        ctx.arc(-10, top + 38, 6, 0, Math.PI * 2);
        ctx.arc(12, top + 50, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (look.torso === "tank") {
      ctx.fillStyle = look.skin;
      ctx.beginPath();
      ctx.ellipse(-sw / 2 + 8, top + 12, 10, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(sw / 2 - 8, top + 12, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shade(look.cloth, -22);
      ctx.fillRect(-12, top + 24, 24, 3);
    } else if (look.torso === "racer") {
      ctx.strokeStyle = "#4de0ff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-9, top + 12);
      ctx.lineTo(-5, bot - 8);
      ctx.moveTo(9, top + 12);
      ctx.lineTo(5, bot - 8);
      ctx.stroke();
    } else if (look.torso === "robe" || look.torso === "judge") {
      ctx.fillStyle = shade(look.cloth, 18);
      ctx.fillRect(-3, top + 10, 6, bot - top - 8);
      ctx.fillStyle = look.cloth2;
      ctx.beginPath();
      ctx.moveTo(-sw / 2 + 2, top + 8);
      ctx.lineTo(-8, top + 28);
      ctx.lineTo(0, top + 16);
      ctx.lineTo(8, top + 28);
      ctx.lineTo(sw / 2 - 2, top + 8);
      ctx.fill();
    } else if (look.torso === "vest") {
      ctx.fillStyle = look.skin;
      ctx.fillRect(-9, top + 8, 18, 16);
      if (f.char.id === "juno") {
        ctx.fillStyle = "#f4f0e8";
        ctx.fillRect(-3, top + 30, 6, 18);
        ctx.fillRect(-9, top + 36, 18, 6);
      }
    } else if (look.torso === "flannel") {
      ctx.fillStyle = "#d8c8b0";
      ctx.beginPath();
      ctx.moveTo(-9, top + 8);
      ctx.lineTo(0, top + 30);
      ctx.lineTo(9, top + 8);
      ctx.fill();
      ctx.strokeStyle = shade(look.cloth, -22);
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-sw / 2 + 6, top + 20 + i * 9);
        ctx.lineTo(sw / 2 - 6, top + 20 + i * 9);
        ctx.stroke();
      }
    } else if (look.torso === "cardigan") {
      ctx.fillStyle = "#efe6d0";
      ctx.fillRect(-7, top + 10, 14, bot - top - 16);
      ctx.fillStyle = look.cloth2;
      ctx.beginPath();
      ctx.arc(0, top + 24, 2.2, 0, Math.PI * 2);
      ctx.arc(0, top + 36, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (look.torso === "crop") {
      ctx.fillStyle = look.skin;
      ctx.fillRect(-hw / 2 + 3, bot - 18, hw - 4, 14);
    } else if (look.torso === "longcoat" || look.torso === "coat" || look.torso === "ghostcoat") {
      ctx.fillStyle = shade(look.cloth, -14);
      ctx.beginPath();
      ctx.moveTo(-hw / 2 - 2, bot - 10);
      ctx.lineTo(-hw / 2 - 12, hip + 58);
      ctx.lineTo(hw / 2 + 14, hip + 58);
      ctx.lineTo(hw / 2 + 2, bot - 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = shade(look.cloth, 20);
      ctx.beginPath();
      ctx.moveTo(0, top + 12);
      ctx.lineTo(0, hip + 50);
      ctx.stroke();
    } else if (look.torso === "bomber") {
      ctx.fillStyle = shade(look.cloth, 24);
      ctx.fillRect(-sw / 2 + 4, bot - 12, sw - 8, 7);
      ctx.fillStyle = "#f0d0e8";
      ctx.fillRect(-4, top + 14, 8, bot - top - 28);
    } else if (look.torso === "wind") {
      ctx.strokeStyle = "#7dff9a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-sw / 2 + 4, top + 18);
      ctx.lineTo(sw / 2 - 4, top + 18);
      ctx.stroke();
    } else if (look.torso === "turtle") {
      ctx.fillStyle = look.cloth2;
      ctx.fillRect(-10, top - 2, 20, 12);
    } else if (look.torso === "jumpsuit") {
      ctx.strokeStyle = shade(look.cloth, -20);
      ctx.beginPath();
      ctx.moveTo(0, top + 10);
      ctx.lineTo(0, bot - 4);
      ctx.stroke();
    }

    ctx.fillStyle = look.skinShade;
    ctx.fillRect(-look.neck / 2, top - 10, look.neck, 14);
  }

  function drawArm(ctx, look, p, front) {
    const sh = shoulderY(look, p);
    const x = front ? look.shoulder / 2 - 1 : -look.shoulder / 2 + 1;
    const angle = front ? p.armF : p.armB;
    const elbow = front ? p.elbowF : p.elbowB;
    const upper = look.height * 0.17;
    const lower = look.height * 0.16;
    const sleeve = look.sleeve === "bare" || look.sleeve === "vest" ? look.skin : look.cloth;
    const end = bone(ctx, x, sh + 8, upper, angle, look.arm, front ? sleeve : shade(sleeve, -14));
    ctx.fillStyle = shade(sleeve, -10);
    ctx.beginPath();
    ctx.arc(end.x, end.y, look.arm * 0.42, 0, Math.PI * 2);
    ctx.fill();
    const forearmColor =
      look.sleeve === "bare" || look.sleeve === "crop" || look.sleeve === "vest" || look.sleeve === "tank"
        ? look.skin
        : shade(sleeve, -4);
    const handAt = bone(ctx, end.x, end.y, lower, angle - elbow, look.arm * 0.8, forearmColor);
    ctx.fillStyle = look.skin;
    ctx.beginPath();
    ctx.ellipse(handAt.x, handAt.y, 6.2, 5, angle - elbow, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = look.skinShade;
    ctx.beginPath();
    ctx.ellipse(handAt.x + 3, handAt.y + 1, 2.2, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHead(ctx, f, look, p, t) {
    const sh = shoulderY(look, p);
    const hx = look.hunch * 0.42;
    const hy = sh - look.headH - 10 + p.head * 10;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(p.head);

    if (look.face === "crt") {
      drawCrtHead(ctx, t);
      ctx.restore();
      return;
    }
    if (f.char.id === "otto") {
      drawOttoHelmet(ctx, look, t);
      ctx.restore();
      return;
    }

    drawHairBack(ctx, look, t);

    ctx.fillStyle = look.skinShade;
    ctx.beginPath();
    ctx.ellipse(-1, 2, look.headW, look.headH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = look.skin;
    ctx.beginPath();
    ctx.ellipse(1.5, 0, look.headW * 0.9, look.headH * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = shade(look.skin, -8);
    ctx.beginPath();
    ctx.moveTo(look.headW * 0.1, look.headH * 0.2);
    ctx.quadraticCurveTo(look.jaw + 2, look.headH * 0.62, look.headW * 0.15, look.headH * 0.82);
    ctx.quadraticCurveTo(-2, look.headH, -look.headW * 0.25, look.headH * 0.5);
    ctx.fill();

    ctx.fillStyle = look.skinShade;
    ctx.beginPath();
    ctx.ellipse(-look.headW * 0.78, 2, 4.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawHairFront(ctx, look, t);

    if (look.face === "mask") {
      ctx.fillStyle = "#f7f1ff";
      ctx.beginPath();
      ctx.ellipse(3, 2, look.headW * 0.72, look.headH * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d8c8ee";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#2a1848";
      roundRect(ctx, -2, -3, 16, 4, 1);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.fillStyle = "#1a1210";
    ctx.beginPath();
    ctx.ellipse(look.headW * 0.3, -2, look.eye + 1.6, look.eye + 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = look.face === "hollow" ? "#9eb6d8" : "#3a2a22";
    ctx.beginPath();
    ctx.arc(look.headW * 0.34, -2, look.eye * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f7f2ea";
    ctx.beginPath();
    ctx.arc(look.headW * 0.4, -2.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = shade(look.hair, 8);
    ctx.lineWidth = look.brow;
    ctx.beginPath();
    ctx.moveTo(look.headW * 0.04, -8);
    ctx.lineTo(look.headW * 0.58, look.face === "stern" ? -5.5 : -9.2);
    ctx.stroke();

    if (look.nose) {
      ctx.fillStyle = look.skinShade;
      ctx.beginPath();
      ctx.moveTo(look.headW * 0.4, -1);
      ctx.quadraticCurveTo(look.headW * 0.4 + look.nose, 4, look.headW * 0.46, 7);
      ctx.lineTo(look.headW * 0.26, 8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = look.face === "liner" ? "#6a1838" : shade(look.skin, -40);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (look.mouth === "grin" || look.mouth === "smile") {
      ctx.arc(look.headW * 0.28, 10, 5.5, 0.1, Math.PI - 0.15);
    } else if (look.mouth === "open") {
      ctx.fillStyle = "#3a2018";
      ctx.ellipse(look.headW * 0.3, 12, 4.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (look.mouth === "lip") {
      ctx.strokeStyle = "#a03058";
      ctx.moveTo(look.headW * 0.12, 11);
      ctx.quadraticCurveTo(look.headW * 0.32, 15, look.headW * 0.5, 10);
      ctx.stroke();
    } else {
      ctx.moveTo(look.headW * 0.14, 11);
      ctx.quadraticCurveTo(look.headW * 0.32, look.mouth === "smirk" ? 14 : 12.5, look.headW * 0.48, 10);
      ctx.stroke();
    }

    if (look.face === "stubble" || look.face === "beard" || look.face === "fullbeard") {
      ctx.fillStyle = look.face === "stubble" ? "rgba(40,30,20,0.38)" : look.hair;
      ctx.beginPath();
      ctx.ellipse(look.headW * 0.1, look.headH * 0.58, look.jaw * 0.78, look.face === "fullbeard" ? 11 : 7, 0.15, 0, Math.PI);
      ctx.fill();
    }
    if (look.face === "glasses") {
      ctx.strokeStyle = "#2a2418";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(look.headW * 0.06, -8, 13, 9);
      ctx.beginPath();
      ctx.moveTo(look.headW * 0.06, -3);
      ctx.lineTo(-4, -2);
      ctx.stroke();
      ctx.fillStyle = "rgba(180, 210, 230, 0.25)";
      ctx.fillRect(look.headW * 0.06, -8, 13, 9);
    }
    if (look.face === "lens") {
      ctx.fillStyle = "#1a1408";
      ctx.beginPath();
      ctx.arc(look.headW * 0.32, -2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffd36a";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = "#ffe9a0";
      ctx.beginPath();
      ctx.arc(look.headW * 0.38, -4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHairBack(ctx, look, t) {
    ctx.fillStyle = look.hair;
    if (look.hairStyle === "long" || look.hairStyle === "flow") {
      ctx.beginPath();
      ctx.moveTo(-look.headW, -4);
      ctx.quadraticCurveTo(-look.headW - 10, 30, -8, 48);
      ctx.quadraticCurveTo(2, 24, 2, 4);
      ctx.fill();
    }
    if (look.hairStyle === "pony") {
      ctx.beginPath();
      ctx.moveTo(-look.headW * 0.15, -look.headH * 0.45);
      ctx.quadraticCurveTo(-18, -look.headH * 0.2, -16, 8);
      ctx.quadraticCurveTo(-14, 34, -8, 42);
      ctx.quadraticCurveTo(-4, 28, -6, 6);
      ctx.quadraticCurveTo(-8, -8, -4, -look.headH * 0.35);
      ctx.fill();
    }
    if (look.hairStyle === "wild") {
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.ellipse(-12 + i * 4, -look.headH * 0.55 - (i % 3) * 5, 7, 14, (i - 4) * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawHairFront(ctx, look, t) {
    ctx.fillStyle = look.hair;
    const style = look.hairStyle;
    if (style === "hidden") return;
    if (style === "tufts") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.52, look.headW + 1, 11, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-12, -look.headH - 6, 6, 12);
      ctx.fillRect(1, -look.headH - 10, 7, 14);
    } else if (style === "undercut") {
      ctx.beginPath();
      ctx.ellipse(1, -look.headH * 0.58, look.headW, 10, -0.15, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4de0ff";
      ctx.fillRect(3, -look.headH - 1, 9, 3);
    } else if (style === "long" || style === "flow") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.42, look.headW + 3, 13, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (style === "buzz" || style === "short" || style === "neat") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.55, look.headW, 9, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (style === "pony") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.52, look.headW + 1, 10, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-look.headW * 0.35, -look.headH * 0.42, 7, 6, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === "wild") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.4, look.headW + 4, 12, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (style === "slick" || style === "part") {
      ctx.beginPath();
      ctx.ellipse(-1, -look.headH * 0.52, look.headW + 1, 10, -0.12, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (style === "bowl") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.32, look.headW + 3, 15, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (style === "bob") {
      ctx.beginPath();
      ctx.ellipse(0, -1, look.headW + 3, look.headH * 0.88, 0, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.fillRect(-look.headW - 2, -2, 7, 18);
      ctx.fillRect(look.headW - 6, -2, 7, 18);
    } else if (style === "spikes") {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(-14 + i * 5, -look.headH * 0.35);
        ctx.lineTo(-12 + i * 5, -look.headH - 10 - (i % 2) * 5);
        ctx.lineTo(-7 + i * 5, -look.headH * 0.3);
        ctx.fill();
      }
    } else if (style === "messy") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.48, look.headW + 2, 12, 0.1, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-9, -look.headH - 7, 6, 12);
      ctx.fillRect(5, -look.headH - 3, 8, 10);
    } else if (style === "puff") {
      ctx.beginPath();
      ctx.ellipse(0, -look.headH * 0.5, look.headW, 10, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-1, -look.headH - 8, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    void t;
  }

  function drawCrtHead(ctx, t) {
    ctx.fillStyle = "#2c3236";
    roundRect(ctx, -26, -26, 52, 44, 5);
    ctx.fill();
    ctx.fillStyle = "#1a1e22";
    ctx.fillRect(-22, 16, 44, 6);
    ctx.fillStyle = "#143024";
    ctx.fillRect(-20, -20, 40, 30);
    ctx.fillStyle = `rgba(125, 255, 154, ${0.6 + Math.sin(t * 0.2) * 0.15})`;
    ctx.fillRect(-17, -17, 34, 24);
    ctx.fillStyle = "#0a1810";
    ctx.fillRect(-10, -10, 5, 5);
    ctx.fillRect(5, -10, 5, 5);
    ctx.fillRect(-8, 2, 16, 3);
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    for (let i = 0; i < 6; i++) ctx.fillRect(-17, -17 + i * 4, 34, 1);
    ctx.fillStyle = "#3a4044";
    ctx.fillRect(-5, 20, 10, 10);
    ctx.strokeStyle = "#7dff9a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(10, -40);
    ctx.stroke();
    ctx.fillStyle = "#7dff9a";
    ctx.beginPath();
    ctx.arc(10, -40, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawOttoHelmet(ctx, look, t) {
    ctx.fillStyle = look.skin;
    ctx.beginPath();
    ctx.ellipse(2, 4, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1210";
    ctx.beginPath();
    ctx.ellipse(8, 2, 3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9ad0ff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 26, t * 0.14, t * 0.14 + 4.4);
    ctx.stroke();
    ctx.strokeStyle = "#243848";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#4a7aa8";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackProps(ctx, f, look, t, p) {
    const sh = shoulderY(look, p);
    if (f.char.id === "silt") {
      ctx.fillStyle = "#1a5650";
      ctx.beginPath();
      ctx.ellipse(-22, sh + 30, 32, 38, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#5ad0c0";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = "#8ad8cc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-48, sh + 42);
      ctx.quadraticCurveTo(-68, sh + 78, -40, sh + 96);
      ctx.stroke();
    }
    if (f.char.id === "lumen") {
      ctx.strokeStyle = "rgba(255, 220, 120, 0.95)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-18, sh + 4, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 240, 180, 0.28)";
      ctx.lineWidth = 10;
      ctx.stroke();
    }
    if (f.char.id === "nyx") {
      ctx.strokeStyle = "#e8c890";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-8, sh + 78);
      ctx.lineTo(22, sh - 42);
      ctx.stroke();
      ctx.strokeStyle = "#ffd36a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(24, sh - 50, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 230, 150, 0.25)";
      ctx.beginPath();
      ctx.arc(24, sh - 50, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    if (f.char.id === "wisp") {
      ctx.fillStyle = "rgba(255, 106, 213, 0.75)";
      ctx.beginPath();
      ctx.moveTo(-6, sh + 8);
      ctx.quadraticCurveTo(-42, sh + 28 + Math.sin(t * 0.12) * 5, -34, sh + 78);
      ctx.lineTo(-14, sh + 26);
      ctx.fill();
    }
    if (f.char.id === "mira") {
      ctx.fillStyle = look.cloth2;
      ctx.beginPath();
      ctx.ellipse(-2, sh - look.headH - 8, 24, 20, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-22, sh - 8);
      ctx.lineTo(-26, sh + 36);
      ctx.lineTo(18, sh + 20);
      ctx.fill();
    }
  }

  function drawFrontProps(ctx, f, look, t, p) {
    const sh = shoulderY(look, p);
    const hy = sh - look.headH - 10;
    if (f.char.id === "grubb") {
      ctx.fillStyle = "#d4b24a";
      ctx.fillRect(-14, hy - 18, 30, 6);
      ctx.fillRect(-12, hy - 30, 6, 12);
      ctx.fillRect(-3, hy - 36, 7, 18);
      ctx.fillRect(8, hy - 30, 6, 12);
      ctx.strokeStyle = "#cfc07a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-8, hy - 6);
      ctx.quadraticCurveTo(-24, hy - 32, -12, hy - 44);
      ctx.moveTo(10, hy - 6);
      ctx.quadraticCurveTo(28, hy - 30, 16, hy - 44);
      ctx.stroke();
      ctx.fillStyle = "#6a5430";
      roundRect(ctx, 18, hipY(look, p) - 6, 16, 18, 3);
      ctx.fill();
    }
    if (f.char.id === "vexa") {
      ctx.fillStyle = "#102028";
      roundRect(ctx, 1, hy - 3, 22, 9, 2);
      ctx.fill();
      ctx.fillStyle = "#4de0ff";
      ctx.fillRect(3, hy - 1, 18, 4);
    }
    if (f.char.id === "ruckus") {
      ctx.fillStyle = "#1a1a1a";
      ctx.beginPath();
      ctx.arc(-16, hy + 4, 8, 0, Math.PI * 2);
      ctx.arc(18, hy + 4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(1, hy - 4, 20, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#444";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, hy + 10);
      ctx.quadraticCurveTo(26, hy + 16, 24, hy + 24);
      ctx.stroke();
    }
    if (f.char.id === "hexa") {
      ctx.strokeStyle = "#b388ff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, hy - 16);
      ctx.lineTo(12, hy - 42);
      ctx.stroke();
      ctx.fillStyle = "#efe6ff";
      ctx.beginPath();
      ctx.arc(12, hy - 44, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (f.char.id === "brick") {
      ctx.fillStyle = "#e8edf4";
      roundRect(ctx, 10, sh + 18, 18, 14, 2);
      ctx.fill();
      ctx.fillStyle = "#3a3f48";
      ctx.fillRect(13, sh + 23, 12, 2);
    }
    if (f.char.id === "juno") {
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(-16, hy - 10, 32, 5);
      ctx.fillStyle = "#c45a4a";
      roundRect(ctx, -32, hipY(look, p) - 4, 16, 18, 2);
      ctx.fill();
      ctx.fillStyle = "#f4f0e8";
      ctx.fillRect(-27, hipY(look, p) + 2, 6, 2);
    }
    if (f.char.id === "marrow") {
      ctx.fillStyle = "#1c1c1c";
      ctx.fillRect(24, sh + 16, 7, 30);
      ctx.beginPath();
      ctx.arc(27, sh + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#8a8a8a";
      ctx.beginPath();
      ctx.arc(27, sh + 12, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (f.char.id === "pippa") {
      ctx.strokeStyle = "#e8e0d8";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(22, sh + 30);
      ctx.lineTo(40, sh + 14);
      ctx.moveTo(22, sh + 30);
      ctx.lineTo(40, sh + 42);
      ctx.stroke();
      ctx.fillStyle = "#c45a4a";
      ctx.beginPath();
      ctx.arc(20, sh + 30, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (f.char.id === "kite") {
      ctx.fillStyle = "#efe6d0";
      roundRect(ctx, 18, sh + 22, 20, 28, 2);
      ctx.fill();
      ctx.strokeStyle = "#8a8060";
      ctx.strokeRect(18, sh + 22, 20, 28);
      ctx.fillStyle = "#8a8060";
      ctx.fillRect(22, sh + 30, 12, 1.5);
      ctx.fillRect(22, sh + 36, 12, 1.5);
      ctx.fillRect(22, sh + 42, 8, 1.5);
    }
    if (f.char.id === "nox") {
      ctx.fillStyle = "#1c240c";
      roundRect(ctx, 16, sh + 38, 24, 14, 2);
      ctx.fill();
      ctx.fillStyle = "#c6ff4d";
      for (let i = 0; i < 5; i++) ctx.fillRect(18 + i * 4, sh + 42, 3, 4);
    }
    if (f.char.id === "dredge") {
      const bob = Math.sin(t * 0.1) * 3;
      ctx.fillStyle = "#f0d0b0";
      ctx.beginPath();
      ctx.arc(-34, sh + 26 + bob, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a1810";
      ctx.beginPath();
      ctx.arc(-30, sh + 24 + bob, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#6a4030";
      ctx.beginPath();
      ctx.moveTo(-38, sh + 30 + bob);
      ctx.quadraticCurveTo(-34, sh + 34 + bob, -30, sh + 30 + bob);
      ctx.stroke();
      ctx.fillStyle = "#a85a32";
      ctx.beginPath();
      ctx.ellipse(-34, sh + 44 + bob, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (f.char.id === "solstice") {
      ctx.fillStyle = "#c9a227";
      ctx.fillRect(24, sh + 4, 9, 34);
      ctx.fillRect(14, sh - 2, 30, 14);
      ctx.fillStyle = "#8ea0ff";
      ctx.fillRect(-18, hy - 12, 36, 6);
    }
    if (f.char.id === "cobalt") {
      ctx.strokeStyle = "rgba(180, 210, 255, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, sh + 6);
      ctx.quadraticCurveTo(-28, sh + 32, -20, sh + 70);
      ctx.stroke();
    }
  }

  function drawGhostTrail(ctx, look, t) {
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = look.cloth;
    ctx.beginPath();
    ctx.ellipse(-18, -116, 24, 54, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    ctx.ellipse(-32, -104 + Math.sin(t * 0.08) * 2, 20, 48, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAttackFx(ctx, f) {
    if (f.state !== "attack" && f.state !== "special") return;
    const move = f.attack;
    if (!move) return;
    if (f.timer < move.startup || f.timer >= move.startup + move.active) return;
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = f.char.color;
    ctx.lineWidth = f.attackKind === "heavy" || f.state === "special" ? 6 : 3.5;
    ctx.beginPath();
    ctx.arc(12, -126, f.attackKind === "light" ? 40 : 58, -0.95, 0.75);
    ctx.stroke();
    if (f.char.id === "grubb" && f.state === "special") {
      ctx.fillStyle = "#b6e04a";
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(28 + i * 11, -104 + Math.sin(i + f.timer) * 9, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (f.char.id === "marrow" && f.state === "special") {
      ctx.strokeStyle = "rgba(200, 184, 160, 0.75)";
      ctx.beginPath();
      ctx.arc(22, -124, 22 + (f.timer % 12) * 4, -0.8, 0.8);
      ctx.stroke();
    }
    ctx.restore();
  }

  function bone(ctx, x, y, len, angle, thick, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(-thick / 2, 0, thick / 2, 0);
    g.addColorStop(0, shade(color, -18));
    g.addColorStop(0.5, color);
    g.addColorStop(1, shade(color, 16));
    ctx.fillStyle = g;
    capsule(ctx, -thick / 2, 0, thick, len, thick / 2);
    ctx.fill();
    ctx.restore();
    return {
      x: x - Math.sin(angle) * len,
      y: y + Math.cos(angle) * len,
    };
  }

  function capsule(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function shade(hex, amt) {
    const raw = String(hex);
    if (raw.startsWith("rgb")) {
      const parts = raw.match(/\d+/g).map(Number);
      return `rgb(${clamp(parts[0] + amt)},${clamp(parts[1] + amt)},${clamp(parts[2] + amt)})`;
    }
    const n = raw.replace("#", "");
    const full = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
    const num = parseInt(full, 16);
    return `rgb(${clamp((num >> 16) + amt)},${clamp(((num >> 8) & 255) + amt)},${clamp((num & 255) + amt)})`;
  }

  function clamp(v) {
    return Math.max(0, Math.min(255, v));
  }

  function drawPortrait(ctx, char, x, y, w, h, selected) {
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.drawPortrait(ctx, char, x, y, w, h, selected, roundRect)) return;
    const Art = global.StreamerFightArt;
    if (Art && Art.ready() && Art.drawPortrait(ctx, char, x, y, w, h, selected, roundRect)) return;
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
    const glow = ctx.createRadialGradient(x + w * 0.7, y + h * 0.55, 8, x + w * 0.7, y + h * 0.55, 54);
    glow.addColorStop(0, "rgba(255, 220, 180, 0.16)");
    glow.addColorStop(1, "rgba(255, 220, 180, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    ctx.translate(x + w * 0.7, y + h - 6);
    ctx.scale(0.37, 0.37);
    drawFighter(ctx, fakeFighter(char), 0);
    ctx.restore();
    ctx.fillStyle = "rgba(12, 10, 16, 0.72)";
    ctx.fillRect(x + 1, y + 1, w - 2, 34);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText(char.name, x + 8, y + 16);
    ctx.fillStyle = char.color;
    ctx.font = "10px Trebuchet MS, sans-serif";
    ctx.fillText(char.ability, x + 8, y + 30);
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
      cooldown: 0,
    };
  }

  function drawPreview(ctx, char, x, y, scale, t) {
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.drawPreview(ctx, char, x, y, scale, t)) return;
    const Art = global.StreamerFightArt;
    if (Art && Art.ready() && Art.drawPreview(ctx, char, x, y, scale)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawFighter(ctx, fakeFighter(char), t);
    ctx.restore();
  }

  function drawWorld(ctx, world) {
    for (const d of world.dust) {
      ctx.globalAlpha = d.life / 16;
      ctx.fillStyle = "#c8b8a0";
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.r * 1.3, d.r * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (const p of world.fx || []) {
      ctx.globalAlpha = Math.max(0, p.life / 24);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (const p of world.projectiles) drawProjectile(ctx, p);
    for (const trap of world.traps) {
      ctx.fillStyle = "rgba(244, 240, 224, 0.88)";
      ctx.fillRect(trap.x - trap.w / 2, trap.y, trap.w, trap.h);
      ctx.strokeStyle = "#8a8060";
      ctx.strokeRect(trap.x - trap.w / 2, trap.y, trap.w, trap.h);
      ctx.beginPath();
      ctx.moveTo(trap.x, trap.y);
      ctx.lineTo(trap.x, trap.y + trap.h);
      ctx.moveTo(trap.x - trap.w / 2, trap.y + trap.h / 2);
      ctx.lineTo(trap.x + trap.w / 2, trap.y + trap.h / 2);
      ctx.stroke();
    }
  }

  function drawProjectile(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.kind === "wave") {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 16, -1.1, 1.1);
      ctx.stroke();
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(-8, 0, 22, -1.1, 1.1);
      ctx.stroke();
    } else if (p.kind === "delay") {
      ctx.fillStyle = p.delay > 0 ? "#efe6ff" : p.color;
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeStyle = "#b388ff";
      ctx.strokeRect(-12, -12, 24, 24);
      if (p.delay > 0) {
        ctx.fillStyle = "#2c1c58";
        ctx.font = "700 9px Trebuchet MS, sans-serif";
        ctx.fillText("LAG", -9, 3);
      }
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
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
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x - s.r, s.y);
      ctx.lineTo(s.x + s.r, s.y);
      ctx.moveTo(s.x, s.y - s.r);
      ctx.lineTo(s.x, s.y + s.r);
      ctx.stroke();
      ctx.fillStyle = "#fff6d8";
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(1.5, s.r * 0.35), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  global.StreamerFightRender = {
    drawArena,
    drawHud,
    drawCombo,
    drawCinematic,
    drawFighter,
    drawDetachedLimb,
    drawPortrait,
    drawPreview,
    drawHitSparks,
    drawWorld,
    roundRect,
    LOOKS,
    artReady() {
      return !!(global.StreamerFightArt && global.StreamerFightArt.ready());
    },
  };
})(window);
