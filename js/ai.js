(function (global) {
  function createBrain() {
    return { cooldown: 18, blockHold: 0, jumpWait: 40 };
  }

  function think(brain, cpu, player) {
    const input = global.StreamerFightInput.empty();
    const dist = Math.abs(player.x - cpu.x);
    brain.cooldown = Math.max(0, brain.cooldown - 1);
    brain.jumpWait = Math.max(0, brain.jumpWait - 1);
    brain.blockHold = Math.max(0, brain.blockHold - 1);

    const playerAttacking = player.state === "attack";
    if (playerAttacking && dist < 230 && (brain.blockHold > 0 || Math.random() < 0.08)) {
      brain.blockHold = 10;
      input.block = true;
      return input;
    }

    if (cpu.health < cpu.maxHealth * 0.28 && dist < 150 && Math.random() < 0.04) {
      input.block = true;
      return input;
    }

    if (dist > 175) {
      if (cpu.x < player.x) input.right = true;
      else input.left = true;
      if (brain.jumpWait === 0 && Math.random() < 0.03) {
        input.jump = true;
        brain.jumpWait = 50;
      }
    } else if (dist < 96) {
      if (cpu.x < player.x) input.left = true;
      else input.right = true;
    }

    if (brain.cooldown === 0 && dist < 168 && cpu.onGround) {
      if (Math.random() < 0.62) input.light = true;
      else input.heavy = true;
      brain.cooldown = 16 + Math.floor(Math.random() * 18);
    }

    return input;
  }

  global.StreamerFightAI = { createBrain, think };
})(window);
