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
  const CARD_W = 220;
  const CARD_H = 210;
  const CARD_X = 70;
  const CARD_Y = 168;
  const CARD_GAP = 16;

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
    banner: "",
  };

  function startFight() {
    const c1 = ROSTER[state.p1Index];
    const c2 = ROSTER[state.p2Index];
    state.p1 = Fighter.createFighter(c1, 360, 1, 1);
    state.p2 = Fighter.createFighter(c2, 920, -1, 2);
    state.brain = AI.createBrain();
    state.intro = 110;
    state.timer = 99;
    state.roundOver = false;
    state.winner = null;
    state.sparks = [];
    state.banner = "ROUND 1";
    state.screen = "fight";
    Audio.confirm();
  }

  function cardAt(index) {
    const col = index % COLS;
    return {
      x: CARD_X + col * (CARD_W + CARD_GAP),
      y: CARD_Y,
    };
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
      if (state.selectTurn === 1) {
        if (Input.wasPressed("KeyA") || Input.wasPressed("ArrowLeft")) {
          state.p1Index = (state.p1Index + ROSTER.length - 1) % ROSTER.length;
          Audio.select();
        }
        if (Input.wasPressed("KeyD") || Input.wasPressed("ArrowRight")) {
          state.p1Index = (state.p1Index + 1) % ROSTER.length;
          Audio.select();
        }
      } else if (state.mode === "versus") {
        if (Input.wasPressed("ArrowLeft")) {
          state.p2Index = (state.p2Index + ROSTER.length - 1) % ROSTER.length;
          Audio.select();
        }
        if (Input.wasPressed("ArrowRight")) {
          state.p2Index = (state.p2Index + 1) % ROSTER.length;
          Audio.select();
        }
      } else {
        if (Input.wasPressed("KeyA") || Input.wasPressed("ArrowLeft")) {
          state.p2Index = (state.p2Index + ROSTER.length - 1) % ROSTER.length;
          Audio.select();
        }
        if (Input.wasPressed("KeyD") || Input.wasPressed("ArrowRight")) {
          state.p2Index = (state.p2Index + 1) % ROSTER.length;
          Audio.select();
        }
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
    for (let i = 0; i < 8; i++) {
      state.sparks.push({
        x,
        y,
        r: 3 + Math.random() * 4,
        color,
        life: 12,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.8) * 5,
      });
    }
  }

  function updateFight() {
    if (state.intro > 0) {
      state.intro -= 1;
      state.banner = state.intro > 50 ? "ROUND 1" : "FIGHT!";
      return;
    }

    if (!state.roundOver) {
      state.timer -= 1 / 60;
      const p1In = Input.p1();
      const p2In = state.mode === "cpu" ? AI.think(state.brain, state.p2, state.p1) : Input.p2();
      const p1Hp = state.p1.health;
      const p2Hp = state.p2.health;
      Fighter.updateFighter(state.p1, p1In, state.p2);
      Fighter.updateFighter(state.p2, p2In, state.p1);
      Fighter.separate(state.p1, state.p2);
      Fighter.resolveHits(state.p1, state.p2);
      if (state.p1.health < p1Hp) {
        spawnSparks(state.p1.x, state.p1.y - 80, "#ffd36a");
        state.shake = 8;
      }
      if (state.p2.health < p2Hp) {
        spawnSparks(state.p2.x, state.p2.y - 80, "#ffd36a");
        state.shake = 8;
      }

      if (state.p1.health <= 0 || state.p2.health <= 0 || state.timer <= 0) {
        state.roundOver = true;
        if (state.p1.health === state.p2.health) state.winner = "draw";
        else if (state.p1.health > state.p2.health) state.winner = "p1";
        else state.winner = "p2";
        state.banner =
          state.winner === "draw"
            ? "DRAW"
            : state.winner === "p1"
              ? `${state.p1.char.name} WINS`
              : `${state.p2.char.name} WINS`;
        setTimeout(() => {
          if (state.screen === "fight") state.screen = "result";
        }, 1400);
      }
    } else {
      Fighter.updateFighter(state.p1, Input.empty(), state.p2);
      Fighter.updateFighter(state.p2, Input.empty(), state.p1);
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
    ctx.fillStyle = "rgba(7,6,12,0.55)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 72px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("STREAMER FIGHT", 640, 250);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "22px Trebuchet MS, sans-serif";
    ctx.fillText("A crude parody of streaming culture, with an invented roster.", 640, 292);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "20px Trebuchet MS, sans-serif";
    ctx.fillText("Press 1 or Enter  ·  Fight the CPU", 640, 380);
    ctx.fillText("Press 2  ·  Local versus", 640, 414);
    ctx.fillStyle = "#9b93b8";
    ctx.font = "16px Trebuchet MS, sans-serif";
    ctx.fillText("Click the canvas, then use the keyboard.", 640, 470);
    ctx.textAlign = "left";
  }

  function drawSelect() {
    Render.drawArena(ctx, state.t);
    ctx.fillStyle = "rgba(7,6,12,0.62)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 36px Trebuchet MS, sans-serif";
    ctx.fillText("CHARACTER SELECT", 70, 80);
    ctx.fillStyle = "#9b93b8";
    ctx.font = "16px Trebuchet MS, sans-serif";
    const who =
      state.selectTurn === 1
        ? "Player 1: A/D or arrows to browse, Enter or J to lock in."
        : state.mode === "cpu"
          ? "CPU opponent: A/D or arrows to browse, Enter or J to start."
          : "Player 2: arrows to browse, Enter or Numpad 1 to start.";
    ctx.fillText(who, 70, 112);

    ROSTER.forEach((char, i) => {
      const pos = cardAt(i);
      const selected =
        (state.selectTurn === 1 && i === state.p1Index) ||
        (state.selectTurn === 2 && i === state.p2Index) ||
        (state.selectTurn === 2 && i === state.p1Index);
      Render.drawPortrait(ctx, char, pos.x, pos.y, CARD_W, CARD_H, selected);
      if (i === state.p1Index) {
        ctx.fillStyle = "#4de0ff";
        ctx.font = "700 13px Trebuchet MS, sans-serif";
        ctx.fillText("P1", pos.x + CARD_W - 34, pos.y + 24);
      }
      if (state.selectTurn === 2 && i === state.p2Index) {
        ctx.fillStyle = "#ff9a3c";
        ctx.font = "700 13px Trebuchet MS, sans-serif";
        ctx.fillText(state.mode === "cpu" ? "CPU" : "P2", pos.x + CARD_W - 46, pos.y + 42);
      }
    });

    const focus = ROSTER[state.selectTurn === 1 ? state.p1Index : state.p2Index];
    ctx.fillStyle = "#161222";
    Render.roundRect(ctx, 70, 400, 1140, 250, 12);
    ctx.fill();
    ctx.fillStyle = focus.color;
    ctx.font = "700 28px Trebuchet MS, sans-serif";
    ctx.fillText(`${focus.name}  ·  ${focus.title}`, 96, 444);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "16px Trebuchet MS, sans-serif";
    wrapText(ctx, focus.bio, 96, 476, 760, 22);
    ctx.fillStyle = "#9b93b8";
    ctx.fillText(`Style: ${focus.style}`, 96, 546);
    ctx.fillText(`HP ${focus.hp}   Speed ${focus.speed.toFixed(2)}   Jump ${focus.jump.toFixed(1)}`, 96, 570);
    ctx.fillText(`Light: ${focus.light.name} (${focus.light.damage})`, 96, 594);
    ctx.fillText(`Heavy: ${focus.heavy.name} (${focus.heavy.damage})`, 96, 618);

    ctx.fillStyle = "#1a1428";
    Render.roundRect(ctx, 900, 430, 280, 190, 10);
    ctx.fill();
    statBar(ctx, 920, 456, "HP", focus.hp / 140, focus.color);
    statBar(ctx, 920, 500, "SPD", focus.speed / 4.2, focus.color);
    statBar(ctx, 920, 544, "PWR", focus.heavy.damage / 20, focus.color);
  }

  function statBar(ctx, x, y, label, pct, color) {
    ctx.fillStyle = "#9b93b8";
    ctx.font = "13px Trebuchet MS, sans-serif";
    ctx.fillText(label, x, y);
    ctx.fillStyle = "#2a2540";
    ctx.fillRect(x + 42, y - 12, 190, 12);
    ctx.fillStyle = color;
    ctx.fillRect(x + 42, y - 12, 190 * Math.max(0.08, Math.min(1, pct)), 12);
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
    Render.drawArena(ctx, state.t);
    Render.drawFighter(ctx, state.p1, state.t);
    Render.drawFighter(ctx, state.p2, state.t);
    Render.drawHitSparks(ctx, state.sparks);
    ctx.restore();
    Render.drawHud(ctx, state.p1, state.p2, state.timer, state.mode === "cpu" ? "VS CPU" : "VERSUS");

    if (state.screen === "fight" && (state.intro > 0 || state.roundOver)) {
      ctx.fillStyle = "rgba(7,6,12,0.35)";
      ctx.fillRect(0, 300, 1280, 90);
      ctx.fillStyle = "#f4f0ff";
      ctx.font = "700 48px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(state.banner, 640, 360);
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

  function frame() {
    state.t += 1;
    Audio.unlock();
    handleMenus();
    if (state.screen === "fight") updateFight();

    if (state.screen === "title") drawTitle();
    else if (state.screen === "select") drawSelect();
    else if (state.screen === "fight") drawFight();
    else drawResult();

    Input.endFrame();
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
        },
        p2: state.p2 && {
          name: state.p2.char.name,
          x: state.p2.x,
          y: state.p2.y,
          health: state.p2.health,
          state: state.p2.state,
        },
        roster: ROSTER.map((c) => c.name),
      };
    },
    byId,
  };
})();
