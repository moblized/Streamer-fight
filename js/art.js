/* Illustrated fighter sprites and studio arena. Original fictional art only. */
(function (global) {
  const IDS = [
    "grubb", "vexa", "mira", "ruckus", "nyx", "hexa", "brick", "lumen", "silt", "juno",
    "cobalt", "marrow", "pippa", "otto", "kite", "nox", "vera", "dredge", "solstice", "wisp",
  ];

  const images = {
    arena: null,
    idle: {},
    attack: {},
  };
  let pending = 1 + IDS.length * 2;
  let failed = 0;
  const tornCache = {};

  // Sprite UVs for one readable limb. Flood-fill, or a polygon when the silhouette is a robe or coat.
  const LIMBS = {
    grubb: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.12, 0.62],
        [0.40, 0.62],
        [0.42, 0.78],
        [0.40, 0.92],
        [0.38, 0.995],
        [0.10, 0.995],
        [0.10, 0.86],
        [0.12, 0.72],
      ],
    },
    vexa: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.14, 0.54],
        [0.40, 0.54],
        [0.36, 0.66],
        [0.26, 0.76],
        [0.20, 0.86],
        [0.18, 0.995],
        [0.00, 0.995],
        [0.00, 0.86],
        [0.06, 0.74],
        [0.12, 0.64],
      ],
    },
    mira: {
      kind: "arm",
      pose: "attack",
      mode: "poly",
      poly: [
        [0.47, 0.195],
        [0.56, 0.165],
        [0.68, 0.185],
        [0.80, 0.22],
        [0.90, 0.25],
        [0.955, 0.30],
        [0.95, 0.37],
        [0.88, 0.415],
        [0.76, 0.42],
        [0.64, 0.40],
        [0.54, 0.345],
        [0.465, 0.275],
      ],
      pieceSkip: "mira-rings",
    },
    ruckus: {
      kind: "arm",
      mode: "poly",
      poly: [
        [0.00, 0.16],
        [0.32, 0.16],
        [0.34, 0.34],
        [0.30, 0.50],
        [0.16, 0.54],
        [0.02, 0.46],
        [0.00, 0.30],
      ],
    },
    nyx: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.02, 0.50],
        [0.28, 0.50],
        [0.30, 0.68],
        [0.26, 0.86],
        [0.28, 0.995],
        [0.00, 0.995],
        [0.00, 0.78],
        [0.02, 0.62],
      ],
    },
    hexa: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.22, 0.62],
        [0.52, 0.62],
        [0.50, 0.84],
        [0.48, 0.99],
        [0.22, 0.99],
        [0.24, 0.84],
      ],
    },
    brick: {
      kind: "arm",
      mode: "poly",
      poly: [
        [0.00, 0.26],
        [0.30, 0.24],
        [0.32, 0.42],
        [0.28, 0.60],
        [0.16, 0.70],
        [0.00, 0.66],
      ],
    },
    lumen: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.48, 0.62],
        [0.82, 0.62],
        [0.84, 0.86],
        [0.99, 0.92],
        [0.99, 0.99],
        [0.48, 0.99],
      ],
    },
    silt: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.16, 0.60],
        [0.48, 0.60],
        [0.50, 0.78],
        [0.48, 0.90],
        [0.46, 0.995],
        [0.14, 0.995],
        [0.12, 0.82],
        [0.14, 0.70],
      ],
    },
    juno: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.04, 0.50],
        [0.32, 0.50],
        [0.34, 0.68],
        [0.30, 0.86],
        [0.32, 0.995],
        [0.00, 0.995],
        [0.00, 0.80],
        [0.02, 0.64],
      ],
    },
    cobalt: {
      kind: "arm",
      pose: "attack",
      mode: "poly",
      poly: [
        [0.56, 0.10],
        [0.72, 0.06],
        [0.90, 0.08],
        [0.96, 0.16],
        [0.96, 0.30],
        [0.88, 0.36],
        [0.74, 0.34],
        [0.62, 0.28],
        [0.54, 0.20],
      ],
    },
    marrow: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.08, 0.50],
        [0.38, 0.50],
        [0.40, 0.68],
        [0.36, 0.86],
        [0.38, 0.995],
        [0.04, 0.995],
        [0.04, 0.80],
        [0.06, 0.64],
      ],
    },
    pippa: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.02, 0.50],
        [0.32, 0.50],
        [0.34, 0.68],
        [0.30, 0.86],
        [0.32, 0.995],
        [0.00, 0.995],
        [0.00, 0.80],
        [0.02, 0.64],
      ],
    },
    otto: {
      kind: "arm",
      mode: "poly",
      poly: [
        [0.08, 0.22],
        [0.36, 0.20],
        [0.38, 0.38],
        [0.34, 0.54],
        [0.20, 0.58],
        [0.08, 0.52],
        [0.06, 0.34],
      ],
    },
    kite: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.08, 0.50],
        [0.40, 0.50],
        [0.42, 0.68],
        [0.38, 0.86],
        [0.40, 0.995],
        [0.04, 0.995],
        [0.04, 0.80],
        [0.06, 0.64],
      ],
    },
    nox: {
      kind: "arm",
      mode: "poly",
      poly: [
        [0.74, 0.18],
        [0.90, 0.16],
        [0.995, 0.22],
        [0.995, 0.38],
        [0.90, 0.46],
        [0.76, 0.42],
        [0.72, 0.30],
      ],
    },
    vera: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.17, 0.60],
        [0.40, 0.60],
        [0.43, 0.70],
        [0.40, 0.82],
        [0.36, 0.91],
        [0.38, 0.985],
        [0.02, 0.985],
        [0.02, 0.90],
        [0.05, 0.78],
        [0.12, 0.68],
      ],
    },
    dredge: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.06, 0.52],
        [0.36, 0.52],
        [0.38, 0.70],
        [0.34, 0.86],
        [0.36, 0.995],
        [0.02, 0.995],
        [0.02, 0.80],
        [0.04, 0.64],
      ],
    },
    solstice: {
      kind: "arm",
      mode: "poly",
      poly: [
        [0.06, 0.20],
        [0.30, 0.18],
        [0.40, 0.28],
        [0.44, 0.40],
        [0.42, 0.52],
        [0.34, 0.60],
        [0.18, 0.60],
        [0.08, 0.50],
        [0.04, 0.34],
      ],
    },
    wisp: {
      kind: "leg",
      mode: "poly",
      poly: [
        [0.26, 0.58],
        [0.54, 0.58],
        [0.50, 0.82],
        [0.52, 0.99],
        [0.24, 0.99],
        [0.28, 0.82],
      ],
    },
  };

  function load(src, onload) {
    const img = new Image();
    img.onload = () => {
      onload(img);
      pending -= 1;
    };
    img.onerror = () => {
      failed += 1;
      pending -= 1;
    };
    img.src = src;
  }

  load("assets/arena.jpg", (img) => {
    images.arena = img;
  });
  IDS.forEach((id) => {
    load(`assets/fighters/${id}-idle.png`, (img) => {
      images.idle[id] = img;
    });
    load(`assets/fighters/${id}-attack.png`, (img) => {
      images.attack[id] = img;
    });
  });

  function ready() {
    return pending <= 0 && failed === 0 && images.arena;
  }

  function polyBox(poly) {
    let minU = 1;
    let minV = 1;
    let maxU = 0;
    let maxV = 0;
    for (let i = 0; i < poly.length; i++) {
      minU = Math.min(minU, poly[i][0]);
      minV = Math.min(minV, poly[i][1]);
      maxU = Math.max(maxU, poly[i][0]);
      maxV = Math.max(maxV, poly[i][1]);
    }
    return [minU, minV, Math.max(0.01, maxU - minU), Math.max(0.01, maxV - minV)];
  }

  function pointInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0];
      const yi = pts[i][1];
      const xj = pts[j][0];
      const yj = pts[j][1];
      const hit = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-6) + xi;
      if (hit) inside = !inside;
    }
    return inside;
  }

  function tornSource(id) {
    const spec = LIMBS[id];
    if (spec && spec.pose === "attack" && images.attack[id]) return images.attack[id];
    return images.idle[id] || images.attack[id] || null;
  }

  function keepConnectedBody(data, W, H) {
    const alphaAt = (x, y) => data[(y * W + x) * 4 + 3];
    let sx = Math.round(W * 0.5);
    let sy = Math.round(H * 0.42);
    if (alphaAt(sx, sy) <= 18) {
      let best = null;
      let bestD = 1e9;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (alphaAt(x, y) <= 18) continue;
          const d = (x - sx) * (x - sx) + (y - sy) * (y - sy);
          if (d < bestD) {
            bestD = d;
            best = [x, y];
          }
        }
      }
      if (!best) return;
      sx = best[0];
      sy = best[1];
    }
    const keep = new Uint8Array(W * H);
    const stack = [sx, sy];
    keep[sy * W + sx] = 1;
    while (stack.length) {
      const y = stack.pop();
      const x = stack.pop();
      const neigh = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (let n = 0; n < neigh.length; n++) {
        const nx = x + neigh[n][0];
        const ny = y + neigh[n][1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const mi = ny * W + nx;
        if (keep[mi] || alphaAt(nx, ny) <= 18) continue;
        keep[mi] = 1;
        stack.push(nx, ny);
      }
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!keep[y * W + x]) data[(y * W + x) * 4 + 3] = 0;
      }
    }
  }

  function tornFor(id, img) {
    if (tornCache[id]) return tornCache[id];
    const spec = LIMBS[id];
    if (!spec || !img) return null;
    const box = spec.box || (spec.poly ? polyBox(spec.poly) : null);
    if (!box) return null;
    const W = img.width;
    const H = img.height;
    const x0 = Math.max(0, Math.floor(box[0] * W));
    const y0 = Math.max(0, Math.floor(box[1] * H));
    const x1 = Math.min(W, Math.ceil((box[0] + box[2]) * W));
    const y1 = Math.min(H, Math.ceil((box[1] + box[3]) * H));
    const src = document.createElement("canvas");
    src.width = W;
    src.height = H;
    const sctx = src.getContext("2d");
    sctx.drawImage(img, 0, 0);
    const orig = sctx.getImageData(0, 0, W, H);
    const px = orig.data;
    const alphaAt = (x, y) => px[(y * W + x) * 4 + 3];
    const inBox = (x, y) => x >= x0 && y >= y0 && x < x1 && y < y1;
    let sx = Math.round((spec.seed ? spec.seed[0] : box[0] + box[2] * 0.5) * W);
    let sy = Math.round((spec.seed ? spec.seed[1] : box[1] + box[3] * 0.5) * H);
    if (spec.mode !== "poly" && (!inBox(sx, sy) || alphaAt(sx, sy) <= 18)) {
      let best = null;
      let bestD = 1e9;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (alphaAt(x, y) <= 18) continue;
          const d = (x - sx) * (x - sx) + (y - sy) * (y - sy);
          if (d < bestD) {
            bestD = d;
            best = [x, y];
          }
        }
      }
      if (!best) return null;
      sx = best[0];
      sy = best[1];
    }
    const rad = spec.rad || (spec.kind === "leg" ? 130 : 84);
    const rad2 = rad * rad;
    const mask = new Uint8Array(W * H);
    let count = 0;
    let minx = W;
    let miny = H;
    let maxx = 0;
    let maxy = 0;
    const mark = (x, y) => {
      const mi = y * W + x;
      if (mask[mi]) return;
      mask[mi] = 1;
      count += 1;
      if (x < minx) minx = x;
      if (y < miny) miny = y;
      if (x > maxx) maxx = x;
      if (y > maxy) maxy = y;
    };
    if (spec.mode === "poly") {
      const pts = spec.poly.map((p) => [p[0] * W, p[1] * H]);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (alphaAt(x, y) <= 18) continue;
          if (pointInPoly(x + 0.5, y + 0.5, pts)) mark(x, y);
        }
      }
    } else if (spec.mode === "edge") {
      const strip = spec.strip || 46;
      const fromRight = spec.side !== "left";
      for (let y = y0; y < y1; y++) {
        let x = fromRight ? x1 - 1 : x0;
        const step = fromRight ? -1 : 1;
        while (x >= x0 && x < x1 && alphaAt(x, y) <= 18) x += step;
        let taken = 0;
        while (x >= x0 && x < x1 && alphaAt(x, y) > 18 && taken < strip) {
          mark(x, y);
          x += step;
          taken += 1;
        }
      }
    } else {
      const stack = [sx, sy];
      while (stack.length) {
        const y = stack.pop();
        const x = stack.pop();
        if (!inBox(x, y)) continue;
        const mi = y * W + x;
        if (mask[mi]) continue;
        if ((x - sx) * (x - sx) + (y - sy) * (y - sy) > rad2) continue;
        if (alphaAt(x, y) <= 18) continue;
        mark(x, y);
        stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
      }
    }
    if (!count) return null;
    const floorY = Math.floor(H * 0.88);
    const isFloorGray = (r, g, b) =>
      Math.abs(r - g) < 24 && Math.abs(g - b) < 24 && Math.abs(r - b) < 24 && r >= 100 && r <= 190;
    for (let y = floorY; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const mi = y * W + x;
        if (!mask[mi]) continue;
        const i = mi * 4;
        if (isFloorGray(px[i], px[i + 1], px[i + 2])) {
          mask[mi] = 0;
          count -= 1;
        }
      }
    }
    if (!count) return null;
    // A short cut can leave the hand or shoe attached only through pixels the polygon missed.
    // Pull those disconnected limb pixels into the same mask so the body loses them and the piece keeps them.
    const padX = Math.max(8, Math.round(W * 0.06));
    const padY = Math.max(8, Math.round(H * 0.04));
    const gx0 = Math.max(0, x0 - padX);
    const gy0 = Math.max(0, y0 - padY);
    const gx1 = Math.min(W, x1 + padX);
    const gy1 = Math.min(H, y1 + padY);
    const torsoX = Math.round(W * 0.5);
    const torsoY = Math.round(H * 0.42);
    const reach = new Uint8Array(W * H);
    const stack = [];
    const seedReach = (x, y) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const mi = y * W + x;
      if (reach[mi] || mask[mi] || alphaAt(x, y) <= 18) return;
      reach[mi] = 1;
      stack.push(x, y);
    };
    seedReach(torsoX, torsoY);
    if (!stack.length) {
      for (let y = 0; y < H && !stack.length; y++) {
        for (let x = 0; x < W; x++) seedReach(x, y);
      }
    }
    while (stack.length) {
      const y = stack.pop();
      const x = stack.pop();
      seedReach(x + 1, y);
      seedReach(x - 1, y);
      seedReach(x, y + 1);
      seedReach(x, y - 1);
    }
    let grew = true;
    while (grew) {
      grew = false;
      for (let y = gy0; y < gy1; y++) {
        for (let x = gx0; x < gx1; x++) {
          const mi = y * W + x;
          if (mask[mi] || reach[mi] || alphaAt(x, y) <= 18) continue;
          const i = mi * 4;
          if (y >= floorY && isFloorGray(px[i], px[i + 1], px[i + 2])) continue;
          const touches =
            (x > 0 && mask[mi - 1]) ||
            (x + 1 < W && mask[mi + 1]) ||
            (y > 0 && mask[mi - W]) ||
            (y + 1 < H && mask[mi + W]);
          if (!touches) continue;
          mark(x, y);
          grew = true;
        }
      }
    }
    if (!count) return null;
    const bodyData = sctx.getImageData(0, 0, W, H);
    for (let y = miny; y <= maxy; y++) {
      for (let x = minx; x <= maxx; x++) {
        if (!mask[y * W + x]) continue;
        bodyData.data[(y * W + x) * 4 + 3] = 0;
      }
    }
    for (let y = floorY; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (bodyData.data[i + 3] <= 18) continue;
        if (isFloorGray(bodyData.data[i], bodyData.data[i + 1], bodyData.data[i + 2])) {
          bodyData.data[i + 3] = 0;
        }
      }
    }
    keepConnectedBody(bodyData.data, W, H);
    const body = document.createElement("canvas");
    body.width = W;
    body.height = H;
    body.getContext("2d").putImageData(bodyData, 0, 0);
    const pw = Math.max(1, maxx - minx + 1);
    const ph = Math.max(1, maxy - miny + 1);
    const piece = document.createElement("canvas");
    piece.width = pw;
    piece.height = ph;
    const pctx = piece.getContext("2d");
    const pdata = pctx.createImageData(pw, ph);
    let cutX = 0;
    let cutY = 0;
    let cutN = 0;
    for (let y = miny; y <= maxy; y++) {
      for (let x = minx; x <= maxx; x++) {
        if (!mask[y * W + x]) continue;
        const oi = (y * W + x) * 4;
        const pi = ((y - miny) * pw + (x - minx)) * 4;
        if (spec.pieceSkip === "mira-rings") {
          const r = px[oi];
          const g = px[oi + 1];
          const b = px[oi + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          if (max >= 168 && max - min <= 52) continue;
        }
        pdata.data[pi] = px[oi];
        pdata.data[pi + 1] = px[oi + 1];
        pdata.data[pi + 2] = px[oi + 2];
        pdata.data[pi + 3] = px[oi + 3];
        const neigh = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
        for (let n = 0; n < neigh.length; n++) {
          const nx = x + neigh[n][0];
          const ny = y + neigh[n][1];
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          if (mask[ny * W + nx]) continue;
          if (px[(ny * W + nx) * 4 + 3] > 18) {
            cutX += x;
            cutY += y;
            cutN += 1;
            break;
          }
        }
      }
    }
    pctx.putImageData(pdata, 0, 0);
    const stumpU = (cutN ? cutX / cutN : (minx + maxx) * 0.5) / W;
    const stumpV = (cutN ? cutY / cutN : spec.kind === "leg" ? miny : (miny + maxy) * 0.5) / H;
    tornCache[id] = {
      body,
      piece,
      kind: spec.kind,
      cx: (minx + maxx) * 0.5 / W,
      cy: (miny + maxy) * 0.5 / H,
      stumpU,
      stumpV,
      away: spec.kind === "leg" ? 1 : box[0] < 0.3 ? -1 : 1,
    };
    return tornCache[id];
  }

  function drawnFront(f, look) {
    const img = spriteFor(f);
    if (!img) return 96;
    const height = bodyHeight(f.char, look);
    const width = height * (img.width / img.height);
    return width * 0.52;
  }

  function pairGap(a, b, lookA, lookB) {
    if (!a || !b) return 240;
    return Math.ceil(drawnFront(a, lookA) + drawnFront(b, lookB) + 72);
  }

  function spriteFor(f) {
    const id = f.char.id;
    if (f.dismembered || (f.state === "cinematic" && f.cinematicRole === "victim")) {
      return tornSource(id);
    }
    const attacking =
      ((f.state === "attack" || f.state === "special" || f.state === "grab" || f.state === "throwing" || f.state === "cinematic") &&
        (f.attack || f.state === "cinematic" || f.state === "throwing" || f.state === "grab"));
    if (attacking && images.attack[id]) return images.attack[id];
    return images.idle[id] || null;
  }

  function bodyHeight(char, look) {
    const base = (look && look.height ? look.height : 200) * 1.32;
    if (char.build === "heavy") return base * 1.05;
    if (char.build === "slim") return base * 0.97;
    return base;
  }

  function poseShift(f, t) {
    const idle = Math.sin(t * 0.08) * 1.6;
    let lean = 0;
    let bob = idle;
    let squashX = 1;
    let squashY = 1;
    let lunge = 0;
    let drop = 0;
    if (f.state === "walk") {
      bob = Math.abs(Math.sin((f.pose || t) * 0.28)) * 5;
      lean = 0.05;
    } else if (f.state === "jump") {
      lean = -0.08;
      squashY = 1.04;
    } else if (f.state === "crouch" || f.crouching) {
      squashY = 0.72;
      squashX = 1.08;
      drop = 4;
    } else if (f.state === "block" || f.state === "blockstun") {
      lean = -0.1;
      lunge = -8;
    } else if (f.state === "hitstun") {
      lean = -0.22;
      lunge = -14;
    } else if (f.state === "attack" || f.state === "special") {
      const move = f.attack;
      if (move && f.timer < move.startup) {
        lean = -0.08;
        lunge = -6;
      } else if (move && f.timer < move.startup + move.active) {
        lean = f.attackKind === "combo" ? 0.16 : 0.1;
        lunge = f.attackKind === "combo" ? 22 : 16;
        squashX = f.attackKind === "combo" ? 1.06 : 1;
      } else {
        lean = 0.03;
        lunge = 6;
      }
    } else if (f.state === "grab") {
      lean = 0.1;
      lunge = 12;
    } else if (f.state === "throwing") {
      lean = 0.08;
      lunge = 8;
      bob = Math.sin((f.timer || 0) * 0.25) * 3;
    } else if (f.state === "thrown") {
      lean = Math.max(-0.82, Math.min(0.82, f.throwTilt || 0));
      drop = -(f.lift || 0);
    } else if (f.state === "dizzy") {
      lean = Math.sin((f.pose || t) * 0.2) * 0.12;
      bob = Math.sin(t * 0.18) * 4;
    } else if (f.state === "cinematic") {
      if (f.cinematicRole === "victim") {
        lean = -0.08;
        lunge = -8;
      } else {
        lean = 0.1;
        lunge = 10;
      }
    } else if (f.state === "ko" || (f.health <= 0 && f.state !== "dizzy" && f.state !== "cinematic")) {
      if (f.dismembered) {
        lean = -0.06;
        drop = 8;
      } else {
        lean = 1.18;
        drop = 18;
      }
    }
    if (
      f.state === "grab" ||
      f.state === "throwing" ||
      f.state === "thrown" ||
      f.state === "cinematic" ||
      f.dismembered
    ) {
      squashX = 1;
      squashY = 1;
    }
    return { lean, bob, squashX, squashY, lunge, drop };
  }

  function drawArena(ctx, t, chat) {
    if (!images.arena) return false;
    ctx.drawImage(images.arena, 0, 0, 1280, 720);

    const vignette = ctx.createRadialGradient(640, 430, 180, 640, 400, 760);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = "rgba(255, 214, 150, 0.05)";
    ctx.fillRect(0, 488, 1280, 8);

    ctx.fillStyle = "rgba(8, 6, 10, 0.72)";
    ctx.fillRect(0, 688, 1280, 32);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("CHAT", 16, 708);
    ctx.fillStyle = "#d7cfff";
    ctx.font = "12px Trebuchet MS, sans-serif";
    ctx.fillText(chat[Math.floor(t / 50) % chat.length], 64, 708);

    ctx.fillStyle = "#ff3355";
    ctx.beginPath();
    ctx.arc(18, 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText("LIVE  ·  THE NEST ARENA", 30, 20);
    ctx.fillStyle = "#c8b8a8";
    ctx.fillText("viewers 18,204", 1160, 20);
    return true;
  }

  function drawFighter(ctx, f, t, look, drawAttackFx) {
    const img = spriteFor(f);
    if (!img) return false;
    const torn = f.dismembered ? tornFor(f.char.id, tornSource(f.char.id) || img) : null;
    const bodyImg = torn ? torn.body : img;
    const pose = poseShift(f, t);
    const height = bodyHeight(f.char, look);
    const width = height * (bodyImg.width / bodyImg.height);

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    if (f.char.id === "cobalt") ctx.globalAlpha = 0.88;
    if (f.invuln > 0) ctx.globalAlpha = 0.45;
    if (f.hitFlash > 0 && Math.floor(f.hitFlash / 2) % 2 === 0) ctx.globalAlpha = 0.55;

    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(pose.lunge * 0.3, 6, Math.max(28, width * 0.28), 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(pose.lunge, pose.drop - pose.bob);
    ctx.rotate(pose.lean);
    ctx.scale(pose.squashX, pose.squashY);
    ctx.drawImage(bodyImg, -width * 0.48, -height, width, height);

    if (torn) {
      const stumpX = -width * 0.48 + torn.stumpU * width;
      const stumpY = -height + torn.stumpV * height;
      ctx.fillStyle = "#5a0a14";
      ctx.beginPath();
      ctx.ellipse(stumpX, stumpY, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c41830";
      ctx.beginPath();
      ctx.ellipse(stumpX, stumpY, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (f.hitFlash > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.22;
      ctx.drawImage(bodyImg, -width * 0.48, -height, width, height);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }

    if (f.state === "attack" || f.state === "special" || f.state === "grab" || f.state === "throwing") {
      const move = f.attack;
      if (move && f.timer >= move.startup && f.timer < move.startup + move.active) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = f.char.color;
        ctx.lineWidth = f.attackKind === "heavy" || f.state === "special" ? 7 : 4;
        ctx.beginPath();
        ctx.arc(width * 0.18, -height * 0.58, f.attackKind === "light" ? 42 : 62, -0.95, 0.75);
        ctx.stroke();
        ctx.restore();
      }
      if (f.state === "grab" || f.state === "throwing") {
        ctx.strokeStyle = "rgba(255, 220, 140, 0.9)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(28, -height * 0.5, 26, -0.8, 0.9);
        ctx.stroke();
      }
    }
    if (f.state === "cinematic" && f.cinematicRole !== "victim") {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = f.char.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(10, -height * 0.55, 22 + (f.timer % 12), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (f.state === "dizzy") {
      ctx.fillStyle = "#ffd36a";
      ctx.font = "700 16px Trebuchet MS, sans-serif";
      ctx.fillText("★", -8 + Math.sin(t * 0.2) * 10, -height - 8);
    }
    if (typeof drawAttackFx === "function") {
      ctx.save();
      ctx.scale(1, height / 236);
      drawAttackFx(ctx, f);
      ctx.restore();
    }

    if (f.state === "block" || f.state === "blockstun") {
      ctx.strokeStyle = "rgba(190, 230, 255, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(36, -height * 0.55, 34, -1.2, 1.2);
      ctx.stroke();
    }
    if (f.armor > 0) {
      ctx.strokeStyle = "rgba(255, 180, 80, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -height * 0.5, height * 0.34, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  function limbFlight(torn, fly) {
    const t = Math.max(0, fly || 0);
    const dx = -(48 + Math.min(118, t * 1.85));
    const dy = -78 - Math.min(86, t * 1.45) + Math.min(36, Math.max(0, t - 58) * 0.34);
    const rot = -Math.min(0.32, t * 0.008);
    return { dx, dy, rot };
  }

  function drawDetachedLimb(ctx, f, t, look) {
    if (!f || !f.dismembered) return false;
    const torn = tornFor(f.char.id, tornSource(f.char.id));
    if (!torn) return false;
    const pose = poseShift(f, t);
    const height = bodyHeight(f.char, look);
    const width = height * (torn.body.width / torn.body.height);
    const scale = width / torn.body.width;
    const lw = torn.piece.width * scale;
    const lh = torn.piece.height * scale;
    const localX = -width * 0.48 + torn.cx * width;
    const localY = -height + torn.cy * height;
    const flight = limbFlight(torn, f.dismemberT);

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    ctx.translate(pose.lunge, pose.drop - pose.bob);
    ctx.rotate(pose.lean);
    ctx.scale(pose.squashX, pose.squashY);
    ctx.translate(localX + flight.dx, localY + flight.dy);
    ctx.rotate(flight.rot);
    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.drawImage(torn.piece, -lw * 0.5 + 3, -lh * 0.5 + 4, lw, lh);
    ctx.restore();
    ctx.drawImage(torn.piece, -lw * 0.5, -lh * 0.5, lw, lh);
    ctx.restore();
    return true;
  }

  function drawPortrait(ctx, char, x, y, w, h, selected, roundRect) {
    const img = images.idle[char.id];
    if (!img) return false;
    ctx.fillStyle = selected ? "#322838" : "#1c1822";
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? char.color : "#2a2540";
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, x, y, w, h, 8);
    ctx.clip();
    const glow = ctx.createRadialGradient(x + w * 0.78, y + h * 0.42, 8, x + w * 0.78, y + h * 0.42, 64);
    glow.addColorStop(0, "rgba(255, 220, 180, 0.2)");
    glow.addColorStop(1, "rgba(255, 220, 180, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    const srcH = img.height * 0.5;
    const destH = h - 4;
    const destW = destH * (img.width / srcH);
    ctx.drawImage(img, 0, 0, img.width, srcH, x + w - destW - 2, y + 2, destW, destH);
    ctx.restore();
    const fade = ctx.createLinearGradient(x, y, x + 108, y);
    fade.addColorStop(0, "rgba(12, 10, 16, 0.88)");
    fade.addColorStop(1, "rgba(12, 10, 16, 0)");
    ctx.fillStyle = fade;
    ctx.fillRect(x + 1, y + 1, 108, h - 2);
    ctx.fillStyle = "#f4f0ff";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillText(char.name, x + 8, y + 18);
    ctx.fillStyle = char.color;
    ctx.font = "10px Trebuchet MS, sans-serif";
    ctx.fillText(char.ability, x + 8, y + 34);
    return true;
  }

  function drawPreview(ctx, char, x, y, scale) {
    const img = images.idle[char.id];
    if (!img) return false;
    const height = Math.min(318, 248 * scale);
    const width = height * (img.width / img.height);
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(x, y + 4, width * 0.28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(img, x - width * 0.5, y - height, width, height);
    ctx.restore();
    return true;
  }

  global.StreamerFightArt = {
    ready,
    drawArena,
    drawFighter,
    drawDetachedLimb,
    drawPortrait,
    drawPreview,
    ids: IDS,
    pairGap,
    debugTorn(id) {
      const torn = tornFor(id, tornSource(id));
      if (!torn) return null;
      return {
        body: torn.body.toDataURL(),
        piece: torn.piece.toDataURL(),
        kind: torn.kind,
        pieceW: torn.piece.width,
        pieceH: torn.piece.height,
      };
    },
  };
})(window);
