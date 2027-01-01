(function (global) {
  const GROUND = 560;
  const LEFT_WALL = 70;
  const RIGHT_WALL = 1210;
  const GRAVITY = 0.62;
  const SCALE = 1.65;

  function createFighter(char, x, facing, slot) {
    return {
      char,
      slot,
      x,
      y: GROUND,
      vx: 0,
      vy: 0,
      facing,
      w: Math.round(54 * SCALE),
      h: Math.round(118 * SCALE),
      health: char.hp,
      maxHealth: char.hp,
      state: "idle",
      timer: 0,
      attack: null,
      attackHit: false,
      onGround: true,
      crouching: false,
      blocking: false,
      hitFlash: 0,
      comboTaken: 0,
    };
  }

  function hurtbox(f) {
    const h = f.crouching ? f.h * 0.68 : f.h;
    return { x: f.x - f.w / 2, y: f.y - h, w: f.w, h };
  }

  function attackBox(f) {
    if (!f.attack || f.state !== "attack") return null;
    const move = f.attack;
    const activeStart = move.startup;
    const activeEnd = move.startup + move.active;
    if (f.timer < activeStart || f.timer >= activeEnd) return null;
    const reach = move.reach * SCALE;
    const x = f.facing > 0 ? f.x + 10 * SCALE : f.x - 10 * SCALE - reach;
    const y = f.y - (f.crouching ? 58 : 86) * SCALE;
    return { x, y, w: reach, h: move.height * SCALE };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function canAct(f) {
    return f.state === "idle" || f.state === "walk" || f.state === "crouch" || f.state === "block";
  }

  function startAttack(f, kind) {
    const move = kind === "heavy" ? f.char.heavy : f.char.light;
    f.state = "attack";
    f.attack = move;
    f.attackKind = kind;
    f.timer = 0;
    f.attackHit = false;
    f.vx *= 0.3;
    f.blocking = false;
    if (kind === "heavy") global.StreamerFightAudio.heavy();
    else global.StreamerFightAudio.light();
  }

  function applyHit(attacker, defender, blocked) {
    const move = attacker.attack;
    attacker.attackHit = true;
    const dir = attacker.facing;
    if (blocked) {
      const chip = Math.max(1, Math.round(move.damage * 0.18));
      defender.health = Math.max(0, defender.health - chip);
      defender.state = "blockstun";
      defender.timer = 10;
      defender.vx = dir * 3.4;
      defender.blocking = true;
      global.StreamerFightAudio.block();
    } else {
      defender.health = Math.max(0, defender.health - move.damage);
      defender.state = defender.health <= 0 ? "ko" : "hitstun";
      defender.timer = defender.health <= 0 ? 40 : move.stun;
      defender.vx = dir * (move.knock / defender.char.weight);
      defender.vy = defender.onGround ? -2.2 : defender.vy - 1.5;
      defender.hitFlash = 8;
      defender.comboTaken += 1;
      defender.blocking = false;
      defender.attack = null;
      global.StreamerFightAudio.hit();
      if (defender.health <= 0) global.StreamerFightAudio.ko();
    }
  }

  function updateFighter(f, input, opponent) {
    if (f.hitFlash > 0) f.hitFlash -= 1;
    if (f.health <= 0) f.state = "ko";

    if (f.state === "ko") {
      f.vx *= 0.86;
      f.vy += GRAVITY;
      f.y += f.vy;
      if (f.y >= GROUND) {
        f.y = GROUND;
        f.vy = 0;
        f.onGround = true;
      }
      f.x += f.vx;
      clampStage(f);
      return;
    }

    if (f.state === "hitstun" || f.state === "blockstun") {
      f.timer -= 1;
      f.vx *= 0.82;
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
      }
      face(f, opponent);
      return;
    }

    if (f.state === "attack") {
      f.timer += 1;
      const total = f.attack.startup + f.attack.active + f.attack.recovery;
      f.vy += GRAVITY;
      f.y += f.vy;
      if (f.y >= GROUND) {
        f.y = GROUND;
        f.vy = 0;
        f.onGround = true;
      }
      f.x += f.vx;
      f.vx *= 0.8;
      clampStage(f);
      if (f.timer >= total) {
        f.state = "idle";
        f.attack = null;
      }
      return;
    }

    if (f.state === "jump" || !f.onGround) {
      if (input.left) f.vx = -f.char.speed * 0.92;
      else if (input.right) f.vx = f.char.speed * 0.92;
      else f.vx *= 0.96;
      if (input.light) startAttack(f, "light");
      else if (input.heavy) startAttack(f, "heavy");
    } else if (canAct(f)) {
      f.blocking = !!input.block && f.onGround;
      f.crouching = !!input.crouch && f.onGround && !f.blocking;

      if (f.blocking) {
        f.state = "block";
        f.vx = 0;
      } else if (input.light) {
        startAttack(f, "light");
      } else if (input.heavy) {
        startAttack(f, "heavy");
      } else if (input.jump && f.onGround) {
        f.vy = -f.char.jump;
        f.onGround = false;
        f.state = "jump";
        f.crouching = false;
        global.StreamerFightAudio.jump();
      } else if (f.crouching) {
        f.state = "crouch";
        f.vx = 0;
      } else {
        if (input.left) {
          f.vx = -f.char.speed;
          f.state = "walk";
        } else if (input.right) {
          f.vx = f.char.speed;
          f.state = "walk";
        } else {
          f.vx = 0;
          f.state = "idle";
        }
      }
    }

    f.vy += GRAVITY;
    f.x += f.vx;
    f.y += f.vy;
    if (f.y >= GROUND) {
      f.y = GROUND;
      f.vy = 0;
      if (!f.onGround) {
        f.onGround = true;
        if (f.state === "jump") f.state = "idle";
      }
    } else {
      f.onGround = false;
      if (f.state !== "attack") f.state = "jump";
    }
    clampStage(f);
    if (f.state !== "attack") face(f, opponent);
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
    const minDist = (a.w + b.w) / 2 - 6;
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
    if (attacker.attackHit || defender.state === "ko") return;
    const box = attackBox(attacker);
    if (!box) return;
    if (!overlaps(box, hurtbox(defender))) return;
    const facingAttacker =
      (defender.facing > 0 && attacker.x > defender.x) ||
      (defender.facing < 0 && attacker.x < defender.x);
    const blocked =
      defender.blocking &&
      defender.onGround &&
      facingAttacker &&
      defender.state !== "hitstun";
    applyHit(attacker, defender, blocked);
  }

  global.StreamerFightFighter = {
    GROUND,
    SCALE,
    createFighter,
    updateFighter,
    resolveHits,
    separate,
    hurtbox,
    attackBox,
  };
})(window);
