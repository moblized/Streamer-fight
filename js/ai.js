(function (global) {
  function createBrain() {
    return {
      cooldown: 18,
      blockHold: 0,
      jumpWait: 40,
      specialWait: 50,
      grabWait: 40,
      stringWait: 0,
      finishStep: 0,
      finishWait: 8,
    };
  }

  function think(brain, cpu, player, match) {
    const input = global.StreamerFightInput.empty();
    const dist = Math.abs(player.x - cpu.x);
    brain.cooldown = Math.max(0, brain.cooldown - 1);
    brain.jumpWait = Math.max(0, brain.jumpWait - 1);
    brain.blockHold = Math.max(0, brain.blockHold - 1);
    brain.specialWait = Math.max(0, brain.specialWait - 1);
    brain.grabWait = Math.max(0, brain.grabWait - 1);
    brain.stringWait = Math.max(0, brain.stringWait - 1);
    brain.finishWait = Math.max(0, brain.finishWait - 1);

    if (match && match.finish > 0 && match.finishWho === cpu.slot) {
      const seq = cpu.char.fatality.input;
      if (brain.finishWait === 0 && brain.finishStep < seq.length) {
        const token = seq[brain.finishStep];
        if (token === "down") input.crouch = true;
        else if (token === "forward") {
          if (cpu.facing > 0) input.right = true;
          else input.left = true;
        } else if (token === "back") {
          if (cpu.facing > 0) input.left = true;
          else input.right = true;
        } else if (token === "light") input.light = true;
        else if (token === "heavy") input.heavy = true;
        else if (token === "special") input.special = true;
        brain.finishStep += 1;
        brain.finishWait = 8;
      }
      return input;
    }

    if (cpu.state === "attack" || cpu.state === "special") {
      const seq = cpu.char.combo || [];
      if (cpu.cancel > 0 && cpu.attackHit && brain.stringWait === 0) {
        const next = seq[cpu.stringStep];
        if (next === "light") input.light = true;
        else if (next === "heavy") input.heavy = true;
        else if (Math.random() < 0.55) input.special = true;
        brain.stringWait = 6;
        return input;
      }
    }

    const playerAttacking = player.state === "attack" || player.state === "special" || player.state === "grab";
    if (playerAttacking && dist < 220 && (brain.blockHold > 0 || Math.random() < 0.1)) {
      brain.blockHold = 12;
      input.block = true;
      return input;
    }

    if (cpu.char.abilityId === "mend" && cpu.health < cpu.maxHealth * 0.55 && dist > 180 && cpu.cooldown === 0) {
      input.special = true;
      return input;
    }

    if (dist > 190) {
      if (cpu.x < player.x) input.right = true;
      else input.left = true;
      if (cpu.char.abilityId === "wave" || cpu.char.abilityId === "delayzap" || cpu.char.abilityId === "trap") {
        if (brain.specialWait === 0 && cpu.cooldown === 0) {
          input.special = true;
          brain.specialWait = 70;
          return input;
        }
      }
      if (brain.jumpWait === 0 && Math.random() < 0.025) {
        input.jump = true;
        brain.jumpWait = 50;
      }
    } else if (dist < 100) {
      if (cpu.x < player.x) input.left = true;
      else input.right = true;
    }

    if (brain.grabWait === 0 && dist < 72 && cpu.onGround && player.state !== "hitstun" && Math.random() < 0.22) {
      input.grab = true;
      brain.grabWait = 70;
      return input;
    }

    if (brain.specialWait === 0 && cpu.cooldown === 0 && dist < 170 && cpu.onGround && Math.random() < 0.35) {
      if (Math.random() < 0.4) {
        if (cpu.facing > 0) input.right = true;
        else input.left = true;
      }
      input.special = true;
      brain.specialWait = 64;
      return input;
    }

    if (brain.cooldown === 0 && dist < 160 && cpu.onGround) {
      if (Math.random() < 0.62) input.light = true;
      else input.heavy = true;
      brain.cooldown = 16 + Math.floor(Math.random() * 18);
    }

    return input;
  }

  global.StreamerFightAI = { createBrain, think };
})(window);
