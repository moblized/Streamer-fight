(function (global) {
  const down = new Set();
  const pressed = new Set();

  const GAME_KEYS = new Set([
    "KeyA",
    "KeyD",
    "KeyW",
    "KeyS",
    "KeyJ",
    "KeyK",
    "KeyL",
    "KeyH",
    "KeyG",
    "ShiftLeft",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Numpad1",
    "Numpad2",
    "Numpad3",
    "Numpad4",
    "Numpad5",
    "KeyU",
    "KeyI",
    "KeyO",
    "KeyP",
    "KeyY",
    "Digit1",
    "Digit2",
    "Enter",
    "Escape",
    "Space",
  ]);

  window.addEventListener("keydown", (e) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    down.delete(e.code);
  });

  function isDown(code) {
    return down.has(code);
  }

  function wasPressed(code) {
    return pressed.has(code);
  }

  function endFrame() {
    pressed.clear();
  }

  function p1() {
    return {
      left: isDown("KeyA"),
      right: isDown("KeyD"),
      jump: wasPressed("KeyW"),
      crouch: isDown("KeyS"),
      light: wasPressed("KeyJ"),
      heavy: wasPressed("KeyK"),
      special: wasPressed("KeyH"),
      grab: wasPressed("KeyG"),
      block: isDown("KeyL") || isDown("ShiftLeft"),
    };
  }

  function p2() {
    return {
      left: isDown("ArrowLeft"),
      right: isDown("ArrowRight"),
      jump: wasPressed("ArrowUp"),
      crouch: isDown("ArrowDown"),
      light: wasPressed("Numpad1") || wasPressed("KeyU"),
      heavy: wasPressed("Numpad2") || wasPressed("KeyI"),
      special: wasPressed("Numpad4") || wasPressed("KeyP"),
      grab: wasPressed("Numpad5") || wasPressed("KeyY"),
      block: isDown("Numpad3") || isDown("KeyO"),
    };
  }

  global.StreamerFightInput = {
    isDown,
    wasPressed,
    endFrame,
    p1,
    p2,
    empty() {
      return {
        left: false,
        right: false,
        jump: false,
        crouch: false,
        light: false,
        heavy: false,
        special: false,
        grab: false,
        block: false,
      };
    },
  };
})(window);
