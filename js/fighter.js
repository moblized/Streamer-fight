(function (global) {
  const GROUND = 560;
  const LEFT_WALL = 70;
  const RIGHT_WALL = 1210;
  const GRAVITY = 0.58;
  const SCALE = 1.55;
  const BUFFER = 14;
  const CANCEL = 16;
  const GRAB_RANGE = 78;

  const world = {
    projectiles: [],
    traps: [],
    hitstop: 0,
    dust: [],
    fx: [],
    flash: 0,
    lastHit: null,
  };

  function resetWorld() {
    world.projectiles = [];
    world.traps = [];
    world.hitstop = 0;
    world.dust = [];
    world.fx = [];
    world.flash = 0;
    world.lastHit = null;
  }

  function bodySize(char) {
    if (char.build === "heavy") return { w: 92, h: 214 };
    if (char.build === "slim") return { w: 70, h: 204 };
    return { w: 80, h: 208 };
  }

  function createFighter(char, x, facing, slot) {
    const size = bodySize(char);
    return {
      char,
      slot,
      x,
      y: GROUND,
      vx: 0,
      vy: 0,
      facing,
      w: size.w,
      h: size.h,
      health: char.hp,
      maxHealth: char.hp,
      state: "idle",
      timer: 0,
      attack: null,
      attackKind: null,
      attackHit: false,
      hitCount: 0,
      onGround: true,
      crouching: false,
      blocking: false,
      hitFlash: 0,
      comboTaken: 0,
      combo: 0,
      cooldown: 0,
      armor: 0,
      counter: 0,
      invuln: 0,
      hype: 0,
      landLag: 0,
      pose: 0,
      buffer: [],
      history: [],
      cancel: 0,
      stringStep: 0,
      throwTimer: 0,
      throwPartner: null,
      lift: 0,
      spin: 0,
      throwTilt: 0,
      cinematicRole: null,
      dismembered: false,
      dismemberT: 0,
      dizzy: 0,
      usedHeal: false,
      usedRewind: false,
      lastMove: "",
      cinematic: 0,
      gripOn: false,
      gripClose: 0,
      gripReach: 0,
      gripX: 0,
      gripY: 0,
    };
  }

  function hurtbox(f) {
    if (f.state === "thrown") {
      return { x: f.x - f.w / 2, y: f.y - f.h * 0.7 - f.lift, w: f.w, h: f.h * 0.7 };
    }
    const h = f.crouching ? f.h * 0.66 : f.h;
    return { x: f.x - f.w / 2, y: f.y - h, w: f.w, h };
  }

  function attackBox(f) {
    if (!f.attack) return null;
    if (f.state !== "attack" && f.state !== "special" && f.state !== "grab") return null;
    const move = f.attack;
    if (move.projectile || move.trap || move.heal || move.rewind || move.counter) return null;
    const activeStart = move.startup;
    const activeEnd = move.startup + move.active;
    if (f.timer < activeStart || f.timer >= activeEnd) return null;
    const reach = move.grab ? Math.max(move.reach, GRAB_RANGE, 220) : move.reach;
    const x = f.facing > 0 ? f.x + 8 : f.x - 8 - reach;
    let y = f.y - (f.crouching ? 78 : 118);
    let h = move.height;
    if (move.overhead) {
      y = f.y - 150;
      h = 70;
    }
    if (move.shockwave) {
      return { x: f.x - reach / 2, y: f.y - 90, w: reach, h: 80 };
    }
    if (move.grab) {
      return { x: f.facing > 0 ? f.x + 4 : f.x - 4 - reach, y: f.y - 150, w: reach, h: 130 };
    }
    return { x, y, w: reach, h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function canAct(f) {
    return (
      (f.state === "idle" || f.state === "walk" || f.state === "crouch" || f.state === "block") &&
      f.landLag <= 0 &&
      f.dizzy <= 0
    );
  }

  function inCancel(f) {
    return (
      (f.state === "attack" || f.state === "special") &&
      f.cancel > 0 &&
      f.attackHit
    );
  }

  function pushHistory(f, token) {
    f.history.push({ token, t: f._clock || 0 });
    if (f.history.length > 12) f.history.shift();
  }

  function recordInput(f, input) {
    f._clock = (f._clock || 0) + 1;
    const fwd = f.facing > 0 ? input.right : input.left;
    const back = f.facing > 0 ? input.left : input.right;
    if (input.crouch && !f._prevCrouch) pushHistory(f, "down");
    if (input.jump && !f._prevJump) pushHistory(f, "up");
    if (fwd && !f._prevFwd) pushHistory(f, "forward");
    if (back && !f._prevBack) pushHistory(f, "back");
    if (input.light) pushHistory(f, "light");
    if (input.heavy) pushHistory(f, "heavy");
    if (input.special) pushHistory(f, "special");
    if (input.grab) pushHistory(f, "grab");
    f._prevCrouch = !!input.crouch;
    f._prevJump = !!input.jump;
    f._prevFwd = !!fwd;
    f._prevBack = !!back;

    const pressed = [];
    if (input.light) pressed.push("light");
    if (input.heavy) pressed.push("heavy");
    if (input.special) pressed.push("special");
    if (input.grab) pressed.push("grab");
    if (pressed.length) {
      f.buffer.push({
        buttons: pressed,
        crouch: !!input.crouch,
        forward: !!fwd,
        back: !!back,
        life: 22,
      });
    }
    f.buffer.forEach((b) => {
      b.life -= 1;
    });
    f.buffer = f.buffer.filter((b) => b.life > 0);
  }

  function consumeBuffer(f, button) {
    const idx = f.buffer.findIndex((b) => b.buttons.includes(button));
    if (idx < 0) return null;
    const item = f.buffer[idx];
    f.buffer.splice(idx, 1);
    return item;
  }

  function peekBuffer(f, button) {
    return f.buffer.find((b) => b.buttons.includes(button)) || null;
  }

  function matchesFatality(f) {
    const seq = f.char.fatality && f.char.fatality.input;
    if (!seq || f.history.length < seq.length) return false;
    const recent = f.history.slice(-seq.length);
    if (recent[recent.length - 1].t - recent[0].t > 90) return false;
    return seq.every((token, i) => recent[i].token === token);
  }

  function startMove(f, move, kind) {
    if (!move) return;
    if ((kind === "special" || kind === "combo") && f.cooldown > 0 && kind !== "combo") return;
    f.state = kind === "grab" ? "grab" : kind === "special" || kind === "combo" ? "special" : "attack";
    f.attack = move;
    f.attackKind = kind;
    f.timer = 0;
    f.attackHit = false;
    f.hitCount = 0;
    f.cancel = 0;
    f.vx *= 0.35;
    f.blocking = false;
    f.crouching = false;
    f.lastMove = move.name;
    if (kind === "special" || kind === "combo") {
      f.cooldown = move.cooldown || (kind === "combo" ? 70 : 120);
      if (move.armor) f.armor = move.armor;
      if (move.counter) f.counter = move.active + move.startup;
      if (move.rewind) {
        f.invuln = 14;
        f.vx = -f.facing * 9.5;
        f.usedRewind = true;
      }
      if (move.blink) f.x += f.facing * move.blink;
      if (move.dash) f.vx = f.facing * move.dash;
      if (move.phase) f.invuln = 12;
      if (move.hype) f.hype = 180;
      global.StreamerFightAudio.special();
    } else if (kind === "grab") {
      global.StreamerFightAudio.grab();
    } else if (kind === "heavy") {
      global.StreamerFightAudio.heavy();
    } else {
      global.StreamerFightAudio.light();
    }
    if (move.dash && kind !== "special" && kind !== "combo") f.vx = f.facing * move.dash;
  }

  function startAttack(f, kind) {
    const move = kind === "special" ? f.char.special : kind === "heavy" ? f.char.heavy : f.char.light;
    startMove(f, move, kind);
  }

  function resolveSpecial(f, buf) {
    const crouch = buf ? buf.crouch : false;
    const forward = buf ? buf.forward : false;
    const back = buf ? buf.back : false;
    if (forward && f.char.forwardSpecial) return f.char.forwardSpecial;
    if (crouch && f.char.downSpecial) return f.char.downSpecial;
    if (back && f.char.downSpecial) return f.char.special;
    return f.char.special;
  }

  function tryString(f, button) {
    const seq = f.char.combo || ["light", "light", "heavy"];
    if (f.stringStep <= 0) return false;
    if (seq[f.stringStep] !== button) return false;
    const move = button === "heavy" ? f.char.heavy : button === "special" ? f.char.comboSpecial : f.char.light;
    startMove(f, move, button === "special" ? "combo" : button);
    f.stringStep += 1;
    if (f.stringStep >= seq.length) f.stringStep = 0;
    global.StreamerFightAudio.combo();
    return true;
  }

  function beginString(f, button) {
    const seq = f.char.combo || ["light", "light", "heavy"];
    if (seq[0] === button) f.stringStep = 1;
    else f.stringStep = 0;
  }

  function spawnDust(x, y) {
    for (let i = 0; i < 5; i++) {
      world.dust.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y - 4,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -Math.random() * 1.4,
        life: 16,
        r: 3 + Math.random() * 3,
      });
    }
  }

  function spawnFx(x, y, color, n, spread) {
    for (let i = 0; i < n; i++) {
      world.fx.push({
        x,
        y,
        vx: (Math.random() - 0.5) * spread,
        vy: (Math.random() - 0.7) * spread,
        life: 18 + Math.random() * 16,
        r: 2 + Math.random() * 5,
        color,
      });
    }
  }

  function startThrow(attacker, defender) {
    attacker.state = "throwing";
    attacker.timer = 0;
    attacker.throwTimer = 42;
    attacker.throwPartner = defender;
    attacker.attack = attacker.char.grab;
    attacker.attackKind = "throw";
    attacker.attackHit = true;
    attacker.vx = 0;
    defender.state = "thrown";
    defender.timer = 0;
    defender.throwTimer = 42;
    defender.throwPartner = attacker;
    defender.vx = 0;
    defender.vy = 0;
    defender.attack = null;
    defender.blocking = false;
    defender.crouching = false;
    defender.lift = 0;
    defender.spin = 0;
    defender.throwTilt = 0;
    defender.facing = -attacker.facing;
    attacker.spin = 0;
    placeThrown(attacker, defender, holdGap(attacker, defender));
    syncGrip(attacker, defender, 1, 1);
    global.StreamerFightAudio.throwMove();
    spawnFx(defender.x, defender.y - 90, attacker.char.color, 10, 6);
  }

  function techThrow(a, b) {
    a.state = "idle";
    b.state = "idle";
    a.attack = null;
    b.attack = null;
    a.vx = -a.facing * 6;
    b.vx = -b.facing * 6;
    a.throwPartner = null;
    b.throwPartner = null;
    world.hitstop = 6;
    global.StreamerFightAudio.block();
    spawnFx((a.x + b.x) / 2, GROUND - 90, "#d7cfff", 12, 7);
  }

  function applyThrowDamage(attacker, defender) {
    const dmg = attacker.char.throwDamage || 14;
    defender.health = Math.max(0, defender.health - dmg);
    defender.comboTaken += 1;
    attacker.combo += 1;
    world.lastHit = {
      attacker: attacker.slot,
      kind: "throw",
      move: attacker.char.throwName || "Throw",
      combo: attacker.combo,
      armor: attacker.armor > 0,
      hype: attacker.hype > 0,
      heal: attacker.usedHeal,
      rewind: attacker.usedRewind,
    };
    world.hitstop = 8;
    world.flash = 6;
    spawnFx(defender.x, defender.y - 80, "#ffd36a", 14, 8);
    global.StreamerFightAudio.hit();
    if (defender.health <= 0) global.StreamerFightAudio.ko();
  }

  function applyHit(attacker, defender, blocked, moveOverride) {
    const move = moveOverride || attacker.attack;
    if (move && move.grab && attacker && attacker.state === "grab") {
      if (defender.state === "grab") {
        techThrow(attacker, defender);
        return;
      }
      startThrow(attacker, defender);
      return;
    }
    if (attacker) {
      attacker.attackHit = !(move.hits && attacker.hitCount + 1 < move.hits);
      attacker.hitCount = (attacker.hitCount || 0) + 1;
      if (move.hits && attacker.hitCount < move.hits) attacker.attackHit = false;
      if (!blocked) attacker.cancel = Math.max(CANCEL, (move.recovery || 12) + 8);
      else attacker.cancel = Math.max(attacker.cancel, 12);
    }
    const dir = attacker ? attacker.facing : defender.facing * -1;
    if (defender.counter > 0 && !blocked) {
      defender.counter = 0;
      defender.state = "idle";
      defender.lastMove = defender.char.special.name;
      if (attacker) {
        applyHit(defender, attacker, false, defender.char.special);
        world.lastHit = {
          attacker: defender.slot,
          kind: "counter",
          move: defender.char.special.name,
          combo: 1,
          armor: false,
          hype: false,
          heal: defender.usedHeal,
          rewind: defender.usedRewind,
        };
      }
      return;
    }
    if (blocked && !(move.grab || (move.overhead && defender.crouching))) {
      const chip = Math.max(1, Math.round(move.damage * 0.16));
      defender.health = Math.max(0, defender.health - chip);
      defender.state = "blockstun";
      defender.timer = 11;
      defender.vx = dir * 3.1;
      defender.blocking = true;
      world.hitstop = 3;
      global.StreamerFightAudio.block();
      return;
    }
    if (defender.armor > 0) {
      defender.health = Math.max(0, defender.health - Math.round(move.damage * 0.35));
      defender.hitFlash = 6;
      world.hitstop = 2;
      global.StreamerFightAudio.hit();
      return;
    }
    defender.health = Math.max(0, defender.health - move.damage);
    defender.state = defender.health <= 0 ? "dizzy" : "hitstun";
    defender.timer = defender.health <= 0 ? 999 : move.stun;
    defender.dizzy = defender.health <= 0 ? 999 : 0;
    defender.vx = dir * (move.knock / defender.char.weight);
    defender.vy = move.launch ? -8.5 : defender.onGround ? -2.6 : defender.vy - 1.8;
    if (move.launch) defender.onGround = false;
    defender.hitFlash = 9;
    defender.comboTaken += 1;
    defender.blocking = false;
    defender.attack = null;
    defender.crouching = false;
    if (attacker && attacker.combo != null) attacker.combo = (attacker.combo || 0) + 1;
    world.hitstop = move.damage >= 14 ? 7 : 4;
    if (attacker && attacker.char.abilityId === "hype") attacker.hype = 160;
    if (attacker) {
      world.lastHit = {
        attacker: attacker.slot,
        kind: move.projectile ? "projectile" : move.trap ? "trap" : attacker.attackKind || "attack",
        move: move.name,
        combo: attacker.combo || 1,
        armor: attacker.armor > 0,
        hype: attacker.hype > 0,
        heal: attacker.usedHeal,
        rewind: attacker.usedRewind,
        overhead: !!move.overhead,
      };
    }
    spawnFx(defender.x, defender.y - 100, "#ffd36a", 8, 6);
    global.StreamerFightAudio.hit();
    if (defender.health <= 0) global.StreamerFightAudio.ko();
  }

  function brutalityReady(attacker, defender) {
    const b = attacker.char.brutality;
    const hit = world.lastHit;
    if (!b || !hit || hit.attacker !== attacker.slot) return false;
    if (defender.health > 0) return false;
    if ((hit.combo || 0) < (b.combo || 1)) return false;
    if (b.when === "special") return hit.kind === "special" || hit.kind === "combo" || hit.move === attacker.char.special.name;
    if (b.when === "projectile") return hit.kind === "projectile" || hit.move === attacker.char.special.name;
    if (b.when === "trap") return hit.kind === "trap" || hit.move === attacker.char.special.name;
    if (b.when === "throw") return hit.kind === "throw";
    if (b.when === "counter") return hit.kind === "counter";
    if (b.when === "armor") return hit.armor || attacker.armor > 0;
    if (b.when === "hype") return hit.hype || attacker.hype > 0;
    if (b.when === "heal") return attacker.usedHeal;
    if (b.when === "rewind") return attacker.usedRewind;
    if (b.when === "overhead") return hit.overhead || hit.move === attacker.char.special.name;
    return hit.combo >= (b.combo || 3);
  }

  function throwGap(f, opponent) {
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.pairGap) return Rig.pairGap(f, opponent);
    return 220;
  }

  function holdGap(f, opponent) {
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.holdGap) return Rig.holdGap(f, opponent);
    return 118;
  }

  function syncGrip(grabber, victim, close, reach) {
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.setGrip) Rig.setGrip(grabber, victim, close, reach);
  }

  function dropGrip(f) {
    const Rig = global.StreamerFightRig;
    if (Rig && Rig.clearGrip) Rig.clearGrip(f);
    else if (f) f.gripOn = false;
  }

  function grabReach(f, opponent) {
    return Math.max(GRAB_RANGE + 8, holdGap(f, opponent) + 36);
  }

  function spaceGrab(attacker, defender) {
    if (!attacker || !defender) return;
    if (defender.state === "ko" || defender.state === "cinematic") return;
    const gap = holdGap(attacker, defender);
    if (Math.abs(defender.x - attacker.x) + 1 < gap) {
      placeThrown(attacker, defender, gap);
    }
    defender.facing = -attacker.facing;
    defender.lift = 0;
    defender.throwTilt = 0;
    const move = attacker.attack;
    const u = move ? Math.min(1, attacker.timer / Math.max(1, move.startup + 1)) : 1;
    syncGrip(attacker, defender, 0.2 + u * 0.45, 0.35 + u * 0.65);
  }

  function placeThrown(f, opponent, dist) {
    opponent.x = f.x + f.facing * dist;
    clampStage(opponent);
    if (Math.abs(opponent.x - f.x) + 1 < dist) {
      f.x = opponent.x - f.facing * dist;
      clampStage(f);
      opponent.x = f.x + f.facing * dist;
      clampStage(opponent);
    }
  }

  function updateThrow(f, opponent) {
    f.timer += 1;
    f.throwTimer -= 1;
    if (f.state === "throwing") {
      const t = f.timer;
      if (opponent) {
        opponent.y = GROUND;
        opponent.facing = -f.facing;
        opponent.spin = 0;
        opponent.throwTilt = 0;
        const gap = holdGap(f, opponent);
        if (t < 16) {
          const resist = Math.sin(t * 0.85) * 5;
          placeThrown(f, opponent, gap + resist);
          opponent.lift = 0;
          syncGrip(f, opponent, 1, 1);
        } else if (t < 28) {
          const p = (t - 16) / 12;
          placeThrown(f, opponent, gap + p * 10);
          opponent.lift = 10 + Math.sin(p * Math.PI) * 42;
          syncGrip(f, opponent, 1, 1);
        } else if (t < 34) {
          const p = (t - 28) / 6;
          placeThrown(f, opponent, gap + 16 + p * 150);
          opponent.lift = 28 + Math.sin(p * Math.PI) * 36;
          syncGrip(f, opponent, Math.max(0, 1 - p), 1);
        } else {
          const p = Math.min(1, (t - 34) / 8);
          placeThrown(f, opponent, gap + 166 + p * 36);
          opponent.lift = Math.max(0, 22 * (1 - p));
          dropGrip(f);
        }
      }
      if (t === 34 && opponent) applyThrowDamage(f, opponent);
      if (f.throwTimer <= 0) {
        f.state = "idle";
        f.attack = null;
        f.throwPartner = null;
        dropGrip(f);
        if (opponent) {
          opponent.lift = 0;
          opponent.spin = 0;
          opponent.throwTilt = 0;
          opponent.throwPartner = null;
          if (opponent.health <= 0) {
            opponent.state = "dizzy";
            opponent.dizzy = 999;
          } else {
            opponent.state = "hitstun";
            opponent.timer = 18;
            opponent.vx = f.facing * ((f.char.throwKnock || 12) / opponent.char.weight);
            opponent.vy = -3.2;
            opponent.onGround = false;
          }
        }
      }
    }
    clampStage(f);
  }

  function updateFighter(f, input, opponent) {
    if (f.hitFlash > 0) f.hitFlash -= 1;
    if (f.cooldown > 0) f.cooldown -= 1;
    if (f.armor > 0) f.armor -= 1;
    if (f.counter > 0) f.counter -= 1;
    if (f.invuln > 0) f.invuln -= 1;
    if (f.hype > 0) f.hype -= 1;
    if (f.landLag > 0) f.landLag -= 1;
    if (f.cancel > 0) f.cancel -= 1;
    if (f.health <= 0 && f.state !== "thrown" && f.state !== "cinematic" && f.state !== "ko" && f.state !== "throwing") {
      f.state = "dizzy";
      f.dizzy = 999;
    }

    recordInput(f, input || global.StreamerFightInput.empty());

    if (f.state === "cinematic") {
      f.timer += 1;
      f.cinematic = f.timer;
      clampStage(f);
      return;
    }

    if (f.state === "ko") {
      f.vx *= 0.88;
      f.vy += GRAVITY;
      f.y += f.vy;
      f.x += f.vx;
      if (f.y >= GROUND) {
        f.y = GROUND;
        f.vy = 0;
        f.onGround = true;
      }
      clampStage(f);
      return;
    }

    if (f.state === "dizzy") {
      f.vx *= 0.86;
      f.vy += GRAVITY;
      f.y += f.vy;
      f.x += f.vx;
      if (f.y >= GROUND) {
        f.y = GROUND;
        f.vy = 0;
        f.onGround = true;
      }
      f.pose += 0.12;
      clampStage(f);
      face(f, opponent);
      return;
    }

    if (f.state === "thrown") {
      f.timer += 1;
      if (opponent && opponent.state === "throwing") {
        f.facing = -opponent.facing;
      }
      clampStage(f);
      return;
    }

    if (f.state === "throwing") {
      updateThrow(f, opponent);
      return;
    }

    const speed = f.char.speed * (f.hype > 0 ? 1.28 : 1);

    if (f.state === "hitstun" || f.state === "blockstun") {
      f.timer -= 1;
      f.vx *= 0.84;
      f.vy += GRAVITY;
      f.y += f.vy;
      f.x += f.vx;
      if (f.y >= GROUND) {
        f.y = GROUND;
        f.vy = 0;
        f.onGround = true;
      }
      clampStage(f);
      if (f.timer <= 0) {
        f.state = "idle";
        f.comboTaken = 0;
        if (opponent) opponent.combo = 0;
      }
      face(f, opponent);
      return;
    }

    if (f.state === "attack" || f.state === "special" || f.state === "grab") {
      if (inCancel(f) || (f.cancel > 0 && f.attackHit)) {
        const spec = peekBuffer(f, "special");
        if (spec && f.char.comboSpecial) {
          consumeBuffer(f, "special");
          startMove(f, f.char.comboSpecial, "combo");
          f.stringStep = 0;
          return;
        }
        const seq = f.char.combo || [];
        const next = seq[f.stringStep];
        if (next && peekBuffer(f, next) && tryString(f, next)) return;
      }
      f.timer += 1;
      const move = f.attack;
      const total = move.startup + move.active + move.recovery;
      if (move.dash && f.timer < move.startup + move.active) f.vx = f.facing * move.dash;
      if (move.heal && f.timer === move.startup) {
        f.health = Math.min(f.maxHealth, f.health + move.heal);
        f.usedHeal = true;
      }
      if (move.projectile && f.timer === move.startup) spawnProjectile(f, move);
      if (move.trap && f.timer === move.startup) spawnTrap(f, move);
      f.vy += GRAVITY;
      f.y += f.vy;
      if (f.y >= GROUND) {
        f.y = GROUND;
        f.vy = 0;
        f.onGround = true;
      }
      f.x += f.vx;
      f.vx *= 0.82;
      clampStage(f);
      if (f.state === "grab" && opponent) spaceGrab(f, opponent);
      if (f.timer >= total) {
        f.state = "idle";
        f.attack = null;
        f.attackKind = null;
        f.stringStep = 0;
        dropGrip(f);
      }
      return;
    }

    if (f.state === "jump" || !f.onGround) {
      if (input.left) f.vx += (-speed * 0.9 - f.vx) * 0.18;
      else if (input.right) f.vx += (speed * 0.9 - f.vx) * 0.18;
      else f.vx *= 0.98;
      if (input.light) startAttack(f, "light");
      else if (input.heavy) startAttack(f, "heavy");
      else if (input.special) startMove(f, resolveSpecial(f, { crouch: input.crouch, forward: f.facing > 0 ? input.right : input.left, back: f.facing > 0 ? input.left : input.right }), "special");
    } else if (canAct(f)) {
      f.blocking = !!input.block && f.onGround;
      f.crouching = !!input.crouch && f.onGround && !f.blocking;
      const grabBuf = peekBuffer(f, "grab") || (input.grab ? { buttons: ["grab"] } : null);
      const specBuf = peekBuffer(f, "special");
      const lightBuf = peekBuffer(f, "light");
      const heavyBuf = peekBuffer(f, "heavy");

      if (f.blocking) {
        f.state = "block";
        f.vx *= 0.6;
      } else if (grabBuf) {
        consumeBuffer(f, "grab");
        startMove(f, f.char.grab, "grab");
        spaceGrab(f, opponent);
      } else if (specBuf || input.special) {
        const buf = specBuf || {
          crouch: input.crouch,
          forward: f.facing > 0 ? input.right : input.left,
          back: f.facing > 0 ? input.left : input.right,
        };
        consumeBuffer(f, "special");
        startMove(f, resolveSpecial(f, buf), "special");
      } else if (lightBuf || input.light) {
        consumeBuffer(f, "light");
        beginString(f, "light");
        startAttack(f, "light");
      } else if (heavyBuf || input.heavy) {
        consumeBuffer(f, "heavy");
        beginString(f, "heavy");
        startAttack(f, "heavy");
      } else if (input.jump && f.onGround) {
        f.vy = -f.char.jump;
        f.onGround = false;
        f.state = "jump";
        f.crouching = false;
        spawnDust(f.x, f.y);
        global.StreamerFightAudio.jump();
      } else if (f.crouching) {
        f.state = "crouch";
        f.vx *= 0.55;
      } else if (input.left || input.right) {
        const target = input.left ? -speed : speed;
        f.vx += (target - f.vx) * 0.28;
        f.state = "walk";
      } else {
        f.vx *= 0.62;
        if (Math.abs(f.vx) < 0.15) f.vx = 0;
        f.state = "idle";
      }
    }

    const wasAir = !f.onGround;
    f.vy += GRAVITY;
    f.x += f.vx;
    f.y += f.vy;
    if (f.y >= GROUND) {
      f.y = GROUND;
      f.vy = 0;
      if (wasAir) {
        f.onGround = true;
        f.landLag = 4;
        spawnDust(f.x, f.y);
        if (f.state === "jump") f.state = "idle";
      }
    } else {
      f.onGround = false;
      if (f.state !== "attack" && f.state !== "special" && f.state !== "grab") f.state = "jump";
    }
    clampStage(f);
    if (f.state !== "attack" && f.state !== "special" && f.state !== "grab") face(f, opponent);
    f.pose += f.state === "walk" ? 0.28 : 0.08;
  }

  function spawnProjectile(f, move) {
    const delay = move.projectile === "delay";
    world.projectiles.push({
      owner: f.slot,
      x: f.x + f.facing * 36,
      y: f.y - 96,
      vx: delay ? f.facing * 1.2 : f.facing * 7.2,
      delay: delay ? 28 : 0,
      w: delay ? 22 : 34,
      h: delay ? 22 : 26,
      damage: move.damage,
      knock: move.knock,
      stun: move.stun,
      life: 90,
      color: f.char.color,
      facing: f.facing,
      kind: move.projectile,
      name: move.name,
    });
  }

  function spawnTrap(f, move) {
    world.traps.push({
      owner: f.slot,
      x: f.x + f.facing * 70,
      y: GROUND - 16,
      w: 46,
      h: 16,
      damage: move.damage,
      knock: move.knock,
      stun: move.stun,
      life: 240,
      color: f.char.color,
      name: move.name,
    });
  }

  function updateWorld(p1, p2) {
    if (world.flash > 0) world.flash -= 1;
    for (const d of world.dust) {
      d.x += d.vx;
      d.y += d.vy;
      d.life -= 1;
    }
    world.dust = world.dust.filter((d) => d.life > 0);
    for (const p of world.fx) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life -= 1;
    }
    world.fx = world.fx.filter((p) => p.life > 0);

    for (const p of world.projectiles) {
      if (p.delay > 0) {
        p.delay -= 1;
        if (p.delay === 0) p.vx = p.facing * 9.4;
      }
      p.x += p.vx;
      p.life -= 1;
      const target = p.owner === 1 ? p2 : p1;
      const owner = p.owner === 1 ? p1 : p2;
      const box = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
      if (target.invuln <= 0 && target.state !== "dizzy" && target.state !== "ko" && overlaps(box, hurtbox(target))) {
        const blocked = target.blocking && target.onGround;
        applyHit(owner, target, blocked, p);
        p.life = 0;
      }
    }
    world.projectiles = world.projectiles.filter((p) => p.life > 0 && p.x > 40 && p.x < 1240);

    for (const trap of world.traps) {
      trap.life -= 1;
      const target = trap.owner === 1 ? p2 : p1;
      const owner = trap.owner === 1 ? p1 : p2;
      const box = { x: trap.x - trap.w / 2, y: trap.y, w: trap.w, h: trap.h };
      if (target.onGround && target.invuln <= 0 && target.state !== "dizzy" && overlaps(box, hurtbox(target))) {
        applyHit(owner, target, false, trap);
        trap.life = 0;
      }
    }
    world.traps = world.traps.filter((t) => t.life > 0);
  }

  function clampStage(f) {
    const half = f.w / 2;
    if (f.x < LEFT_WALL + half) f.x = LEFT_WALL + half;
    if (f.x > RIGHT_WALL - half) f.x = RIGHT_WALL - half;
  }

  function face(f, opponent) {
    if (!opponent) return;
    f.facing = opponent.x >= f.x ? 1 : -1;
  }

  function separate(a, b) {
    if (a.invuln > 0 || b.invuln > 0) return;
    if (
      a.state === "throwing" ||
      b.state === "throwing" ||
      a.state === "thrown" ||
      b.state === "thrown" ||
      a.state === "grab" ||
      b.state === "grab" ||
      a.state === "cinematic" ||
      b.state === "cinematic"
    ) {
      return;
    }
    const minDist = (a.w + b.w) / 2 - 8;
    const dx = b.x - a.x;
    const dist = Math.abs(dx);
    if (dist < minDist && dist > 0.01) {
      const push = (minDist - dist) / 2;
      const dir = dx > 0 ? 1 : -1;
      a.x -= dir * push;
      b.x += dir * push;
      clampStage(a);
      clampStage(b);
    }
  }

  function resolveHits(a, b) {
    tryHit(a, b);
    tryHit(b, a);
  }

  function tryHit(attacker, defender) {
    if (defender.state === "ko" || defender.state === "dizzy" || defender.state === "thrown" || defender.invuln > 0) return;
    if (attacker.state === "throwing" || attacker.state === "thrown") return;
    const box = attackBox(attacker);
    if (!box) return;
    const move = attacker.attack;
    if (attacker.attackHit && !(move.hits && attacker.hitCount < move.hits)) return;
    if (move.hits) {
      const window = Math.floor(move.active / move.hits);
      const local = attacker.timer - move.startup;
      if (local % Math.max(1, window) !== 0) return;
    }
    if (!overlaps(box, hurtbox(defender))) return;
    if (move.grab) {
      if (Math.abs(defender.x - attacker.x) > grabReach(attacker, defender)) return;
      if (defender.state === "grab") {
        techThrow(attacker, defender);
        return;
      }
      startThrow(attacker, defender);
      return;
    }
    const facingAttacker =
      (defender.facing > 0 && attacker.x > defender.x) ||
      (defender.facing < 0 && attacker.x < defender.x);
    let blocked =
      defender.blocking &&
      defender.onGround &&
      facingAttacker &&
      defender.state !== "hitstun";
    if (move.overhead && defender.crouching) blocked = false;
    applyHit(attacker, defender, blocked);
  }

  global.StreamerFightFighter = {
    GROUND,
    SCALE,
    world,
    resetWorld,
    createFighter,
    updateFighter,
    updateWorld,
    resolveHits,
    separate,
    hurtbox,
    attackBox,
    matchesFatality,
    brutalityReady,
    spawnFx,
    startMove,
    bufferInput: recordInput,
  };
})(window);
