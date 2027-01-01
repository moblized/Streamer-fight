(function (global) {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || "square";
    osc.frequency.value = freq;
    g.gain.value = gain == null ? 0.04 : gain;
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.stop(ac.currentTime + dur);
  }

  global.StreamerFightAudio = {
    unlock: ensure,
    select() {
      tone(520, 0.08, "square", 0.03);
    },
    confirm() {
      tone(660, 0.1, "square", 0.04);
      setTimeout(() => tone(880, 0.12, "square", 0.035), 70);
    },
    light() {
      tone(240, 0.06, "square", 0.035);
    },
    heavy() {
      tone(140, 0.1, "sawtooth", 0.045);
    },
    hit() {
      tone(180, 0.08, "square", 0.05);
    },
    block() {
      tone(420, 0.05, "triangle", 0.03);
    },
    ko() {
      tone(110, 0.35, "sawtooth", 0.05);
    },
    jump() {
      tone(360, 0.07, "triangle", 0.025);
    },
    special() {
      tone(300, 0.08, "sawtooth", 0.04);
      setTimeout(() => tone(520, 0.1, "square", 0.03), 40);
    },
    land() {
      tone(90, 0.05, "triangle", 0.02);
    },
  };
})(window);
