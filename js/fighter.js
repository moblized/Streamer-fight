(function (global) {
  const GROUND = 560;
  const LEFT_WALL = 70;
  const RIGHT_WALL = 1210;
  const GRAVITY = 0.58;
  const SCALE = 1.55;

  const world = {
    projectiles: [],
    traps: [],
    hitstop: 0,
    dust: [],
  };

  function resetWorld() {
    world.projectiles = [];
    world.traps = [];
    world.hitstop = 0;
    world.dust = [];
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
      cooldown: 0,
      armor: 0,
      counter: 0,
      invuln: 0,
      hype: 0,
      landLag: 0,
      pose: 0,
    };
  }

  function hurtbox(f) {
    const h = f.crouching ? f.h * 0.66 : f.h;
    return { x: f.x - f.w / 2, y: f.y - h, w: f.w, h };
  }

  function attackBox(f) {
    if (!f.attack || (f.state !== "attack" && f.state !== "special")) return null;
    const move = f.attack;
    if (move.projectile || move.trap || move.heal || move.rewind || move.counter) return null;
    const activeStart = move.startup;
    const activeEnd = move.startup + move.active;
    if (f.timer < activeStart || f.timer >= activeEnd) return null;
    const reach = move.reach;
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
    return { x, y, w: reach, h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function canAct(f) {
    return (
      (f.state === "idle" || f.state === "walk" || f.state === "crouch" || f.state === "block") &&
      f.landLag <= 0
    );
  }

  function startAttack(f, kind) {
    const move = kind === "special" ? f.char.special : kind === "heavy" ? f.char.heavy : f.char.light;
    if (kind === "special" && f.cooldown > 0) return;
    f.state = kind === "special" ? "special" : "attack";
    f.attack = move;
    f.attackKind = kind;
    f.timer = 0;
    f.attackHit = false;
    f.hitCount = 0;
    f.vx *= 0.35;
    f.blocking = false;
    f.crouching = false;
    if (kind === "special") {
      f.cooldown = move.cooldown || 120;
      if (move.armor) f.armor = move.armor;
      if (move.counter) f.counter = move.active + move.startup;
      if (move.rewind) {
        f.invuln = 14;
        f.vx = -f.facing * 9.5;
      }
      if (move.blink) f.x += f.facing * move.blink;
      if (move.dash) f.vx = f.facing * move.dash;
      if (move.phase) f.invuln = 12;
      if (move.hype) f.hype = 180;
      global.StreamerFightAudio.special();
    } else if (kind === "heavy") {
      global.StreamerFightAudio.heavy();
    } else {
      global.StreamerFightAudio.light();
    }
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

  function applyHit(attacker, defender, blocked, moveOverride) {
    const move = moveOverride || attacker.attack;
    if (attacker) {
      attacker.attackHit = !(move.hits && attacker.hitCount + 1 < move.hits);
      attacker.hitCount = (attacker.hitCount || 0) + 1;
      if (move.hits && attacker.hitCount < move.hits) attacker.attackHit = false;
    }
    const dir = attacker ? attacker.facing : defender.facing * -1;
    if (defender.counter > 0 && !blocked) {
      defender.counter = 0;
      defender.state = "idle";
      if (attacker) {
        applyHit(defender, attacker, false, defender.char.special);
      }
      return;
    }
    if (blocked && !(move.grab || move.overhead && defender.crouching)) {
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
    defender.state = defender.health <= 0 ? "ko" : "hitstun";
    defender.timer = defender.health <= 0 ? 46 : move.stun;
    defender.vx = dir * (move.knock / defender.char.weight);
    defender.vy = move.launch ? -8.5 : defender.onGround ? -2.6 : defender.vy - 1.8;
    if (move.launch) defender.onGround = false;
    defender.hitFlash = 9;
    defender.comboTaken += 1;
    defender.blocking = false;
    defender.attack = null;
    defender.crouching = false;
    world.hitstop = move.damage >= 14 ? 7 : 4;
    if (attacker && attacker.char.abilityId === "hype") attacker.hype = 160;
    global.StreamerFightAudio.hit();
    if (defender.health <= 0) global.StreamerFightAudio.ko();
  }

  function updateFighter(f, input, opponent) {
    if (f.hitFlash > 0) f.hitFlash -= 1;
    if (f.cooldown > 0) f.cooldown -= 1;
    if (f.armor > 0) f.armor -= 1;
    if (f.counter > 0) f.counter -= 1;
    if (f.invuln > 0) f.invuln -= 1;
    if (f.hype > 0) f.hype -= 1;
    if (f.landLag > 0) f.landLag -= 1;
    if (f.health <= 0) f.state = "ko";

    const speed = f.char.speed * (f.hype > 0 ? 1.28 : 1);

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
      }
      face(f, opponent);
      return;
    }

    if (f.state === "attack" || f.state === "special") {
      f.timer += 1;
      const move = f.attack;
      const total = move.startup + move.active + move.recovery;
      if (move.dash && f.timer < move.startup + move.active) f.vx = f.facing * move.dash;
      if (move.heal && f.timer === move.startup) {
        f.health = Math.min(f.maxHealth, f.health + move.heal);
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
      if (f.timer >= total) {
        f.state = "idle";
        f.attack = null;
        f.attackKind = null;
      }
      return;
    }

    if (f.state === "jump" || !f.onGround) {
      if (input.left) f.vx += (-speed * 0.9 - f.vx) * 0.18;
      else if (input.right) f.vx += (speed * 0.9 - f.vx) * 0.18;
      else f.vx *= 0.98;
      if (input.light) startAttack(f, "light");
      else if (input.heavy) startAttack(f, "heavy");
      else if (input.special) startAttack(f, "special");
    } else if (canAct(f)) {
      f.blocking = !!input.block && f.onGround;
      f.crouching = !!input.crouch && f.onGround && !f.blocking;

      if (f.blocking) {
        f.state = "block";
        f.vx *= 0.6;
      } else if (input.special) {
        startAttack(f, "special");
      } else if (input.light) {
        startAttack(f, "light");
      } else if (input.heavy) {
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
      if (f.state !== "attack" && f.state !== "special") f.state = "jump";
    }
    clampStage(f);
    if (f.state !== "attack" && f.state !== "special") face(f, opponent);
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
    });
  }

  function updateWorld(p1, p2) {
    for (const d of world.dust) {
      d.x += d.vx;
      d.y += d.vy;
      d.life -= 1;
    }
    world.dust = world.dust.filter((d) => d.life > 0);

    for (const p of world.projectiles) {
      if (p.delay > 0) {
        p.delay -= 1;
        if (p.delay === 0) p.vx = p.facing * 9.4;
      }
      p.x += p.vx;
      p.life -= 1;
      const target = p.owner === 1 ? p2 : p1;
      const box = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
      if (target.invuln <= 0 && overlaps(box, hurtbox(target))) {
        const blocked = target.blocking && target.onGround;
        applyHit({ facing: p.facing, attack: p, hitCount: 0, char: { abilityId: "" } }, target, blocked, p);
        p.life = 0;
      }
    }
    world.projectiles = world.projectiles.filter((p) => p.life > 0 && p.x > 40 && p.x < 1240);

    for (const trap of world.traps) {
      trap.life -= 1;
      const target = trap.owner === 1 ? p2 : p1;
      const box = { x: trap.x - trap.w / 2, y: trap.y, w: trap.w, h: trap.h };
      if (target.onGround && target.invuln <= 0 && overlaps(box, hurtbox(target))) {
        applyHit({ facing: target.x >= trap.x ? 1 : -1, attack: trap, hitCount: 0, char: { abilityId: "" } }, target, false, trap);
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
    if (defender.state === "ko" || defender.invuln > 0) return;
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
    const facingAttacker =
      (defender.facing > 0 && attacker.x > defender.x) ||
      (defender.facing < 0 && attacker.x < defender.x);
    let blocked =
      defender.blocking &&
      defender.onGround &&
      facingAttacker &&
      defender.state !== "hitstun";
    if (move.grab) blocked = false;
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
  };
})(window);
