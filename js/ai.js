(function (global) {
  function createBrain() {
    return { cooldown: 18, blockHold: 0, jumpWait: 40, specialWait: 50 };
  }

  function think(brain, cpu, player) {
    const input = global.StreamerFightInput.empty();
    const dist = Math.abs(player.x - cpu.x);
    brain.cooldown = Math.max(0, brain.cooldown - 1);
    brain.jumpWait = Math.max(0, brain.jumpWait - 1);
    brain.blockHold = Math.max(0, brain.blockHold - 1);
    brain.specialWait = Math.max(0, brain.specialWait - 1);

    const playerAttacking = player.state === "attack" || player.state === "special";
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

    if (brain.specialWait === 0 && cpu.cooldown === 0 && dist < 170 && cpu.onGround && Math.random() < 0.35) {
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
