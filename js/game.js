(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const { ROSTER, byId } = window.StreamerFightCharacters;
  const Input = window.StreamerFightInput;
  const Audio = window.StreamerFightAudio;
  const Fighter = window.StreamerFightFighter;
  const AI = window.StreamerFightAI;
  const Render = window.StreamerFightRender;

  const COLS = 5;
  const ROWS = 4;
  const CARD_W = 168;
  const CARD_H = 100;
  const CARD_X = 392;
  const CARD_Y = 72;
  const CARD_GAP_X = 8;
  const CARD_GAP_Y = 8;

  const perf = { frames: 0, total: 0, max: 0, last: 0, samples: [] };

  const state = {
    screen: "title",
    mode: "cpu",
    t: 0,
    p1Index: 0,
    p2Index: 3,
    selectTurn: 1,
    p1: null,
    p2: null,
    brain: null,
    intro: 0,
    timer: 99,
    roundOver: false,
    winner: null,
    sparks: [],
    shake: 0,
    paused: false,
    banner: "",
    finish: 0,
    finishWho: null,
    cinematic: null,
    cam: { zoom: 1, x: 640, y: 400 },
    camLock: false,
    comboFlash: 0,
  };

  function startFight() {
    const c1 = ROSTER[state.p1Index];
    const c2 = ROSTER[state.p2Index];
    Fighter.resetWorld();
    state.p1 = Fighter.createFighter(c1, 360, 1, 1);
    state.p2 = Fighter.createFighter(c2, 920, -1, 2);
    state.brain = AI.createBrain();
    state.intro = 110;
    state.paused = false;
    state.camLock = false;
    state.timer = 99;
    state.roundOver = false;
    state.winner = null;
    state.sparks = [];
    state.banner = "ROUND 1";
    state.finish = 0;
    state.finishWho = null;
    state.cinematic = null;
    state.cam = { zoom: 1, x: 640, y: 400 };
    state.comboFlash = 0;
    state.screen = "fight";
    Audio.confirm();
  }

  function livingWinner() {
    if (state.p1.health <= 0 && state.p2.health <= 0) return "draw";
    if (state.p2.health <= 0) return "p1";
    if (state.p1.health <= 0) return "p2";
    if (state.p1.health === state.p2.health) return "draw";
    return state.p1.health > state.p2.health ? "p1" : "p2";
  }

  function endRound(banner) {
    state.roundOver = true;
    state.finish = 0;
    state.winner = livingWinner();
    state.banner =
      banner ||
      (state.winner === "draw"
        ? "DRAW"
        : state.winner === "p1"
          ? `${state.p1.char.name} WINS`
          : `${state.p2.char.name} WINS`);
    setTimeout(() => {
      if (state.screen === "fight") state.screen = "result";
    }, 1400);
  }

  function cinematicGap(attacker, victim) {
    const Rig = window.StreamerFightRig;
    if (Rig && Rig.pairGap) return Math.max(240, Rig.pairGap(attacker, victim));
    return 280;
  }

  function startCinematic(kind, attacker, victim) {
    const move = kind === "brutality" ? attacker.char.brutality : attacker.char.fatality;
    state.cinematic = {
      kind,
      attacker,
      victim,
      timer: 0,
      duration: kind === "brutality" ? 150 : 210,
      name: move && move.name ? move.name : kind.toUpperCase(),
    };
    attacker.state = "cinematic";
    attacker.timer = 0;
    attacker.cinematicRole = "attacker";
    attacker.lift = 0;
    attacker.spin = 0;
    attacker.throwTilt = 0;
    victim.state = "cinematic";
    victim.timer = 0;
    victim.cinematicRole = "victim";
    victim.lift = 0;
    victim.spin = 0;
    victim.throwTilt = 0;
    victim.dismembered = false;
    victim.dismemberT = 0;
    attacker.dismembered = false;
    attacker.dismemberT = 0;
    const dir = attacker.x <= victim.x ? 1 : -1;
    const mid = (attacker.x + victim.x) / 2;
    attacker.facing = dir;
    victim.facing = -dir;
    const gap = cinematicGap(attacker, victim);
    attacker.x = mid - dir * gap * 0.5;
    victim.x = mid + dir * gap * 0.5;
    state.finish = 0;
    state.banner = kind === "brutality" ? "BRUTALITY" : "FATALITY";
    state.cam.zoom = 1.08;
    if (kind === "brutality") Audio.brutality();
    else Audio.fatality();
    Fighter.world.flash = 16;
    Fighter.spawnFx(victim.x, victim.y - 110, attacker.char.color, 22, 10);
  }

  function updateCinematic() {
    const cine = state.cinematic;
    if (!cine) return;
    cine.timer += 1;
    cine.attacker.timer = cine.timer;
    cine.victim.timer = cine.timer;
    cine.attacker.state = "cinematic";
    cine.victim.state = "cinematic";
    cine.attacker.cinematicRole = "attacker";
    cine.victim.cinematicRole = "victim";
    cine.attacker.lift = 0;
    cine.victim.lift = 0;
    cine.attacker.spin = 0;
    cine.victim.spin = 0;
    const dir = cine.attacker.facing >= 0 ? 1 : -1;
    const mid = (cine.attacker.x + cine.victim.x) / 2;
    const gap = cinematicGap(cine.attacker, cine.victim);
    cine.attacker.x = Math.max(180, Math.min(1100, mid - dir * gap * 0.5));
    cine.victim.x = Math.max(180, Math.min(1100, mid + dir * gap * 0.5));
    cine.attacker.y = 560;
    cine.victim.y = 560;
    state.cam.x += (mid - state.cam.x) * 0.12;
    state.cam.y += (430 - state.cam.y) * 0.12;
    state.cam.zoom += ((cine.kind === "fatality" ? 1.14 : 1.1) - state.cam.zoom) * 0.08;
    if (cine.timer % 8 === 0 && !cine.victim.dismembered) {
      Fighter.spawnFx(
        cine.victim.x + (Math.random() - 0.5) * 30,
        cine.victim.y - 80 - Math.random() * 50,
        cine.kind === "fatality" ? "#ff3355" : cine.attacker.char.color,
        8,
        9
      );
    }
    if (cine.timer === 70) {
      cine.victim.health = 0;
      state.shake = 16;
      Fighter.world.flash = 12;
      if (cine.kind === "fatality") {
        cine.victim.dismembered = true;
        cine.victim.dismemberT = 0;
        Fighter.spawnFx(cine.victim.x, cine.victim.y - 120, "#c41830", 18, 11);
      }
    }
    if (cine.victim.dismembered) cine.victim.dismemberT += 1;
    if (cine.timer >= cine.duration) {
      cine.victim.state = "ko";
      cine.attacker.state = "idle";
      cine.victim.cinematicRole = null;
      cine.attacker.cinematicRole = null;
      const label = cine.kind === "brutality" ? "BRUTALITY" : "FATALITY";
      const who = cine.attacker.char.name;
      state.cinematic = null;
      state.cam.zoom = 1;
      endRound(`${who}  ·  ${label}`);
    }
  }

  function enterFinish(attacker, victim) {
    if (Fighter.brutalityReady(attacker, victim)) {
      startCinematic("brutality", attacker, victim);
      return;
    }
    state.finish = 480;
    state.finishWho = attacker.slot;
    state.banner = "FINISH THEM";
    victim.state = "dizzy";
    victim.dizzy = 999;
    Audio.finish();
  }

  function cardAt(index) {
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    return {
      x: CARD_X + col * (CARD_W + CARD_GAP_X),
      y: CARD_Y + row * (CARD_H + CARD_GAP_Y),
    };
  }

  function moveIndex(index, dx, dy) {
    let col = index % COLS;
    let row = Math.floor(index / COLS);
    col = (col + dx + COLS) % COLS;
    row = (row + dy + ROWS) % ROWS;
    return row * COLS + col;
  }

  function handleMenus() {
    if (state.screen === "title") {
      if (Input.wasPressed("Digit1") || Input.wasPressed("Enter")) {
        state.mode = "cpu";
        state.screen = "select";
        state.selectTurn = 1;
        Audio.confirm();
      } else if (Input.wasPressed("Digit2")) {
        state.mode = "versus";
        state.screen = "select";
        state.selectTurn = 1;
        Audio.confirm();
      }
      return;
    }

    if (state.screen === "select") {
      if (Input.wasPressed("Escape")) {
        state.screen = "title";
        return;
      }
      const keyIndex = state.selectTurn === 1 ? "p1Index" : "p2Index";
      const left = state.selectTurn === 2 && state.mode === "versus" ? Input.wasPressed("ArrowLeft") : Input.wasPressed("KeyA") || Input.wasPressed("ArrowLeft");
      const right = state.selectTurn === 2 && state.mode === "versus" ? Input.wasPressed("ArrowRight") : Input.wasPressed("KeyD") || Input.wasPressed("ArrowRight");
      const up = state.selectTurn === 2 && state.mode === "versus" ? Input.wasPressed("ArrowUp") : Input.wasPressed("KeyW") || Input.wasPressed("ArrowUp");
      const down = state.selectTurn === 2 && state.mode === "versus" ? Input.wasPressed("ArrowDown") : Input.wasPressed("KeyS") || Input.wasPressed("ArrowDown");
      if (left) {
        state[keyIndex] = moveIndex(state[keyIndex], -1, 0);
        Audio.select();
      }
      if (right) {
        state[keyIndex] = moveIndex(state[keyIndex], 1, 0);
        Audio.select();
      }
      if (up) {
        state[keyIndex] = moveIndex(state[keyIndex], 0, -1);
        Audio.select();
      }
      if (down) {
        state[keyIndex] = moveIndex(state[keyIndex], 0, 1);
        Audio.select();
      }

      const confirm =
        Input.wasPressed("Enter") ||
        Input.wasPressed("KeyJ") ||
        (state.selectTurn === 2 &&
          state.mode === "versus" &&
          (Input.wasPressed("Numpad1") || Input.wasPressed("KeyU")));
      if (confirm) {
        if (state.selectTurn === 1) {
          state.selectTurn = 2;
          if (state.mode === "cpu" && state.p2Index === state.p1Index) {
            state.p2Index = (state.p1Index + 1) % ROSTER.length;
          }
          Audio.confirm();
        } else {
          startFight();
        }
      }
      return;
    }

    if (state.screen === "result") {
      if (Input.wasPressed("Enter")) startFight();
      if (Input.wasPressed("Escape")) {
        state.screen = "select";
        state.selectTurn = 1;
      }
    }
  }

  function spawnSparks(x, y, color) {
    for (let i = 0; i < 10; i++) {
      state.sparks.push({
        x,
        y,
        r: 2 + Math.random() * 4,
        color,
        life: 12,
        vx: (Math.random() - 0.5) * 7,
        vy: (Math.random() - 0.8) * 6,
      });
    }
  }

  function updateFight() {
    if (state.intro > 0) {
      state.intro -= 1;
      state.banner = state.intro > 50 ? "ROUND 1" : "FIGHT!";
      return;
    }

    if (Fighter.world.hitstop > 0) {
      Fighter.world.hitstop -= 1;
      if (state.p1 && state.p2) {
        const p1In = Input.p1();
        const p2In = state.mode === "cpu" ? Input.empty() : Input.p2();
        Fighter.bufferInput(state.p1, p1In);
        Fighter.bufferInput(state.p2, p2In);
      }
      return;
    }

    if (state.cinematic) {
      updateCinematic();
      Fighter.updateWorld(state.p1, state.p2);
    } else if (!state.roundOver) {
      if (state.finish <= 0) state.timer -= 1 / 60;
      const p1In = Input.p1();
      const p2In = state.mode === "cpu" ? AI.think(state.brain, state.p2, state.p1, state) : Input.p2();
      const p1Hp = state.p1.health;
      const p2Hp = state.p2.health;
      Fighter.updateFighter(state.p1, p1In, state.p2);
      Fighter.updateFighter(state.p2, p2In, state.p1);
      Fighter.separate(state.p1, state.p2);
      if (state.finish <= 0) Fighter.resolveHits(state.p1, state.p2);
      Fighter.updateWorld(state.p1, state.p2);
      if (state.p1.health < p1Hp) {
        spawnSparks(state.p1.x, state.p1.y - 100, "#ffd36a");
        state.shake = 7 + Math.min(8, p1Hp - state.p1.health);
        state.comboFlash = 40;
      }
      if (state.p2.health < p2Hp) {
        spawnSparks(state.p2.x, state.p2.y - 100, "#ffd36a");
        state.shake = 7 + Math.min(8, p2Hp - state.p2.health);
        state.comboFlash = 40;
      }
      if (!state.camLock) {
        const comboNow = Math.max(state.p1.combo || 0, state.p2.combo || 0);
        if (comboNow >= 2) {
          state.cam.zoom += (1.04 - state.cam.zoom) * 0.12;
        } else {
          state.cam.zoom += (1 - state.cam.zoom) * 0.08;
        }
        const mid = (state.p1.x + state.p2.x) / 2;
        state.cam.x += (mid - state.cam.x) * 0.08;
        state.cam.y += (410 - state.cam.y) * 0.08;
      }

      if (state.finish > 0) {
        state.finish -= 1;
        const attacker = state.finishWho === 1 ? state.p1 : state.p2;
        const victim = state.finishWho === 1 ? state.p2 : state.p1;
        state.banner = "FINISH THEM";
        if (Fighter.matchesFatality(attacker)) {
          startCinematic("fatality", attacker, victim);
        } else if (state.finish <= 0) {
          victim.state = "ko";
          endRound();
        }
      } else if (
        (state.p1.health <= 0 || state.p2.health <= 0) &&
        state.p1.state !== "throwing" &&
        state.p1.state !== "thrown" &&
        state.p2.state !== "throwing" &&
        state.p2.state !== "thrown"
      ) {
        if (state.p1.health <= 0 && state.p2.health <= 0) {
          endRound("DRAW");
        } else if (state.p2.health <= 0) {
          enterFinish(state.p1, state.p2);
        } else {
          enterFinish(state.p2, state.p1);
        }
      } else if (state.timer <= 0) {
        endRound();
      }
    } else {
      Fighter.updateFighter(state.p1, Input.empty(), state.p2);
      Fighter.updateFighter(state.p2, Input.empty(), state.p1);
      Fighter.updateWorld(state.p1, state.p2);
    }

    for (const s of state.sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.life -= 1;
    }
    state.sparks = state.sparks.filter((s) => s.life > 0);
    if (state.shake > 0) state.shake -= 1;
  }

  function drawTitle() {
    Render.drawArena(ctx, state.t);
    ctx.fillStyle = "rgba(7,6,12,0.5)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 72px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("STREAMER FIGHT", 640, 250);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "22px Trebuchet MS, sans-serif";
    ctx.fillText("Twenty invented fighters. No real people.", 640, 292);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "20px Trebuchet MS, sans-serif";
    ctx.fillText("Press 1 or Enter  ·  Fight the CPU", 640, 380);
    ctx.fillText("Press 2  ·  Local versus", 640, 414);
    ctx.fillStyle = "#c8b8a8";
    ctx.font = "16px Trebuchet MS, sans-serif";
    ctx.fillText("Click the canvas, then use the keyboard.", 640, 470);
    ctx.textAlign = "left";
  }

  function drawSelect() {
    Render.drawArena(ctx, state.t);
    ctx.fillStyle = "rgba(7,6,12,0.78)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 28px Trebuchet MS, sans-serif";
    ctx.fillText("CHARACTER SELECT", 28, 42);
    ctx.fillStyle = "#c8b8a8";
    ctx.font = "14px Trebuchet MS, sans-serif";
    const who =
      state.selectTurn === 1
        ? "Player 1: WASD or arrows to browse all 20, Enter or J to lock in."
        : state.mode === "cpu"
          ? "CPU opponent: WASD or arrows to browse, Enter or J to start."
          : "Player 2: arrows to browse, Enter or Numpad 1 to start.";
    ctx.fillText(who, 28, 64);
    ctx.fillText(`${ROSTER.length} fighters`, 1148, 42);

    const focus = ROSTER[state.selectTurn === 1 ? state.p1Index : state.p2Index];
    ctx.fillStyle = "#16121a";
    Render.roundRect(ctx, 24, 78, 352, 424, 12);
    ctx.fill();
    ctx.strokeStyle = focus.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    Render.drawPreview(ctx, focus, 200, 478, 1.28, state.t);
    ctx.fillStyle = focus.color;
    ctx.font = "700 20px Trebuchet MS, sans-serif";
    ctx.fillText(focus.name, 40, 108);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "13px Trebuchet MS, sans-serif";
    ctx.fillText(focus.title, 40, 128);

    ROSTER.forEach((char, i) => {
      const pos = cardAt(i);
      const selected =
        (state.selectTurn === 1 && i === state.p1Index) ||
        (state.selectTurn === 2 && i === state.p2Index) ||
        (state.selectTurn === 2 && i === state.p1Index);
      Render.drawPortrait(ctx, char, pos.x, pos.y, CARD_W, CARD_H, selected);
      if (i === state.p1Index) {
        ctx.fillStyle = "#4de0ff";
        ctx.font = "700 11px Trebuchet MS, sans-serif";
        ctx.fillText("P1", pos.x + CARD_W - 28, pos.y + 16);
      }
      if (state.selectTurn === 2 && i === state.p2Index) {
        ctx.fillStyle = "#ff9a3c";
        ctx.font = "700 11px Trebuchet MS, sans-serif";
        ctx.fillText(state.mode === "cpu" ? "CPU" : "P2", pos.x + CARD_W - 36, pos.y + 30);
      }
    });

    ctx.fillStyle = "#16121a";
    Render.roundRect(ctx, 24, 516, 1232, 180, 12);
    ctx.fill();
    ctx.fillStyle = focus.color;
    ctx.font = "700 22px Trebuchet MS, sans-serif";
    ctx.fillText(`${focus.name}  ·  ${focus.title}`, 44, 548);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "15px Trebuchet MS, sans-serif";
    wrapText(ctx, focus.bio, 44, 574, 820, 20);
    ctx.fillStyle = "#c8b8a8";
    ctx.fillText(`Style: ${focus.style}    Ability: ${focus.ability}    Combo: ${focus.comboName}`, 44, 628);
    ctx.fillText(`Grab: ${focus.grab.name} → ${focus.throwName}    Fatality: ${focus.fatality.name}    Brutality: ${focus.brutality.name}`, 44, 650);
    ctx.fillText(`Fatality input: ${focus.fatality.hint}    Brutality: ${focus.brutality.hint}`, 44, 672);
    ctx.fillText(`HP ${focus.hp}   Speed ${focus.speed.toFixed(2)}   Jump ${focus.jump.toFixed(1)}`, 44, 692);

    ctx.fillStyle = "#0b0910";
    ctx.fillRect(0, 698, 1280, 22);

    ctx.fillStyle = "#1a1420";
    Render.roundRect(ctx, 940, 536, 292, 140, 10);
    ctx.fill();
    statBar(ctx, 958, 568, "HP", focus.hp / 146, focus.color);
    statBar(ctx, 958, 604, "SPD", focus.speed / 4.3, focus.color);
    statBar(ctx, 958, 640, "PWR", focus.heavy.damage / 20, focus.color);
  }

  function statBar(ctx, x, y, label, pct, color) {
    ctx.fillStyle = "#c8b8a8";
    ctx.font = "13px Trebuchet MS, sans-serif";
    ctx.fillText(label, x, y);
    ctx.fillStyle = "#2a2540";
    ctx.fillRect(x + 42, y - 12, 200, 12);
    ctx.fillStyle = color;
    ctx.fillRect(x + 42, y - 12, 200 * Math.max(0.08, Math.min(1, pct)), 12);
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  function drawFight() {
    ctx.save();
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    const zoom = state.cam.zoom || 1;
    if (zoom !== 1) {
      ctx.translate(640, 400);
      ctx.scale(zoom, zoom);
      ctx.translate(-state.cam.x, -state.cam.y);
    }
    Render.drawArena(ctx, state.t);
    Render.drawWorld(ctx, Fighter.world);
    const thrown = state.p1.state === "thrown" ? state.p1 : state.p2.state === "thrown" ? state.p2 : null;
    const grabber = state.p1.state === "grab" ? state.p1 : state.p2.state === "grab" ? state.p2 : null;
    if (thrown) {
      const thrower = thrown === state.p1 ? state.p2 : state.p1;
      const holding = thrower.state === "throwing" && thrower.timer < 16;
      if (holding) {
        Render.drawFighter(ctx, thrown, state.t);
        Render.drawFighter(ctx, thrower, state.t);
      } else {
        Render.drawFighter(ctx, thrower, state.t);
        Render.drawFighter(ctx, thrown, state.t);
      }
    } else if (grabber) {
      const victim = grabber === state.p1 ? state.p2 : state.p1;
      Render.drawFighter(ctx, victim, state.t);
      Render.drawFighter(ctx, grabber, state.t);
    } else {
      Render.drawFighter(ctx, state.p1, state.t);
      Render.drawFighter(ctx, state.p2, state.t);
    }
    Render.drawHitSparks(ctx, state.sparks);
    if (state.cinematic) Render.drawCinematic(ctx, state.cinematic, state.t);
    if (Render.drawDetachedLimb) {
      Render.drawDetachedLimb(ctx, state.p1, state.t);
      Render.drawDetachedLimb(ctx, state.p2, state.t);
    }
    ctx.restore();
    if (Fighter.world.flash > 0) {
      ctx.fillStyle = `rgba(255, 40, 70, ${Math.min(0.45, Fighter.world.flash / 28)})`;
      ctx.fillRect(0, 0, 1280, 720);
    }
    if (state.cinematic && state.cinematic.kind === "fatality") {
      ctx.fillStyle = "rgba(8, 0, 4, 0.12)";
      ctx.fillRect(0, 0, 1280, 720);
    }
    Render.drawHud(ctx, state.p1, state.p2, state.timer, state.mode === "cpu" ? "VS CPU" : "VERSUS");
    Render.drawCombo(ctx, state.p1, state.p2, state.comboFlash);

    if (state.screen === "fight" && (state.intro > 0 || state.roundOver || state.finish > 0 || state.cinematic)) {
      const cinematicBanner = !!state.cinematic;
      ctx.fillStyle = "rgba(7,6,12,0.35)";
      ctx.fillRect(0, cinematicBanner ? 78 : 300, 1280, state.finish > 0 ? 120 : cinematicBanner ? 78 : 90);
      ctx.fillStyle = state.finish > 0 ? "#ff3355" : "#f4f0ff";
      ctx.font = "700 48px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(state.banner, 640, cinematicBanner ? 128 : 360);
      if (state.finish > 0) {
        const attacker = state.finishWho === 1 ? state.p1 : state.p2;
        ctx.fillStyle = "#f4f0ff";
        ctx.font = "18px Trebuchet MS, sans-serif";
        ctx.fillText(`${attacker.char.fatality.name}: ${attacker.char.fatality.hint}`, 640, 398);
      }
      if (state.cinematic) {
        ctx.fillStyle = "#ffd36a";
        ctx.font = "22px Trebuchet MS, sans-serif";
        ctx.fillText(state.cinematic.name, 640, cinematicBanner ? 154 : 400);
      }
      ctx.textAlign = "left";
    }
  }

  function drawResult() {
    drawFight();
    ctx.fillStyle = "rgba(7,6,12,0.7)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 52px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.banner, 640, 320);
    ctx.font = "20px Trebuchet MS, sans-serif";
    ctx.fillStyle = "#d7cfff";
    ctx.fillText("Enter  rematch     Esc  character select", 640, 370);
    ctx.textAlign = "left";
  }

  function drawLoading() {
    ctx.fillStyle = "#0b0910";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 36px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LOADING THE NEST", 640, 350);
    ctx.fillStyle = "#c8b8a8";
    ctx.font = "16px Trebuchet MS, sans-serif";
    ctx.fillText("Low-poly fighters and arena", 640, 386);
    ctx.textAlign = "left";
  }

  function frame() {
    const t0 = performance.now();
    if (!Render.artReady()) {
      drawLoading();
      requestAnimationFrame(frame);
      return;
    }
    state.t += 1;
    Audio.unlock();
    handleMenus();
    if (state.screen === "fight" && !state.paused) updateFight();

    if (state.screen === "title") drawTitle();
    else if (state.screen === "select") drawSelect();
    else if (state.screen === "fight") drawFight();
    else drawResult();

    Input.endFrame();
    const dt = performance.now() - t0;
    perf.last = dt;
    perf.frames += 1;
    perf.total += dt;
    if (dt > perf.max) perf.max = dt;
    perf.samples.push(dt);
    if (perf.samples.length > 240) perf.samples.shift();
    requestAnimationFrame(frame);
  }

  canvas.addEventListener("click", () => {
    canvas.focus();
    Audio.unlock();
  });
  canvas.addEventListener("mousedown", (e) => {
    if (state.screen !== "select") return;
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * sx;
    const y = (e.clientY - rect.top) * sy;
    ROSTER.forEach((char, i) => {
      const pos = cardAt(i);
      if (x >= pos.x && x <= pos.x + CARD_W && y >= pos.y && y <= pos.y + CARD_H) {
        if (state.selectTurn === 1) state.p1Index = i;
        else state.p2Index = i;
        Audio.select();
      }
    });
  });

  canvas.focus();
  requestAnimationFrame(frame);

  window.StreamerFight = {
    getState() {
      return {
        screen: state.screen,
        mode: state.mode,
        p1Index: state.p1Index,
        p2Index: state.p2Index,
        selectTurn: state.selectTurn,
        intro: state.intro,
        timer: state.timer,
        roundOver: state.roundOver,
        winner: state.winner,
        p1: state.p1 && {
          name: state.p1.char.name,
          x: state.p1.x,
          y: state.p1.y,
          health: state.p1.health,
          state: state.p1.state,
          cooldown: state.p1.cooldown,
          combo: state.p1.combo,
          lift: state.p1.lift,
          spin: state.p1.spin,
          throwTilt: state.p1.throwTilt,
          dismembered: !!state.p1.dismembered,
          dismemberT: state.p1.dismemberT || 0,
          facing: state.p1.facing,
          timer: state.p1.timer,
          gripOn: !!state.p1.gripOn,
          gripClose: state.p1.gripClose || 0,
        },
        p2: state.p2 && {
          name: state.p2.char.name,
          x: state.p2.x,
          y: state.p2.y,
          health: state.p2.health,
          state: state.p2.state,
          combo: state.p2.combo,
          lift: state.p2.lift,
          spin: state.p2.spin,
          throwTilt: state.p2.throwTilt,
          dismembered: !!state.p2.dismembered,
          dismemberT: state.p2.dismemberT || 0,
          facing: state.p2.facing,
          timer: state.p2.timer,
          gripOn: !!state.p2.gripOn,
          gripClose: state.p2.gripClose || 0,
        },
        finish: state.finish,
        cinematic: state.cinematic && { kind: state.cinematic.kind, name: state.cinematic.name, timer: state.cinematic.timer },
        roster: ROSTER.map((c) => ({
          name: c.name,
          ability: c.ability,
          id: c.id,
          grab: c.grab && c.grab.name,
          throwName: c.throwName,
          fatality: c.fatality && c.fatality.name,
          brutality: c.brutality && c.brutality.name,
          combo: c.comboName,
        })),
        projectiles: Fighter.world.projectiles.length,
      };
    },
    byId,
    debugStart(p1Id, p2Id, mode) {
      state.p1Index = Math.max(0, ROSTER.findIndex((c) => c.id === p1Id));
      state.p2Index = Math.max(0, ROSTER.findIndex((c) => c.id === p2Id));
      state.mode = mode || "versus";
      startFight();
    },
    debugHurt(slot, hp) {
      const f = slot === 2 ? state.p2 : state.p1;
      if (f) f.health = hp;
    },
    debugPlace(x1, x2) {
      if (state.p1) state.p1.x = x1;
      if (state.p2) state.p2.x = x2;
    },
    debugSkipIntro() {
      state.intro = 0;
    },
    debugPause(on) {
      state.paused = !!on;
    },
    debugCam(zoom, x, y) {
      state.camLock = zoom != null;
      state.cam.zoom = zoom || 1;
      state.cam.x = x == null ? 640 : x;
      state.cam.y = y == null ? 400 : y;
    },
    debugGrab(slot) {
      const attacker = slot === 2 ? state.p2 : state.p1;
      const defender = slot === 2 ? state.p1 : state.p2;
      if (!attacker || !defender) return false;
      state.intro = 0;
      attacker.facing = defender.x >= attacker.x ? 1 : -1;
      defender.facing = -attacker.facing;
      Fighter.startMove(attacker, attacker.char.grab, "grab");
      return true;
    },
    debugPerf() {
      const samples = perf.samples.slice().sort((a, b) => a - b);
      const pct = (p) => (samples.length ? samples[Math.min(samples.length - 1, Math.floor(samples.length * p))] : 0);
      return {
        frames: perf.frames,
        lastMs: perf.last,
        avgMs: perf.frames ? perf.total / perf.frames : 0,
        maxMs: perf.max,
        p95Ms: pct(0.95),
        windowAvgMs: samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0,
      };
    },
    debugResetPerf() {
      perf.frames = 0;
      perf.total = 0;
      perf.max = 0;
      perf.last = 0;
      perf.samples = [];
    },
  };
})();
