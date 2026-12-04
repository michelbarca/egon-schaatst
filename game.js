/* Egon schaatst — portrait endless runner. Static, no build step. */
(function () {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const splashEl = document.getElementById("splash");
  const overEl = document.getElementById("over");
  const hudEl = document.getElementById("hud");
  const teachEl = document.getElementById("teach");
  const rotateEl = document.getElementById("rotate");
  const scoreEl = document.getElementById("score");
  const multEl = document.getElementById("mult");
  const livesEl = document.getElementById("lives");
  const muteBtn = document.getElementById("mute");
  const overTitle = document.getElementById("over-title");
  const overMsg = document.getElementById("over-msg");
  const overScore = document.getElementById("over-score");
  const overBest = document.getElementById("over-best");
  const recordEl = document.getElementById("record");
  const overExtra = document.getElementById("over-extra");
  const splashBest = document.getElementById("splash-best");
  const splashBestN = document.getElementById("splash-best-n");
  const appEl = document.getElementById("app");

  const FONT = '"Avenir Next", "Trebuchet MS", "Segoe UI", Roboto, "Helvetica Neue", sans-serif';
  const BEST_KEY = "egon-schaats-best";
  const FAMILY = ["hailey", "vera", "abel"];
  const NAMES = { hailey: "Hailey", vera: "Vera", abel: "Abel" };
  const PLAYER_NZ = 0.62;
  const PLAYER_XRAD = 0.12;
  const PLAYER_ZRAD = 0.055;
  const NX_LIMIT = 0.68;

  const FACADES = ["#b5523a", "#8d3b32", "#c4a574", "#efe6d2", "#1f3f3a", "#243044", "#7a3e45", "#a86b4c", "#d9c7a2", "#5c3a3a"];

  const HIT_COPY = {
    wak: "Ploeps! Het wak was te groot.",
    bike: "Een bevroren fiets op het ijs.",
    fisher: "De ijsvisser zat in de weg.",
    branch: "Een tak. Die had je niet zien liggen.",
    snow: "Raak! Een sneeuwbal van een roetveegpiet.",
  };

  let vw = 390, vh = 844, W = 390, H = 844, ox = 0, oy = 0, dpr = 1;
  let state = "splash";
  let time = 0;
  let meters = 0;
  let scoreAcc = 0;
  let lives = 3;
  let party = [];
  let met = { hailey: false, vera: false, abel: false };
  let pepers = 0;
  let letters = 0;
  let invuln = 0;
  let hop = 0;
  let shake = 0;
  let hurtFlash = 0;
  let dieT = 0;
  let overShown = false;
  let lastHit = "wak";
  let scriptI = 0;
  let nextProc = 440;
  let lastSint = 0;
  let readyAt = { hailey: 0, vera: 0, abel: 0 };
  let actors = [];
  let scenery = [];
  let particles = [];
  let floaters = [];
  let tracks = [];
  let worldShift = 0;
  let bgScroll = 0;
  let bridgeAcc = 0.4;
  let teachT = 0;
  let welcomeT = -1;
  let audioOn = true;
  let actx = null;
  let stepAcc = 0;
  let shownScore = -1;
  let shownMult = "";
  let scorePop = false;

  const player = { nx: 0, vx: 0, face: 1 };
  const pointers = new Map();
  const keys = { left: false, right: false };

  const sprites = {};
  ["egon", "hailey", "vera", "abel"].forEach(function (name) {
    const img = new Image();
    img.src = "assets/" + name + ".png";
    sprites[name] = img;
  });
  const props = {};
  ["wak", "bike", "fisher", "branch", "peper", "letter", "snowball", "piet"].forEach(function (name) {
    const img = new Image();
    img.src = "assets/" + name + ".webp";
    props[name] = img;
  });
  const canalImg = new Image();
  canalImg.src = "assets/canal.jpg";

  const stars = [];
  for (let i = 0; i < 40; i++) {
    stars.push({
      x: hash(i * 3 + 1),
      y: hash(i * 3 + 2) * 0.13,
      r: 0.5 + hash(i * 3 + 3) * 1.5,
      p: hash(i * 9 + 4) * 6.28,
    });
  }

  const SCRIPT = [
    { at: 0, nz: 0.34, items: [
      { kind: "peper", nx: -0.28 },
      { kind: "peper", nx: 0.02 },
      { kind: "peper", nx: 0.32 },
    ]},
    { at: 18, nz: 0.05, items: [
      { kind: "letter", nx: -0.05, letter: "E" },
      { kind: "peper", nx: 0.36 },
    ]},
    { at: 38, nz: 0, items: [{ kind: "crack", nx: 0, xrad: 0.85 }] },
    { at: 58, nz: 0, items: [
      { kind: "wak", nx: 0.48 },
      { kind: "peper", nx: -0.32 },
      { kind: "peper", nx: -0.02 },
    ]},
    { at: 86, nz: 0, items: [
      { kind: "family", who: "hailey", nx: 0.02 },
      { kind: "peper", nx: -0.4 },
    ]},
    { at: 118, nz: 0, items: [
      { kind: "bike", nx: -0.42 },
      { kind: "letter", nx: 0.3, letter: "H" },
    ]},
    { at: 150, nz: 0, items: [
      { kind: "piet", side: -1 },
      { kind: "peper", nx: 0.22 },
      { kind: "peper", nx: 0.46 },
    ]},
    { at: 186, nz: 0, items: [
      { kind: "fisher", nx: 0.4 },
      { kind: "peper", nx: -0.28 },
    ]},
    { at: 224, nz: 0, items: [
      { kind: "family", who: "vera", nx: -0.12 },
      { kind: "letter", nx: 0.36, letter: "V" },
    ]},
    { at: 262, nz: 0, items: [
      { kind: "wak", nx: -0.5 },
      { kind: "wak", nx: 0.5 },
      { kind: "peper", nx: 0 },
    ]},
    { at: 300, nz: 0, items: [
      { kind: "branch", nx: 0.18 },
      { kind: "peper", nx: -0.42 },
    ]},
    { at: 340, nz: 0, items: [
      { kind: "family", who: "abel", nx: 0.1 },
      { kind: "peper", nx: -0.34 },
    ]},
    { at: 378, nz: 0, items: [
      { kind: "piet", side: 1 },
      { kind: "letter", nx: -0.22, letter: "A" },
    ]},
    { at: 416, nz: 0, items: [
      { kind: "bike", nx: 0.08 },
      { kind: "wak", nx: -0.48 },
    ]},
  ];

  function hash(n) {
    let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function ramp() { return clamp(meters / 1700, 0, 1); }

  function meterRate() { return 7.4 + ramp() * 7.2; }

  function nzSpeed() { return state === "splash" ? 0.075 : 0.165 + ramp() * 0.2; }

  function multiplier() { return 1 + party.length * 0.5; }

  function imgReady(img) { return img && img.complete && img.naturalWidth > 0; }

  function loadBest() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; }
    catch (e) { return 0; }
  }

  function saveBest(n) {
    try { localStorage.setItem(BEST_KEY, String(n)); }
    catch (e) { /* private mode */ }
  }

  function fmt(n) {
    try { return Math.floor(n).toLocaleString("nl-NL"); }
    catch (e) { return String(Math.floor(n)); }
  }

  function fmtMult(m) {
    try {
      return "×" + m.toLocaleString("nl-NL", {
        minimumFractionDigits: m % 1 ? 1 : 0,
        maximumFractionDigits: 1,
      });
    } catch (e) {
      return "×" + m;
    }
  }

  function joinNl(arr) {
    if (arr.length <= 1) return arr[0] || "";
    if (arr.length === 2) return arr[0] + " en " + arr[1];
    return arr.slice(0, -1).join(", ") + " en " + arr[arr.length - 1];
  }

  const ICE_L = 0.242;
  const ICE_R = 0.768;

  function canalFrame() {
    const iceFrac = ICE_R - ICE_L;
    const imgW = W * 0.7 / iceFrac;
    const imgH = imgReady(canalImg) ? imgW * canalImg.height / canalImg.width : imgW * (1280 / 720);
    const imgX = (W - imgW) / 2;
    const iceLeft = imgX + ICE_L * imgW;
    const iceRight = imgX + ICE_R * imgW;
    return { imgW: imgW, imgH: imgH, imgX: imgX, iceLeft: iceLeft, iceRight: iceRight };
  }

  function project(nx, nz) {
    const z = nz < 0 ? 0 : nz > 1.08 ? 1.08 : nz;
    const y = H * (0.04 + 0.92 * z);
    const frame = canalFrame();
    const half = (frame.iceRight - frame.iceLeft) / 2;
    return {
      x: (frame.iceLeft + frame.iceRight) / 2 + nx * half,
      y: y,
      half: half,
      scale: 0.86 + 0.14 * Math.min(z, 1),
    };
  }

  function playerHeight() {
    return Math.min(H * 0.27, W * 0.52);
  }

  function layout() {
    vw = window.innerWidth || 390;
    vh = window.innerHeight || 844;
    const ratio = vw / Math.max(1, vh);
    if (ratio > 0.68) {
      H = vh;
      W = Math.min(vw, Math.round(vh * 0.52));
    } else {
      W = vw;
      H = vh;
    }
    W = Math.max(2, Math.round(W));
    H = Math.max(2, Math.round(H));
    ox = Math.round((vw - W) / 2);
    oy = Math.round((vh - H) / 2);
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.max(1, Math.round(vw * dpr));
    canvas.height = Math.max(1, Math.round(vh * dpr));
    appEl.style.setProperty("--ox", ox + "px");
    appEl.style.setProperty("--oy", oy + "px");
    appEl.style.setProperty("--pw", W + "px");
    appEl.style.setProperty("--ph", H + "px");
    const phoneLand = vw > vh && Math.min(vw, vh) < 520;
    rotateEl.hidden = !phoneLand;
  }

  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === "suspended") actx.resume();
    } catch (e) { /* ignore */ }
  }

  function canAudio() {
    return audioOn && actx && (actx.state === "running" || actx.state === "suspended");
  }

  function tone(freq, dur, type, vol, delay) {
    try {
      if (!canAudio()) return;
      const t = actx.currentTime + (delay || 0);
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(Math.max(0.0001, vol), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(actx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (e) { /* ignore */ }
  }

  function noise(dur, vol, freq) {
    try {
      if (!canAudio()) return;
      const n = Math.max(1, Math.floor(actx.sampleRate * dur));
      const buf = actx.createBuffer(1, n, actx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = actx.createBufferSource();
      src.buffer = buf;
      const filter = actx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = freq || 500;
      const g = actx.createGain();
      g.gain.value = vol;
      src.connect(filter);
      filter.connect(g);
      g.connect(actx.destination);
      src.start();
    } catch (e) { /* ignore */ }
  }

  function sfxStart() {
    tone(523, 0.12, "triangle", 0.08, 0);
    tone(659, 0.12, "triangle", 0.08, 0.09);
    tone(784, 0.18, "triangle", 0.09, 0.18);
  }
  function sfxPeper() { tone(880, 0.07, "sine", 0.05); tone(1175, 0.09, "sine", 0.04, 0.05); }
  function sfxLetter() {
    tone(523, 0.08, "triangle", 0.06);
    tone(659, 0.08, "triangle", 0.06, 0.07);
    tone(784, 0.08, "triangle", 0.06, 0.14);
    tone(1046, 0.16, "triangle", 0.07, 0.21);
  }
  function sfxFamily() {
    tone(392, 0.1, "triangle", 0.07);
    tone(494, 0.1, "triangle", 0.07, 0.08);
    tone(587, 0.16, "triangle", 0.08, 0.16);
  }
  function sfxHit(kind) {
    noise(0.18, 0.12, kind === "wak" ? 280 : 180);
    tone(kind === "wak" ? 180 : 140, 0.2, "sawtooth", 0.04);
  }
  function sfxDrop() { tone(440, 0.1, "sine", 0.05); tone(330, 0.16, "sine", 0.05, 0.08); }
  function sfxHop() { tone(700, 0.06, "sine", 0.03); }
  function sfxOver() {
    tone(392, 0.16, "triangle", 0.07);
    tone(330, 0.16, "triangle", 0.07, 0.14);
    tone(262, 0.28, "triangle", 0.08, 0.28);
  }
  function sfxStep() { noise(0.03, 0.025, 900); }

  function updateMute() {
    muteBtn.classList.toggle("muted", !audioOn);
    muteBtn.setAttribute("aria-pressed", audioOn ? "false" : "true");
    muteBtn.setAttribute("aria-label", audioOn ? "Geluid uitzetten" : "Geluid aanzetten");
    muteBtn.textContent = audioOn ? "♪" : "♪";
  }

  function axis() {
    let l = keys.left;
    let r = keys.right;
    pointers.forEach(function (x) {
      if (x < window.innerWidth / 2) l = true;
      else r = true;
    });
    if (l && r) return 0;
    if (l) return -1;
    if (r) return 1;
    return 0;
  }

  function pathRound(x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function makeHouse(side, nz, far) {
    const seed = (Math.random() * 0x7fffffff) | 0;
    return {
      kind: "house",
      side: side,
      nz: nz,
      seed: seed,
      sprite: seed % 12,
      lamp: !far && seed % 3 !== 0,
      far: !!far,
      gable: seed % 5,
      facade: seed % FACADES.length,
      floors: 3,
      bw: 120,
      bh: 220,
    };
  }

  function makePiece(side, nz) {
    const seed = (Math.random() * 0x7fffffff) | 0;
    const r = seed % 100;
    if (r < 14) return { kind: "tree", side: side, nz: nz, seed: seed };
    if (r < 26) return { kind: "parked", side: side, nz: nz, seed: seed, count: 1 + (seed % 3) };
    if (r < 36) return { kind: "boat", side: side, nz: nz, seed: seed };
    return makeHouse(side, nz, false);
  }

  function ensureFar() {
    function minOf(side) {
      let m = 2;
      for (let i = 0; i < scenery.length; i++) {
        const s = scenery[i];
        if (s.far && s.side === side) m = Math.min(m, s.nz);
      }
      return m;
    }
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const side = sIdx === 0 ? -1 : 1;
      let guard = 0;
      while (minOf(side) > -0.12 && guard++ < 28) {
        const m = minOf(side);
        const start = m > 1.5 ? 1.0 : m;
        scenery.push(makeHouse(side, start - (0.08 + Math.random() * 0.035), true));
      }
    }
  }

  function ensureScenery() {
    function minOf(side) {
      let m = 2;
      for (let i = 0; i < scenery.length; i++) {
        const s = scenery[i];
        if (s.kind !== "bridge" && !s.far && s.side === side) m = Math.min(m, s.nz);
      }
      return m;
    }
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const side = sIdx === 0 ? -1 : 1;
      let guard = 0;
      while (minOf(side) > -0.22 && guard++ < 48) {
        const m = minOf(side);
        const start = m > 1.5 ? 1.08 : m;
        const nz = start - (0.1 + Math.random() * 0.05);
        scenery.push(makePiece(side, nz));
      }
    }
    ensureFar();
  }

  function buildStreet() {
    scenery = [];
    ensureScenery();
    scenery.push({ kind: "bridge", side: 0, nz: 0.08, seed: 7, whoosh: false });
    bridgeAcc = 0.72;
  }

  function decorateSplash() {
    actors.push({ kind: "peper", nx: -0.2, nz: 0.42, xrad: 0.16, zrad: 0.06, seed: 1 });
    actors.push({ kind: "peper", nx: 0.18, nz: 0.5, xrad: 0.16, zrad: 0.06, seed: 2 });
    actors.push({ kind: "letter", nx: 0.0, nz: 0.3, xrad: 0.16, zrad: 0.06, letter: "E", seed: 3 });
    actors.push({ kind: "piet", side: 1, nx: 1.02, nz: 0.36, seed: 4, thrown: true, windup: false });
    actors.push({ kind: "sint", side: -1, nx: -1.08, nz: 0.22, seed: 5, waved: true });
    actors.push({ kind: "wak", nx: 0.42, nz: 0.58, xrad: 0.24, zrad: 0.045, seed: 6 });
  }

  function spawnActor(item, nz) {
    const kind = item.kind;
    if (kind === "family") {
      if (party.indexOf(item.who) !== -1) return;
      if (actors.some(function (a) { return a.kind === "family" && a.who === item.who; })) return;
      actors.push({
        kind: "family", who: item.who, nx: item.nx, nz: nz,
        xrad: 0.18, zrad: 0.06, seed: Math.random(),
      });
      return;
    }
    if (kind === "piet") {
      const side = item.side || (Math.random() < 0.5 ? -1 : 1);
      actors.push({
        kind: "piet", side: side, nx: side * 1.02, nz: nz,
        seed: (Math.random() * 999) | 0, thrown: false, windup: false,
      });
      return;
    }
    if (kind === "sint") {
      const side = item.side || (Math.random() < 0.5 ? -1 : 1);
      actors.push({
        kind: "sint", side: side, nx: side * 1.05, nz: nz,
        seed: 1, waved: false,
      });
      return;
    }
    const base = {
      peper: { xrad: 0.16, zrad: 0.06 },
      letter: { xrad: 0.15, zrad: 0.06 },
      wak: { xrad: 0.26, zrad: 0.05 },
      bike: { xrad: 0.16, zrad: 0.045 },
      fisher: { xrad: 0.18, zrad: 0.05 },
      branch: { xrad: 0.3, zrad: 0.04 },
      crack: { xrad: item.xrad || 0.7, zrad: 0.035 },
    }[kind];
    if (!base) return;
    actors.push({
      kind: kind,
      nx: item.nx || 0,
      nz: nz,
      xrad: base.xrad,
      zrad: base.zrad,
      letter: item.letter || "E",
      seed: Math.random() * 10,
      hopped: false,
    });
  }

  function spawnRow(items, nz) {
    for (let i = 0; i < items.length; i++) spawnActor(items[i], nz);
  }

  const LETTERS = ["E", "H", "V", "A", "E", "E"];

  function spawnProcedural() {
    const missing = FAMILY.filter(function (who) {
      return party.indexOf(who) === -1 &&
        meters >= (readyAt[who] || 0) &&
        !actors.some(function (a) { return a.kind === "family" && a.who === who; });
    });
    if (missing.length && Math.random() < 0.28) {
      const who = missing[0];
      const nx = (Math.random() * 1.1 - 0.55);
      spawnRow([
        { kind: "family", who: who, nx: nx },
        { kind: "peper", nx: nx > 0 ? -0.4 : 0.4 },
      ], -0.02);
      return;
    }
    if (meters - lastSint > 420) {
      lastSint = meters;
      spawnActor({ kind: "sint", side: Math.random() < 0.5 ? -1 : 1 }, -0.02);
    }
    const hard = ramp();
    const roll = Math.random();
    if (roll < 0.18) {
      spawnRow([
        { kind: "peper", nx: -0.34 },
        { kind: "peper", nx: 0.02 },
        { kind: "peper", nx: 0.36 },
      ], -0.02);
    } else if (roll < 0.28) {
      spawnRow([
        { kind: "letter", nx: (Math.random() * 0.7 - 0.35), letter: LETTERS[(Math.random() * LETTERS.length) | 0] },
        { kind: "peper", nx: Math.random() < 0.5 ? -0.45 : 0.45 },
      ], -0.02);
    } else if (roll < 0.4) {
      const side = Math.random() < 0.5 ? -1 : 1;
      spawnRow([
        { kind: "wak", nx: side * (0.32 + Math.random() * 0.2) },
        { kind: "peper", nx: -side * 0.36 },
      ], -0.02);
    } else if (roll < 0.52) {
      spawnRow([{ kind: "bike", nx: (Math.random() * 0.9 - 0.45) }], -0.02);
    } else if (roll < 0.64 && hard > 0.15) {
      spawnRow([
        { kind: "fisher", nx: (Math.random() * 0.7 - 0.15) },
        { kind: "peper", nx: -0.48 },
      ], -0.02);
    } else if (roll < 0.74 && hard > 0.2) {
      spawnRow([{ kind: "branch", nx: (Math.random() * 0.5 - 0.25) }], -0.02);
    } else if (roll < 0.86 && hard > 0.28) {
      spawnRow([
        { kind: "wak", nx: -0.5 },
        { kind: "wak", nx: 0.48 },
        { kind: "letter", nx: 0, letter: "E" },
      ], -0.02);
    } else if (roll < 0.93) {
      spawnRow([{ kind: "crack", nx: 0, xrad: 0.9 }], -0.02);
    } else {
      spawnActor({ kind: "piet", side: Math.random() < 0.5 ? -1 : 1 }, -0.02);
      spawnActor({ kind: "peper", nx: (Math.random() * 0.6 - 0.3) }, -0.02);
    }
  }

  function updateSpawns() {
    let extra = 0;
    while (scriptI < SCRIPT.length && meters >= SCRIPT[scriptI].at) {
      const row = SCRIPT[scriptI];
      spawnRow(row.items, (row.nz || 0) - extra);
      scriptI++;
      extra += 0.18;
    }
    if (scriptI >= SCRIPT.length && meters >= nextProc) {
      spawnProcedural();
      nextProc = meters + (20 - ramp() * 6);
    }
  }

  function burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.35 + Math.random());
      particles.push({
        x: x, y: y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - speed * 0.35,
        life: 0.35 + Math.random() * 0.4,
        age: 0,
        color: color,
        r: 1.5 + Math.random() * 2.8,
        g: 280,
      });
    }
    if (particles.length > 140) particles.splice(0, particles.length - 140);
  }

  function floater(x, y, text, color) {
    floaters.push({ x: x, y: y, text: text, color: color || "#fff", age: 0, life: 1.05 });
    if (floaters.length > 12) floaters.shift();
  }

  function addScore(base, x, y, text, color) {
    const v = Math.round(base * multiplier());
    scoreAcc += v;
    scorePop = true;
    floater(x, y, text || ("+" + v), color || "#ffe7a8");
  }

  function screenOf(nx, nz) {
    const p = project(nx, nz);
    return { x: p.x, y: p.y };
  }

  function overlaps(a) {
    return Math.abs(a.nx - player.nx) < a.xrad + PLAYER_XRAD &&
      Math.abs(a.nz - PLAYER_NZ) < a.zrad + PLAYER_ZRAD;
  }

  function onHit(kind) {
    if (invuln > 0 || state !== "play") return;
    invuln = 1.45;
    shake = 1;
    hurtFlash = 1;
    lastHit = kind || "wak";
    const p = screenOf(player.nx, PLAYER_NZ);
    if (party.length) {
      const who = party.pop();
      readyAt[who] = meters + 280;
      const fx = party.length ? 0.4 : -0.4;
      actors.push({
        kind: "drop", who: who, nx: player.nx, nz: PLAYER_NZ + 0.02,
        vx: fx, life: 0.75, face: player.face,
      });
      floater(p.x, p.y - 70, NAMES[who] + " valt af!", "#ffd0d0");
      burst(p.x, p.y, "#9fd0ea", 14, 120);
      sfxDrop();
      sfxHit(kind);
      return;
    }
    lives -= 1;
    burst(p.x, p.y, kind === "wak" ? "#7ec8e3" : "#ffffff", 18, 160);
    sfxHit(kind);
    try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) { /* ignore */ }
    if (lives <= 0) {
      state = "dying";
      dieT = 0;
      sfxOver();
    }
  }

  function pickupFamily(a) {
    if (party.indexOf(a.who) !== -1) { a.dead = true; return; }
    party.push(a.who);
    followNx[party.length - 1] = a.nx;
    met[a.who] = true;
    a.dead = true;
    const p = screenOf(a.nx, a.nz);
    floater(p.x, p.y - 60, NAMES[a.who] + " gaat mee!", "#fff");
    burst(p.x, p.y, "#ffe08a", 16, 110);
    sfxFamily();
    addScore(25, p.x, p.y - 24, "", "#ffe08a");
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* ignore */ }
    if (party.length === 3) {
      const bonus = Math.round(150 * multiplier());
      scoreAcc += bonus;
      floater(W * 0.5, H * 0.42, "Het hele gezin! +" + bonus, "#ffd56a");
      tone(523, 0.1, "triangle", 0.07, 0.05);
      tone(659, 0.1, "triangle", 0.07, 0.14);
      tone(784, 0.1, "triangle", 0.07, 0.23);
      tone(1046, 0.2, "triangle", 0.08, 0.32);
    }
  }

  function advance(ds) {
    worldShift += ds;
    bgScroll += ds * H * 0.92;
    for (let i = 0; i < scenery.length; i++) scenery[i].nz += scenery[i].far ? ds * 0.55 : ds;
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind === "snowball") continue;
      a.nz += ds;
    }
    for (let i = 0; i < tracks.length; i++) {
      tracks[i].nz += ds;
      tracks[i].a -= ds * 1.4;
    }
    scenery = scenery.filter(function (s) { return s.nz < 1.35; });
    tracks = tracks.filter(function (t) { return t.a > 0 && t.nz < 1.2; });
  }

  function updateBridges(ds) {
    bridgeAcc -= ds;
    if (bridgeAcc <= 0) {
      scenery.push({
        kind: "bridge", side: 0, nz: -0.04,
        seed: (Math.random() * 9999) | 0, whoosh: false,
      });
      bridgeAcc = 0.78 + Math.random() * 0.28;
    }
  }

  function updateSnowballs(dt) {
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind !== "piet" || a.thrown) continue;
      if (a.nz > 0.28) a.windup = true;
      if (a.nz > 0.4 && state === "play") {
        a.thrown = true;
        a.windup = false;
        const target = clamp(player.nx + player.vx * 0.2 + (Math.random() * 0.18 - 0.09), -0.72, 0.72);
        actors.push({
          kind: "snowball",
          nx: a.side * 1.02,
          nz: a.nz,
          xrad: 0.075,
          zrad: 0.04,
          fromNx: a.side * 1.02,
          fromNz: a.nz,
          target: target,
          toNz: PLAYER_NZ + 0.01,
          t: 0,
          dur: 0.72,
        });
        tone(520, 0.05, "sine", 0.03);
      }
    }
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind !== "snowball") continue;
      a.t += dt;
      const u = clamp(a.t / a.dur, 0, 1);
      a.nx = a.fromNx + (a.target - a.fromNx) * u;
      a.nz = a.fromNz + (a.toNz - a.fromNz) * u;
      if (u >= 1) a.dead = true;
    }
  }

  function updateDrops(dt) {
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.kind !== "drop") continue;
      a.life -= dt;
      a.nx += a.vx * dt;
      if (a.life <= 0) a.dead = true;
    }
  }

  function updatePlay(dt) {
    const ds = nzSpeed() * dt;
    meters += meterRate() * dt;
    scoreAcc += dt * 7 * multiplier();
    invuln = Math.max(0, invuln - dt);
    hop = Math.max(0, hop - dt);
    shake = Math.max(0, shake - dt * 1.7);
    hurtFlash = Math.max(0, hurtFlash - dt * 1.4);
    teachT += dt;

    const axx = axis();
    if (axx !== 0) player.vx += axx * 8.2 * dt;
    else {
      const f = Math.min(Math.abs(player.vx), 9 * dt);
      player.vx -= Math.sign(player.vx) * f;
    }
    player.vx = clamp(player.vx, -1.65, 1.65);
    player.nx = clamp(player.nx + player.vx * dt, -NX_LIMIT, NX_LIMIT);
    if (player.nx <= -NX_LIMIT || player.nx >= NX_LIMIT) {
      if (Math.sign(player.vx) === Math.sign(player.nx)) player.vx = 0;
    }
    if (player.vx < -0.18) player.face = -1;
    else if (player.vx > 0.18) player.face = 1;

    advance(ds);
    ensureScenery();
    updateBridges(ds);
    updateSpawns();
    updateSnowballs(dt);
    updateDrops(dt);

    if (Math.random() < dt * 18) {
      tracks.push({ nx: player.nx + (Math.random() - 0.5) * 0.02, nz: PLAYER_NZ, a: 0.55 });
    }

    stepAcc += dt * (2.4 + nzSpeed() * 6);
    if (stepAcc >= 1) {
      stepAcc = 0;
      sfxStep();
    }

    if (welcomeT > 0) {
      welcomeT -= dt;
      if (welcomeT <= 0) {
        floater(W * 0.5, H * 0.34, "Veel plezier, Egon!", "#fff");
        welcomeT = -1;
      }
    }

    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      if (a.dead) continue;
      if (a.kind === "family" && a.nz > 1.05) {
        readyAt[a.who] = meters + 190;
        a.dead = true;
      }
      if (a.kind === "sint" && !a.waved && a.nz > PLAYER_NZ) {
        a.waved = true;
        const p = screenOf(a.nx, PLAYER_NZ);
        addScore(20, p.x, p.y - 40, "Sinterklaas zwaait!", "#ffd56a");
        tone(494, 0.1, "triangle", 0.05);
        tone(659, 0.14, "triangle", 0.05, 0.09);
      }
      if ((a.kind === "peper" || a.kind === "letter" || a.kind === "family" || a.kind === "crack") && overlaps(a)) {
        const p = screenOf(a.nx, a.nz);
        if (a.kind === "peper") {
          a.dead = true;
          pepers++;
          addScore(10, p.x, p.y - 20, "+" + Math.round(10 * multiplier()), "#ffd7a1");
          burst(p.x, p.y, "#c9854a", 8, 80);
          sfxPeper();
        } else if (a.kind === "letter") {
          a.dead = true;
          letters++;
          addScore(50, p.x, p.y - 28, "Letter " + a.letter + "!", "#e7b185");
          burst(p.x, p.y, "#7a3e1d", 12, 90);
          sfxLetter();
        } else if (a.kind === "family") {
          pickupFamily(a);
        } else if (a.kind === "crack" && !a.hopped) {
          a.hopped = true;
          hop = 0.38;
          addScore(5, p.x, p.y - 50, "Hop!", "#d7f3ff");
          sfxHop();
        }
      }
    }

    if (invuln <= 0) {
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        if (a.dead) continue;
        if (a.kind === "wak" || a.kind === "bike" || a.kind === "fisher" || a.kind === "branch" || a.kind === "snowball") {
          if (overlaps(a)) {
            onHit(a.kind === "snowball" ? "snow" : a.kind);
            if (a.kind === "snowball") a.dead = true;
            break;
          }
        }
      }
    }

    for (let i = 0; i < scenery.length; i++) {
      const s = scenery[i];
      if (s.kind === "bridge" && !s.whoosh && s.nz > PLAYER_NZ) {
        s.whoosh = true;
        noise(0.12, 0.03, 300);
      }
    }

    actors = actors.filter(function (a) {
      if (a.dead) return false;
      if (a.kind === "snowball") return a.t < a.dur + 0.05;
      return a.nz < 1.28;
    });

    if (Math.abs(player.nx) > 0.2 || teachT > 5.2) teachEl.hidden = true;

    const feet = screenOf(player.nx, PLAYER_NZ);
    if (Math.abs(player.vx) > 0.55 && Math.random() < dt * 24) {
      particles.push({
        x: feet.x, y: feet.y, vx: -player.vx * 18, vy: 20 + Math.random() * 20,
        life: 0.28, age: 0, color: "rgba(255,255,255,0.9)", r: 1.6, g: 40,
      });
    }
  }

  function updateSplash(dt) {
    const ds = nzSpeed() * dt;
    advance(ds);
    ensureScenery();
    updateBridges(ds);
    updateSnowballs(dt);
    actors = actors.filter(function (a) { return !a.dead && a.nz < 1.25; });
    if (!actors.some(function (a) { return a.kind === "peper"; })) {
      actors.push({ kind: "peper", nx: Math.random() * 0.8 - 0.4, nz: -0.02, xrad: 0.16, zrad: 0.06, seed: Math.random() });
    }
    if (!actors.some(function (a) { return a.kind === "piet"; })) {
      const side = Math.random() < 0.5 ? -1 : 1;
      actors.push({ kind: "piet", side: side, nx: side, nz: -0.05, seed: (Math.random() * 99) | 0, thrown: false, windup: false });
    }
  }

  function updateDying(dt) {
    dieT += dt;
    shake = Math.max(0, shake - dt * 1.5);
    hurtFlash = Math.max(0, hurtFlash - dt);
    if (dieT > 0.95) finishOver();
  }

  function updateParticles(dt) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.age += dt;
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    particles = particles.filter(function (p) { return p.age < p.life; });
    for (let i = 0; i < floaters.length; i++) {
      const f = floaters[i];
      f.age += dt;
      f.y -= 36 * dt;
    }
    floaters = floaters.filter(function (f) { return f.age < f.life; });
  }

  const snow = [];
  for (let i = 0; i < 88; i++) {
    snow.push({
      layer: i < 42 ? 0 : 1,
      x: Math.random(),
      y: Math.random(),
      r: i < 42 ? 0.8 + Math.random() * 1.4 : 1.8 + Math.random() * 2.6,
      vy: i < 42 ? 0.025 + Math.random() * 0.04 : 0.07 + Math.random() * 0.1,
      vx: (Math.random() - 0.5) * 0.02,
      a: i < 42 ? 0.35 : 0.75,
    });
  }

  function updateSnow(dt) {
    for (let i = 0; i < snow.length; i++) {
      const s = snow[i];
      s.y += s.vy * dt;
      s.x += s.vx * dt + Math.sin(time + s.y * 8) * 0.002;
      if (s.y > 1.05) { s.y = -0.02; s.x = Math.random(); }
      if (s.x < -0.05) s.x = 1.05;
      if (s.x > 1.05) s.x = -0.05;
    }
  }

  function drawSnow(layer) {
    for (let i = 0; i < snow.length; i++) {
      const s = snow[i];
      if (s.layer !== layer) continue;
      ctx.globalAlpha = s.a;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.28);
    g.addColorStop(0, "#0c1730");
    g.addColorStop(0.42, "#243e66");
    g.addColorStop(0.78, "#c46b78");
    g.addColorStop(1, "#f2c39a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H * 0.34);

    const mx = W * 0.8;
    const my = H * 0.055;
    const mr = Math.min(W, H) * 0.028;
    const glow = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 3.2);
    glow.addColorStop(0, "rgba(255, 244, 210, 0.95)");
    glow.addColorStop(0.35, "rgba(255, 236, 190, 0.28)");
    glow.addColorStop(1, "rgba(255, 236, 190, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2 + s.p));
      ctx.globalAlpha = tw;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawWindmill();
    drawTower();
  }

  function drawWindmill() {
    const x = W * 0.14;
    const y = H * 0.125;
    const s = W / 390;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "#1a2744";
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(10, 8);
    ctx.lineTo(6, -28);
    ctx.lineTo(-6, -28);
    ctx.closePath();
    ctx.fill();
    ctx.translate(0, -28);
    ctx.rotate(time * 0.35);
    ctx.strokeStyle = "#1a2744";
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -34);
      ctx.stroke();
      ctx.fillStyle = "rgba(26,39,68,0.85)";
      ctx.fillRect(-4, -32, 8, 18);
    }
    ctx.restore();
  }

  function drawTower() {
    const s = W / 390;
    ctx.save();
    ctx.translate(W * 0.5, H * 0.172);
    ctx.scale(s, s);
    ctx.fillStyle = "#142038";
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(18, 4);
    ctx.lineTo(14, -128);
    ctx.lineTo(-14, -128);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#243656";
    ctx.fillRect(-14, -128, 5, 132);
    ctx.fillStyle = "#f6e7b8";
    ctx.beginPath();
    ctx.arc(0, -78, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#142038";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.lineTo(0, -85);
    ctx.moveTo(0, -78);
    ctx.lineTo(5, -76);
    ctx.stroke();
    ctx.fillStyle = "#142038";
    pathRound(-16, -156, 32, 28, 2);
    ctx.fill();
    ctx.fillStyle = "#e7a888";
    ctx.beginPath();
    ctx.arc(-7, -140, 4.5, Math.PI, 0);
    ctx.arc(7, -140, 4.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#142038";
    ctx.beginPath();
    ctx.moveTo(-18, -156);
    ctx.lineTo(-20, -176);
    ctx.lineTo(-8, -166);
    ctx.lineTo(0, -198);
    ctx.lineTo(8, -166);
    ctx.lineTo(20, -176);
    ctx.lineTo(18, -156);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(0, -204, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-1.3, -218, 2.6, 12);
    ctx.fillRect(-5, -214, 10, 2.4);
    ctx.restore();
  }

  function drawCanal() {
    ctx.save();
    ctx.fillStyle = brickPattern || "#6d4338";
    const shift = (worldShift * 110) % 32;
    ctx.translate(0, shift);
    ctx.fillRect(-40, H * 0.15 - shift, W + 80, H);
    ctx.restore();

    function poly(widthNx) {
      ctx.beginPath();
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const nz = i / steps;
        const p = project(-widthNx, nz);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      for (let i = steps; i >= 0; i--) {
        const nz = i / steps;
        const p = project(widthNx, nz);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
    }

    poly(1.16);
    const water = ctx.createLinearGradient(0, H * 0.15, 0, H);
    water.addColorStop(0, "#143246");
    water.addColorStop(1, "#0e2636");
    ctx.fillStyle = water;
    ctx.fill();

    poly(1);
    const ice = ctx.createLinearGradient(0, H * 0.15, 0, H);
    ice.addColorStop(0, "#9ec4d4");
    ice.addColorStop(0.35, "#d5eaf1");
    ice.addColorStop(0.7, "#f4fbfd");
    ice.addColorStop(1, "#c5dbe6");
    ctx.fillStyle = ice;
    ctx.fill();
    if (icePattern) {
      ctx.save();
      poly(1);
      ctx.clip();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = icePattern;
      const ishift = (worldShift * 140) % 64;
      ctx.translate(0, ishift);
      ctx.fillRect(-20, -80, W + 40, H + 160);
      ctx.restore();
    }

    ctx.save();
    poly(1);
    ctx.clip();
    const phase = worldShift * 2.2;
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const nz = (i / 5 + (phase * 0.35 % 1)) % 1;
      const a = project(-0.7, nz);
      const b = project(0.75, nz);
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(i + worldShift);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y - 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(70, 110, 130, 0.28)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const nz = (i / 8 + (worldShift * 0.55 % 1)) % 1;
      const nx = ((i * 0.37) % 1.4) - 0.7;
      ctx.beginPath();
      let p = project(nx, nz);
      ctx.moveTo(p.x, p.y);
      for (let k = 1; k <= 4; k++) {
        const jx = nx + Math.sin(i * 2 + k) * 0.08;
        p = project(jx, nz + k * 0.015);
        ctx.lineTo(p.x, p.y + (k % 2 ? 3 : -2));
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(90,130,150,0.22)";
    ctx.lineWidth = 1.2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 10; k++) {
        const nz = k / 10;
        const wob = Math.sin(nz * 9 + i + worldShift) * 0.03;
        const p = project(i * 0.22 + wob, nz);
        if (k === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    if (tracks.length > 1) {
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < tracks.length; i++) {
        const t = tracks[i];
        const p = project(t.nx, t.nz);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const p = project(side, i / 16);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    const cobblePhase = worldShift;
    for (let i = 0; i < 16; i++) {
      const nz = ((i / 16) + cobblePhase * 0.85) % 1;
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 2; k++) {
          const nx = side * (1.22 + k * 0.16);
          const p = project(nx, nz);
          ctx.fillStyle = (i + k) % 2 === 0 ? "#5a6a72" : "#6c7c84";
          const s = Math.max(2, p.scale * 8);
          ctx.fillRect(p.x - s / 2, p.y - s * 0.35, s, s * 0.55);
        }
        const sp = project(side * 1.28, nz);
        if ((i + (side === 1 ? 1 : 0)) % 3 === 0) {
          ctx.fillStyle = "rgba(255,255,255,0.55)";
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, sp.scale * 10, sp.scale * 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  const HOUSE_SPRITES = [];
  let brickPattern = null;
  let icePattern = null;

  function buildLook() {
    const tile = document.createElement("canvas");
    tile.width = 64;
    tile.height = 36;
    const tg = tile.getContext("2d");
    tg.fillStyle = "#5c342c";
    tg.fillRect(0, 0, 64, 36);
    const bricks = ["#8d4b3c", "#7a4034", "#9a5644", "#6e382e"];
    for (let row = 0; row < 2; row++) {
      const off = row === 0 ? 0 : 16;
      for (let col = -1; col < 3; col++) {
        tg.fillStyle = bricks[(row * 3 + col + 4) % bricks.length];
        tg.fillRect(col * 32 + off + 2, row * 18 + 2, 28, 14);
      }
    }
    brickPattern = ctx.createPattern(tile, "repeat");
    const iceTile = document.createElement("canvas");
    iceTile.width = 64;
    iceTile.height = 64;
    const ig = iceTile.getContext("2d");
    ig.clearRect(0, 0, 64, 64);
    for (let n = 0; n < 28; n++) {
      const x = (n * 37) % 64;
      const y = (n * 19) % 64;
      ig.fillStyle = n % 3 === 0 ? "rgba(255,255,255,0.85)" : "rgba(120,160,180,0.45)";
      ig.fillRect(x, y, n % 2 ? 2 : 1, n % 2 ? 1 : 2);
    }
    icePattern = ctx.createPattern(iceTile, "repeat");

    const walls = [
      ["#c45a45", "#9a4032", "#f4e6d0"],
      ["#8d3b32", "#6e2c26", "#f6edd8"],
      ["#e6d3ae", "#cbb88e", "#fffaf0"],
      ["#1f4038", "#16302c", "#f0e2b8"],
      ["#2a3848", "#1c2836", "#f6e7c4"],
      ["#7a3a44", "#5c2c34", "#f8ead0"],
      ["#c4a06a", "#a48450", "#fff8ea"],
      ["#f3ead4", "#ddd2b6", "#5c3a2e"],
      ["#6b3a32", "#4e2a24", "#f3e0b8"],
      ["#3e4e68", "#2c3a4e", "#f7e8c8"],
      ["#a84838", "#7d3428", "#f8f2e6"],
      ["#2d4c40", "#1e352c", "#f4e6c4"],
    ];
    for (let i = 0; i < walls.length; i++) {
      HOUSE_SPRITES.push(paintHouse(i, walls[i]));
    }
    buildProps();
  }

  function paintHouse(i, wall) {
    const c = document.createElement("canvas");
    c.width = 210;
    c.height = 400;
    const g = c.getContext("2d");
    const bw = 168;
    const bh = 230;
    const left = 28;
    const base = 392;
    const top = base - bh;
    const gable = i % 5;
    g.fillStyle = wall[1];
    g.fillRect(left, top, bw, bh);
    for (let y = top + 4; y < base - 4; y += 10) {
      const off = ((y / 10) | 0) % 2 === 0 ? 0 : 12;
      g.fillStyle = (y / 10) % 3 === 0 ? wall[0] : wall[1];
      for (let x = left + 3 - off; x < left + bw - 4; x += 24) {
        g.fillRect(Math.max(left + 2, x), y, 20, 7);
      }
    }
    g.fillStyle = wall[0];
    g.beginPath();
    if (gable === 0) {
      g.moveTo(left, top);
      let x = left;
      let y = top;
      for (let s = 0; s < 4; s++) {
        y -= 22;
        g.lineTo(x, y);
        x += 16;
        g.lineTo(x, y);
      }
      y -= 16;
      g.lineTo(x, y);
      g.lineTo(left + bw - (x - left), y);
      for (let s = 3; s >= 0; s--) {
        const yy = top - 22 * (s + 1);
        const xx = left + 16 * (s + 1);
        g.lineTo(left + bw - (xx - left), yy);
        g.lineTo(left + bw - (xx - left), yy + 22);
      }
      g.lineTo(left + bw, top);
    } else if (gable === 1) {
      g.moveTo(left, top);
      g.quadraticCurveTo(left + 20, top - 70, left + bw * 0.35, top - 90);
      g.quadraticCurveTo(left + bw * 0.5, top - 130, left + bw * 0.5, top - 150);
      g.quadraticCurveTo(left + bw * 0.5, top - 130, left + bw * 0.65, top - 90);
      g.quadraticCurveTo(left + bw - 20, top - 70, left + bw, top);
    } else if (gable === 2) {
      g.moveTo(left, top);
      g.quadraticCurveTo(left + bw * 0.2, top - 100, left + bw * 0.5, top - 112);
      g.quadraticCurveTo(left + bw * 0.8, top - 100, left + bw, top);
    } else if (gable === 3) {
      g.moveTo(left, top);
      g.lineTo(left + bw * 0.5, top - 120);
      g.lineTo(left + bw, top);
    } else {
      g.rect(left, top - 22, bw, 22);
    }
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.92)";
    g.beginPath();
    g.moveTo(left - 6, top + 4);
    g.lineTo(left + bw + 8, top + 4);
    g.lineTo(left + bw + 2, top - 10);
    g.lineTo(left - 2, top - 10);
    g.fill();
    const floors = 4;
    const cols = 2;
    for (let f = 0; f < floors; f++) {
      for (let col = 0; col < cols; col++) {
        const wx = left + 22 + col * 74;
        const wy = top + 18 + f * 50;
        const lit = ((i * 5 + f * 3 + col) % 3) !== 0;
        g.fillStyle = "#f7f1e6";
        g.fillRect(wx - 3, wy - 3, 36, 40);
        g.fillStyle = lit ? "#ffd48a" : "#1a3348";
        g.fillRect(wx, wy, 30, 34);
        g.strokeStyle = "rgba(40,24,16,0.45)";
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(wx + 15, wy);
        g.lineTo(wx + 15, wy + 34);
        g.moveTo(wx, wy + 17);
        g.lineTo(wx + 30, wy + 17);
        g.stroke();
        g.fillStyle = "rgba(255,255,255,0.9)";
        g.fillRect(wx - 2, wy + 34, 34, 4);
      }
    }
    g.fillStyle = (i % 2) ? "#8e1d2c" : "#243028";
    g.fillRect(left + 58, base - 62, 48, 62);
    g.fillStyle = "#f6e2a8";
    g.fillRect(left + 76, base - 36, 12, 16);
    g.fillStyle = wall[2];
    g.fillRect(left + 48, base - 78, 16, 12);
    g.fillStyle = "#1c2430";
    g.font = "700 10px sans-serif";
    g.fillText(String(12 + (i * 7) % 80), left + 50, base - 68);
    if (i % 2 === 0) {
      g.fillStyle = "#1a1a1a";
      g.fillRect(left - 8, base - 150, 6, 150);
      g.fillStyle = "#f6e2a8";
      g.beginPath();
      g.arc(left - 5, base - 158, 9, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#1a1a1a";
      g.lineWidth = 2;
      g.stroke();
    }
    g.strokeStyle = "rgba(30,16,16,0.45)";
    g.lineWidth = 3;
    g.strokeRect(left, top, bw, bh);
    return c;
  }

  function drawHouse(s) {
    const spr = HOUSE_SPRITES[s.sprite % HOUSE_SPRITES.length];
    if (!spr) return;
    const edge = project(s.side * (s.far ? 1.34 : 1.2), s.nz);
    let sc = (W / 390) * (s.far ? 0.34 + s.nz * 0.7 : 0.4 + s.nz * 0.95);
    if (sc < 0.06) return;
    const dw = spr.width * sc * 0.72;
    const dh = spr.height * sc * 0.72;
    ctx.save();
    ctx.translate(edge.x, edge.y);
    ctx.scale(s.side >= 0 ? 1 : -1, 1);
    if (s.far) ctx.globalAlpha = 0.92;
    ctx.drawImage(spr, 0, -dh, dw, dh);
    ctx.restore();
    if (s.lamp && s.nz > 0.5 && s.nz < 0.82) {
      const lp = project(s.side * 1.16, s.nz);
      const rad = 22 * lp.scale;
      if (rad > 4) {
        const lg = ctx.createRadialGradient(lp.x, lp.y - 10, 2, lp.x, lp.y, rad * 3.2);
        lg.addColorStop(0, "rgba(255, 214, 140, 0.35)");
        lg.addColorStop(1, "rgba(255, 214, 140, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, rad * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function gablePath(type, bw, bh) {
    const top = -bh;
    if (type === 0) {
      const stairs = 4;
      const rise = 18;
      const run = bw * 0.1;
      ctx.moveTo(0, top);
      let x = 0;
      let y = top;
      for (let i = 0; i < stairs; i++) {
        y -= rise;
        ctx.lineTo(x, y);
        x += run;
        ctx.lineTo(x, y);
      }
      y -= rise * 0.7;
      ctx.lineTo(x, y);
      ctx.lineTo(bw - x, y);
      for (let i = stairs - 1; i >= 0; i--) {
        const yy = top - rise * (i + 1);
        const xx = run * (i + 1);
        ctx.lineTo(bw - xx, yy);
        ctx.lineTo(bw - xx, yy + rise);
      }
      ctx.lineTo(bw, top);
      return;
    }
    if (type === 1) {
      ctx.moveTo(0, top);
      ctx.quadraticCurveTo(bw * 0.15, top - 36, bw * 0.32, top - 58);
      ctx.quadraticCurveTo(bw * 0.42, top - 78, bw * 0.5, top - 96);
      ctx.quadraticCurveTo(bw * 0.58, top - 78, bw * 0.68, top - 58);
      ctx.quadraticCurveTo(bw * 0.85, top - 36, bw, top);
      return;
    }
    if (type === 2) {
      ctx.moveTo(0, top);
      ctx.quadraticCurveTo(bw * 0.2, top - 70, bw * 0.5, top - 78);
      ctx.quadraticCurveTo(bw * 0.8, top - 70, bw, top);
      return;
    }
    if (type === 3) {
      ctx.moveTo(0, top);
      ctx.lineTo(bw * 0.5, top - 78);
      ctx.lineTo(bw, top);
      return;
    }
    ctx.moveTo(0, top);
    ctx.lineTo(0, top - 16);
    ctx.lineTo(bw, top - 16);
    ctx.lineTo(bw, top);
  }

  function drawTree(s) {
    const p = project(s.side * 1.32, s.nz);
    const sc = (W / 390) * p.scale * 1.15;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(sc, sc);
    ctx.strokeStyle = "#3a2a22";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -70);
    ctx.moveTo(0, -40);
    ctx.lineTo(-28, -62);
    ctx.moveTo(0, -48);
    ctx.lineTo(26, -74);
    ctx.moveTo(0, -60);
    ctx.lineTo(-16, -88);
    ctx.moveTo(0, -30);
    ctx.lineTo(18, -46);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, -62);
    ctx.lineTo(-10, -58);
    ctx.moveTo(26, -74);
    ctx.lineTo(8, -68);
    ctx.stroke();
    ctx.restore();
  }

  function drawParked(s) {
    const p = project(s.side * 1.28, s.nz);
    const sc = (W / 390) * p.scale;
    const colors = ["#c0392b", "#1f6feb", "#1f8a4c", "#222"];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s.side * sc, sc);
    for (let i = 0; i < s.count; i++) {
      ctx.save();
      ctx.translate(i * 16, -i * 2);
      ctx.strokeStyle = colors[(s.seed + i) % colors.length];
      ctx.lineWidth = 2;
      drawBikePath(34);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBikePath(w) {
    const r = w * 0.22;
    ctx.beginPath();
    ctx.arc(-w * 0.28, 0, r, 0, Math.PI * 2);
    ctx.arc(w * 0.28, 0, r, 0, Math.PI * 2);
    ctx.moveTo(-w * 0.28, 0);
    ctx.lineTo(0, -w * 0.3);
    ctx.lineTo(w * 0.28, 0);
    ctx.lineTo(-w * 0.05, -2);
    ctx.moveTo(0, -w * 0.3);
    ctx.lineTo(w * 0.14, -w * 0.42);
    ctx.stroke();
  }

  function drawBoat(s) {
    const p = project(s.side * 1.22, s.nz);
    const sc = (W / 390) * (0.4 + s.nz * 0.85);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s.side >= 0 ? sc : -sc, sc);
    ctx.fillStyle = "#24343c";
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(78, -6);
    ctx.lineTo(68, 10);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hash(s.seed) > 0.5 ? "#efe6d0" : "#8d3b32";
    pathRound(8, -40, 48, 34, 3);
    ctx.fill();
    ctx.fillStyle = "#ffd48a";
    pathRound(16, -32, 12, 12, 2);
    ctx.fill();
    pathRound(34, -32, 12, 12, 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.moveTo(4, -40);
    ctx.lineTo(60, -40);
    ctx.lineTo(54, -48);
    ctx.lineTo(10, -48);
    ctx.fill();
    ctx.restore();
  }

  function drawBridge(s) {
    const z0 = s.nz;
    const a = project(-1.02, z0);
    const b = project(1.02, z0);
    const mid = project(0, z0);
    const sc = Math.max(0.2, a.scale);
    const deck = 7 * sc;
    const feet = screenOf(player.nx, PLAYER_NZ).y;
    // The span has passed Egon and sits on the ice below his skates,
    // so it never cuts the HUD or his body.
    const showSpan = state === "play" && a.y > feet + 34 && a.y < H - 10;
    if (showSpan) {
      ctx.fillStyle = "#7d5340";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - deck);
      ctx.lineTo(b.x, b.y - deck);
      ctx.lineTo(b.x, b.y + deck * 0.65);
      ctx.lineTo(a.x, a.y + deck * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#3e2c26";
      ctx.lineWidth = Math.max(2, 4.5 * sc);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - deck);
      ctx.quadraticCurveTo(mid.x, mid.y - 32 * sc, b.x, b.y - deck);
      ctx.stroke();
      ctx.strokeStyle = "#efe8dc";
      ctx.lineWidth = Math.max(1, 1.6 * sc);
      ctx.stroke();
    }
    if (showSpan) {
      for (const side of [-1, 1]) {
        const p = side < 0 ? a : b;
        ctx.fillStyle = "#6a3a30";
        ctx.fillRect(p.x - 6 * sc, p.y - 22 * sc, 12 * sc, 26 * sc);
        ctx.fillStyle = "#f6e2a8";
        ctx.beginPath();
        ctx.arc(p.x, p.y - 26 * sc, 4 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const PROPS = {};

  function makeCanvas(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    return c;
  }

  function buildProps() {
    PROPS.wak = makeCanvas(420, 260, paintWak);
    PROPS.bike = makeCanvas(420, 260, paintBike);
    PROPS.fisher = makeCanvas(280, 340, paintFisher);
    PROPS.branch = makeCanvas(460, 200, paintBranch);
    PROPS.peper = makeCanvas(220, 160, paintPeper);
    PROPS.letters = {};
    "EHVA".split("").forEach(function (ch) {
      PROPS.letters[ch] = makeCanvas(200, 200, function (g, w, h) { paintChoco(g, w, h, ch); });
    });
  }

  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function art(name) {
    const img = props[name];
    if (img && img.complete && img.naturalWidth > 0) return img;
    if (name === "letter" && PROPS.letters && PROPS.letters.E) return PROPS.letters.E;
    return PROPS[name] || null;
  }

  function blit(spr, x, y, w, anchor) {
    if (!spr || !spr.width) return;
    const h = w * (spr.height / spr.width);
    const ay = anchor == null ? 0.62 : anchor;
    ctx.save();
    ctx.fillStyle = "rgba(18, 32, 44, 0.34)";
    ctx.beginPath();
    ctx.ellipse(x, y + 3, Math.max(8, w * 0.3), Math.max(4, w * 0.075), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(spr, x - w / 2, y - h * ay, w, h);
  }

  function paintWak(g, w, h) {
    g.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h * 0.58;
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath();
    const rim = 18;
    for (let i = 0; i <= rim; i++) {
      const a = (i / rim) * Math.PI * 2;
      const jag = 1 + (i % 2 === 0 ? 0.16 : -0.04);
      const x = cx + Math.cos(a) * w * 0.42 * jag;
      const y = cy + Math.sin(a) * h * 0.32 * jag;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    const water = g.createRadialGradient(cx - 20, cy - 10, 8, cx, cy, w * 0.32);
    water.addColorStop(0, "#4aa4c4");
    water.addColorStop(0.45, "#1a5674");
    water.addColorStop(1, "#082838");
    g.fillStyle = water;
    g.beginPath();
    g.ellipse(cx, cy, w * 0.30, h * 0.22, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.45)";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(cx - 16, cy - 8, w * 0.12, h * 0.06, -0.4, 0, Math.PI * 1.3);
    g.stroke();
    g.strokeStyle = "rgba(80,120,140,0.7)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - w * 0.28, cy);
    g.lineTo(cx - w * 0.42, cy - 8);
    g.moveTo(cx + w * 0.2, cy + 6);
    g.lineTo(cx + w * 0.4, cy + 16);
    g.stroke();
  }

  function paintBike(g, w, h) {
    g.clearRect(0, 0, w, h);
    g.translate(w * 0.5, h * 0.62);
    g.scale(w / 360, w / 360);
    g.strokeStyle = "#2a2e33";
    g.lineWidth = 8;
    g.lineCap = "round";
    function wheel(x, y) {
      g.beginPath();
      g.arc(x, y, 52, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, 8, 0, Math.PI * 2);
      g.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * 48, y + Math.sin(a) * 48);
        g.stroke();
      }
      g.lineWidth = 8;
    }
    wheel(-90, 10);
    wheel(90, 18);
    g.strokeStyle = "#3d6ea5";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(-90, 10);
    g.lineTo(-10, -70);
    g.lineTo(70, -20);
    g.lineTo(90, 18);
    g.lineTo(-20, 8);
    g.lineTo(-90, 10);
    g.stroke();
    g.beginPath();
    g.moveTo(-10, -70);
    g.lineTo(30, -108);
    g.lineTo(62, -96);
    g.stroke();
    g.fillStyle = "#222";
    g.beginPath();
    g.ellipse(-36, -28, 16, 8, -0.4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(230,245,255,0.85)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-70, -8);
    g.lineTo(-70, 18);
    g.moveTo(50, -30);
    g.lineTo(46, -6);
    g.stroke();
  }

  function paintFisher(g, w, h) {
    g.clearRect(0, 0, w, h);
    const s = w / 280;
    g.save();
    g.scale(s, s);
    g.fillStyle = "#12384c";
    g.beginPath();
    g.ellipse(168, 300, 36, 16, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.75)";
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = "#6b4a2a";
    g.fillRect(78, 250, 14, 70);
    g.fillRect(150, 250, 14, 70);
    g.fillStyle = "#8a6238";
    g.fillRect(70, 236, 100, 16);
    g.fillStyle = "#355f86";
    g.beginPath();
    g.moveTo(70, 240);
    g.lineTo(186, 240);
    g.lineTo(176, 150);
    g.lineTo(86, 150);
    g.closePath();
    g.fill();
    g.strokeStyle = "rgba(10,20,30,0.35)";
    g.stroke();
    g.fillStyle = "#e7c2a2";
    g.beginPath();
    g.arc(128, 118, 28, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#2c3a32";
    g.beginPath();
    g.arc(128, 104, 26, Math.PI, 0);
    g.fill();
    g.fillRect(102, 100, 52, 10);
    g.fillStyle = "#1d2430";
    g.beginPath();
    g.arc(118, 116, 3, 0, Math.PI * 2);
    g.arc(140, 116, 3, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#5a4030";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(160, 160);
    g.quadraticCurveTo(250, 40, 200, 250);
    g.stroke();
    g.strokeStyle = "rgba(220,230,240,0.8)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(206, 120);
    g.lineTo(176, 292);
    g.stroke();
    g.restore();
  }

  function paintBranch(g, w, h) {
    g.clearRect(0, 0, w, h);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = "#5c3a22";
    g.lineWidth = 22;
    g.beginPath();
    g.moveTo(20, h * 0.7);
    g.quadraticCurveTo(w * 0.35, h * 0.2, w * 0.7, h * 0.55);
    g.quadraticCurveTo(w * 0.85, h * 0.7, w - 16, h * 0.4);
    g.stroke();
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(w * 0.4, h * 0.38);
    g.quadraticCurveTo(w * 0.48, h * 0.05, w * 0.62, h * 0.16);
    g.moveTo(w * 0.62, h * 0.5);
    g.quadraticCurveTo(w * 0.75, h * 0.85, w * 0.9, h * 0.78);
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(40, h * 0.62);
    g.quadraticCurveTo(w * 0.35, h * 0.22, w * 0.62, h * 0.48);
    g.stroke();
  }

  function paintPeper(g, w, h) {
    g.clearRect(0, 0, w, h);
    const spots = [[78, 96], [128, 70], [156, 108], [104, 124], [46, 72]];
    spots.forEach(function (p, i) {
      const r = 30 - (i % 3) * 4;
      const grd = g.createRadialGradient(p[0] - 6, p[1] - 8, 4, p[0], p[1], r);
      grd.addColorStop(0, "#f2c898");
      grd.addColorStop(1, "#a86832");
      g.fillStyle = grd;
      g.beginPath();
      g.arc(p[0], p[1], r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#6d3e1c";
      g.lineWidth = 3;
      g.stroke();
      g.fillStyle = "rgba(90,40,16,0.45)";
      g.beginPath();
      g.arc(p[0] - 6, p[1] - 4, 3, 0, Math.PI * 2);
      g.arc(p[0] + 7, p[1] + 3, 2.4, 0, Math.PI * 2);
      g.arc(p[0] + 1, p[1] + 8, 2, 0, Math.PI * 2);
      g.fill();
    });
  }

  function paintChoco(g, w, h, ch) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#4a2814";
    g.fillRect(18, 22, w - 36, h - 40);
    const grd = g.createLinearGradient(0, 20, 0, h);
    grd.addColorStop(0, "#a56a3c");
    grd.addColorStop(0.45, "#6b3a1e");
    grd.addColorStop(1, "#3d2212");
    g.fillStyle = grd;
    g.fillRect(26, 30, w - 52, h - 56);
    g.fillStyle = "rgba(255,220,180,0.35)";
    g.beginPath();
    g.ellipse(w * 0.38, h * 0.38, 28, 14, -0.6, 0, Math.PI * 2);
    g.fill();
    g.font = "900 108px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 10;
    g.strokeStyle = "#2a140c";
    g.strokeText(ch, w / 2, h / 2 + 6);
    g.fillStyle = "#f0d2b0";
    g.fillText(ch, w / 2 - 2, h / 2 + 2);
    g.fillStyle = "#7a4524";
    g.fillText(ch, w / 2 + 3, h / 2 + 8);
  }

  function drawWak(a) {
    const p = project(a.nx, a.nz);
    const w = Math.max(56, a.xrad * 3.1 * p.half);
    blit(art("wak"), p.x, p.y, w, 0.58);
  }

  function drawObstacleBike(a) {
    const p = project(a.nx, a.nz);
    const w = Math.max(64, a.xrad * 3.4 * p.half);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(-0.35);
    blit(art("bike"), 0, 0, w, 0.55);
    ctx.restore();
  }

  function drawFisher(a) {
    const p = project(a.nx, a.nz);
    const w = Math.max(70, a.xrad * 3.2 * p.half);
    blit(art("fisher"), p.x, p.y, w, 0.92);
  }

  function drawBranch(a) {
    const p = project(a.nx, a.nz);
    const w = Math.max(78, a.xrad * 2.6 * p.half);
    blit(art("branch"), p.x, p.y, w, 0.55);
  }

  function drawCrack(a) {
    const p = project(a.nx, a.nz);
    const w = Math.min(p.half * 1.7, a.xrad * 2 * p.half);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = "rgba(70, 120, 145, 0.85)";
    ctx.lineWidth = Math.max(1.5, 2 * p.scale);
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    const steps = 6;
    for (let i = 1; i <= steps; i++) {
      const x = -w / 2 + (w * i) / steps;
      const y = (i % 2 === 0 ? -1 : 1) * 5 * p.scale;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawPeper(a) {
    const p = project(a.nx, a.nz);
    const bob = Math.sin(time * 4 + a.seed) * 4 * p.scale;
    const w = Math.max(46, p.scale * (W / 390) * 54);
    glow(p.x, p.y + bob, w * 0.7, "rgba(255, 196, 120, 0.35)");
    blit(art("peper"), p.x, p.y + bob, w, 0.55);
  }

  function drawLetter(a) {
    const p = project(a.nx, a.nz);
    const bob = Math.sin(time * 3.4 + a.seed) * 4 * p.scale;
    const w = Math.max(42, p.scale * (W / 390) * 48);
    glow(p.x, p.y + bob, w * 0.75, "rgba(255, 210, 120, 0.4)");
    blit(art("letter"), p.x, p.y + bob, w, 0.5);
  }

  function drawPiet(a) {
    const p = project(a.side * 1.08, a.nz);
    const bob = Math.sin(time * 2.4 + (a.seed || 0)) * 2;
    const h = Math.min(H * 0.24, W * 0.36);
    if (imgReady(props.piet)) {
      const w = h * (props.piet.width / props.piet.height);
      ctx.save();
      ctx.fillStyle = "rgba(18, 32, 44, 0.35)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2, w * 0.28, Math.max(4, h * 0.05), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(p.x, p.y + bob);
      ctx.scale(a.side > 0 ? -1 : 1, 1);
      ctx.drawImage(props.piet, -w / 2, -h, w, h);
      ctx.restore();
      return;
    }
    const _legacy = project(a.side * 1.08, a.nz);
    const sc = (W / 390) * (0.46 + a.nz * 1.05);
    const variant = Math.abs(a.seed | 0) % 4;
    const skins = ["#f6d3b0", "#e7b68a", "#d09a62", "#c4844a"];
    const tunics = ["#d23b3b", "#2f8f4a", "#345fba", "#7a3eae"];
    const sleeves = ["#f2c14e", "#f4f1ea", "#e4572e", "#f2c14e"];
    const caps = ["#f2c14e", "#d23b3b", "#2f9e8f", "#345fba"];
    ctx.save();
    ctx.translate(p.x, p.y + Math.sin(time * 3 + variant) * 2);
    ctx.scale((a.side >= 0 ? -1 : 1) * sc, sc);
    ctx.fillStyle = "rgba(20,30,40,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2c3a55";
    pathRound(-16, -30, 12, 28, 4);
    ctx.fill();
    pathRound(4, -30, 12, 28, 4);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.ellipse(-10, -2, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -2, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tunics[variant];
    pathRound(-22, -64, 44, 40, 8);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(-10, -64, 20, 6);
    ctx.fillStyle = "#222";
    ctx.fillRect(-22, -34, 44, 4);
    ctx.fillStyle = sleeves[variant];
    if (a.windup) {
      pathRound(-34, -78, 13, 30, 6);
      ctx.fill();
      pathRound(20, -58, 13, 26, 6);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-28, -84, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(180,200,210,0.8)";
      ctx.stroke();
    } else {
      pathRound(-34, -58, 14, 26, 6);
      ctx.fill();
      pathRound(20, -58, 14, 26, 6);
      ctx.fill();
    }
    ctx.fillStyle = skins[variant];
    ctx.beginPath();
    ctx.arc(0, -80, 16, 0, Math.PI * 2);
    ctx.arc(-15, -78, 4, 0, Math.PI * 2);
    ctx.arc(15, -78, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(214, 96, 96, 0.28)";
    ctx.beginPath();
    ctx.ellipse(-8, -76, 4, 2.4, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -76, 4, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(55, 55, 55, 0.4)";
    ctx.beginPath();
    ctx.ellipse(-7, -74, 5, 2.1, -0.5, 0, Math.PI * 2);
    ctx.ellipse(8, -78, 3.2, 1.7, 0.6, 0, Math.PI * 2);
    ctx.ellipse(1, -86, 2.6, 1.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a211c";
    ctx.beginPath();
    ctx.arc(-5.5, -82, 1.7, 0, Math.PI * 2);
    ctx.arc(5.5, -82, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-5, -82.6, 0.6, 0, Math.PI * 2);
    ctx.arc(6, -82.6, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6a3a32";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -78, 5, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = caps[variant];
    ctx.beginPath();
    ctx.moveTo(-14, -90);
    ctx.quadraticCurveTo(-16, -112, 2, -114);
    ctx.quadraticCurveTo(18, -110, 14, -90);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-16, -92, 32, 5);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -104);
    ctx.quadraticCurveTo(24, -116, 16, -92);
    ctx.stroke();
    ctx.restore();
  }

  function drawSint(a) {
    const p = project(a.side * 1.12, a.nz);
    const sc = (W / 390) * (0.4 + a.nz * 0.95);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale((a.side >= 0 ? -1 : 1) * sc, sc);
    ctx.fillStyle = "rgba(20,30,40,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b11226";
    pathRound(-20, -78, 40, 76, 10);
    ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(-20, -78, 40, 6);
    ctx.fillRect(-20, -20, 40, 5);
    ctx.fillStyle = "#f3d2b5";
    ctx.beginPath();
    ctx.arc(0, -92, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f7f7f7";
    ctx.beginPath();
    ctx.ellipse(0, -84, 12, 8, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(-12, -98, 24, 8);
    ctx.fillStyle = "#9d1424";
    ctx.beginPath();
    ctx.moveTo(-14, -102);
    ctx.lineTo(0, -136);
    ctx.lineTo(14, -102);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(-1.4, -128, 2.8, 12);
    ctx.fillRect(-5, -124, 10, 2.2);
    ctx.fillStyle = "#2a211c";
    ctx.beginPath();
    ctx.arc(-5, -94, 1.5, 0, Math.PI * 2);
    ctx.arc(5, -94, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a3030";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -90, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    const wave = Math.sin(time * 4) * 6;
    ctx.strokeStyle = "#f3d2b5";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(16, -60);
    ctx.lineTo(28, -78 + wave);
    ctx.stroke();
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -40);
    ctx.lineTo(-26, 4);
    ctx.stroke();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(-26, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSnowball(a) {
    const p = project(a.nx, a.nz);
    const w = Math.max(22, a.xrad * 2.8 * p.half);
    blit(art("snowball"), p.x, p.y, w, 0.5);
    return;
    const r = Math.max(5, a.xrad * 2 * p.half * 0.55);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(p.x - (a.target - a.fromNx) * 8, p.y + 6, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(200,220,230,0.7)";
    ctx.beginPath();
    ctx.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSprite(img, x, y, height, face, alpha, lean) {
    if (!imgReady(img)) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = "#f0a050";
      ctx.beginPath();
      ctx.arc(0, -height * 0.6, height * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const w = height * (img.width / img.height);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean || 0);
    ctx.scale(face || 1, 1);
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, -w / 2, -height, w, height);
    ctx.restore();
  }

  function drawShadow(x, y, height) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(20, 40, 60, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 0, height * 0.22, height * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFamilyLabel(text, x, y, sc) {
    ctx.save();
    ctx.font = "900 " + Math.max(22, W * 0.055) + "px " + FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    const size = Math.max(22, W * 0.055);
    const tw = ctx.measureText(text).width;
    const bh = size + 10;
    ctx.fillStyle = "rgba(10, 16, 30, 0.88)";
    pathRound(x - tw / 2 - 10, y - bh, tw + 20, bh, 10);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(10,16,30,0.65)";
    ctx.strokeText(text, x, y - 6);
    ctx.fillStyle = "#fff";
    ctx.fillText(text, x, y - 6);
    ctx.restore();
  }

  function drawCharacters() {
    const base = screenOf(player.nx, PLAYER_NZ);
    const pH = playerHeight();
    const bob = Math.sin(time * (7 + nzSpeed() * 8)) * 4;
    const hopY = hop > 0 ? Math.sin((1 - hop / 0.38) * Math.PI) * pH * 0.28 : 0;
    let sink = 0;
    let alpha = 1;
    if (state === "dying") {
      sink = Math.min(1, dieT / 0.7);
      alpha = 1 - sink * 0.85;
    }
    if (state === "play" && invuln > 0 && Math.sin(time * 28) > 0) alpha = 0.45;

    if (state !== "splash") {
      const h = pH * (1 - sink * 0.45);
      drawShadow(base.x, base.y, pH * (1 - hopY / 200));
      drawSprite(sprites.egon, base.x, base.y - hopY + bob + sink * 28, h, 1, alpha, player.vx * -0.12);
    }

    const room = Math.max(40, H - base.y - 8);
    const gap = Math.min(pH * 0.33, room / 3.2);
    for (let i = 0; i < party.length; i++) {
      const who = party[i];
      const prevNx = i === 0 ? player.nx : partyNx(i - 1);
      const nx = partyNx(i);
      const lean = nx < prevNx - 0.02 ? 0.12 : nx > prevNx + 0.02 ? -0.12 : 0;
      const fp = screenOf(nx, PLAYER_NZ);
      const h = pH * (0.78 - i * 0.06);
      const y = base.y + (i + 1) * gap;
      const fb = Math.sin(time * 8 + i * 0.7) * 3;
      drawShadow(fp.x, y, h);
      drawSprite(sprites[who], fp.x, y + fb, h, 1, 1, lean);
    }

    // Splash uses the large portrait above the title, so the canal stays clear.
  }

  const followNx = [0, 0, 0];
  function partyNx(i) {
    return followNx[i];
  }
  function updateFollow(dt) {
    let prev = player.nx;
    for (let i = 0; i < party.length; i++) {
      const k = 1 - Math.exp(-dt * 7.2);
      followNx[i] += (prev - followNx[i]) * k;
      prev = followNx[i];
    }
  }

  function drawActor(a) {
    if (a.kind === "wak") drawWak(a);
    else if (a.kind === "bike") drawObstacleBike(a);
    else if (a.kind === "fisher") drawFisher(a);
    else if (a.kind === "branch") drawBranch(a);
    else if (a.kind === "crack") drawCrack(a);
    else if (a.kind === "peper") drawPeper(a);
    else if (a.kind === "letter") drawLetter(a);
    else if (a.kind === "piet") drawPiet(a);
    else if (a.kind === "sint") drawSint(a);
    else if (a.kind === "snowball") drawSnowball(a);
    else if (a.kind === "family") {
      const p = project(a.nx, a.nz);
      const h = playerHeight() * (0.55 + a.nz * 0.55);
      const bob = Math.sin(time * 3 + a.nx) * 3;
      drawShadow(p.x, p.y, h);
      drawSprite(sprites[a.who], p.x, p.y + bob, h, 1, 1, 0);
      if (a.nz > 0.25) drawFamilyLabel(NAMES[a.who] + "!", p.x, p.y - h + 6, p.scale);
    } else if (a.kind === "drop") {
      const p = project(a.nx, a.nz);
      const h = playerHeight() * 0.7;
      drawSprite(sprites[a.who], p.x, p.y, h, a.face || 1, Math.max(0, a.life / 0.75), 0.4);
    }
  }

  function drawSceneryItem(s) {
    if (s.kind === "bridge") drawBridge(s);
  }

  function worldClipTop() {
    if (state !== "play" && state !== "dying") return 0;
    const row = document.getElementById("family");
    if (!row) return 0;
    const bottom = row.getBoundingClientRect().bottom;
    const top = canvas.getBoundingClientRect().top;
    return Math.max(0, bottom - top - oy + 2);
  }

  function hiddenByHud(a) {
    const limit = worldClipTop();
    if (limit <= 0) return false;
    const nx = a.kind === "piet" || a.kind === "sint" ? (a.side || 1) * 1.08 : a.nx;
    const p = project(nx, a.nz);
    let rise = 56;
    if (a.kind === "family") rise = playerHeight() * (0.55 + Math.min(1, a.nz) * 0.55);
    else if (a.kind === "piet" || a.kind === "sint") rise = Math.min(H * 0.24, W * 0.36);
    else if (a.kind === "fisher") rise = 120;
    else if (a.kind === "crack") rise = 10;
    else if (a.kind === "snowball") rise = 22;
    return p.y - rise < limit;
  }

  function drawWorldObjects() {
    const list = [];
    for (let i = 0; i < scenery.length; i++) list.push({ nz: scenery[i].nz, scenery: scenery[i] });
    for (let i = 0; i < actors.length; i++) list.push({ nz: actors[i].nz, actor: actors[i] });
    list.push({ nz: PLAYER_NZ, hero: true });
    list.sort(function (a, b) {
      const az = a.scenery && a.scenery.kind === "bridge" && a.nz > PLAYER_NZ - 0.05 ? PLAYER_NZ - 0.03 : a.nz;
      const bz = b.scenery && b.scenery.kind === "bridge" && b.nz > PLAYER_NZ - 0.05 ? PLAYER_NZ - 0.03 : b.nz;
      return az - bz;
    });
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item.hero) drawCharacters();
      else if (item.scenery) drawSceneryItem(item.scenery);
      else if (!hiddenByHud(item.actor)) drawActor(item.actor);
    }
  }

  function drawFx() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const t = 1 - p.age / p.life;
      ctx.globalAlpha = Math.max(0, t);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < floaters.length; i++) {
      const f = floaters[i];
      const t = 1 - f.age / f.life;
      ctx.globalAlpha = Math.max(0, t);
      ctx.font = "900 " + Math.max(26, W * 0.064) + "px " + FONT;
      ctx.textAlign = "center";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(10,16,30,0.7)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    if (hurtFlash > 0) {
      ctx.fillStyle = "rgba(160, 24, 40, " + (0.28 * hurtFlash) + ")";
      ctx.fillRect(0, 0, W, H);
    }
    const vg = ctx.createRadialGradient(W / 2, H * 0.55, W * 0.3, W / 2, H * 0.5, W * 0.85);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(4, 8, 18, 0.28)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function drawCanalBg() {
    if (!imgReady(canalImg)) {
      ctx.fillStyle = "#8eafc0";
      ctx.fillRect(0, 0, W, H);
      return;
    }
    const frame = canalFrame();
    const dh = frame.imgH;
    const yBase = (bgScroll % dh) - dh;
    for (let i = 0; i <= Math.ceil(H / dh) + 1; i++) {
      const y = yBase + i * dh;
      ctx.drawImage(canalImg, frame.imgX, y, frame.imgW, dh);
    }
    const l = frame.iceLeft;
    const rw = frame.iceRight - frame.iceLeft;
    ctx.fillStyle = "rgba(226, 240, 248, 0.22)";
    ctx.fillRect(l, 0, rw, H);
    const band = ((bgScroll * 0.4) % (H + 70)) - 30;
    const shine = ctx.createLinearGradient(0, band, 0, band + 46);
    shine.addColorStop(0, "rgba(255,255,255,0)");
    shine.addColorStop(0.5, "rgba(255,255,255,0.12)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shine;
    ctx.fillRect(l, band, rw, 22);
    if (tracks.length > 1) {
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i < tracks.length; i++) {
        const p = project(tracks[i].nx, tracks[i].nz);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
  }

  function draw() {
    if (W < 2 || H < 2) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0c1730";
    ctx.fillRect(0, 0, vw, vh);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, W, H);
    ctx.clip();
    ctx.translate(ox, oy);
    if (shake > 0) {
      const m = shake * 7;
      ctx.translate(Math.sin(time * 46) * m, Math.cos(time * 35) * m);
    }
    drawCanalBg();
    drawSnow(0);
    drawWorldObjects();
    drawSnow(1);
    drawFx();
    ctx.restore();
  }

  function syncHud(force) {
    const sc = Math.floor(scoreAcc);
    if (force || sc !== shownScore) {
      shownScore = sc;
      scoreEl.textContent = fmt(sc);
      if (!force && scorePop) {
        scoreEl.classList.remove("pop");
        void scoreEl.offsetWidth;
        scoreEl.classList.add("pop");
        scorePop = false;
      }
    }
    const label = fmtMult(multiplier());
    if (label !== shownMult) {
      shownMult = label;
      multEl.textContent = label;
      if (!force) {
        multEl.classList.remove("bump");
        void multEl.offsetWidth;
        multEl.classList.add("bump");
      }
    }
    let hearts = "";
    for (let i = 0; i < 3; i++) hearts += '<span class="' + (i < lives ? "on" : "") + '">♥</span>';
    if (livesEl.innerHTML !== hearts) livesEl.innerHTML = hearts;
    livesEl.setAttribute("aria-label", lives + (lives === 1 ? " leven" : " levens"));
    const members = hudEl.querySelectorAll(".member");
    for (let i = 0; i < members.length; i++) {
      const who = members[i].getAttribute("data-who");
      members[i].classList.toggle("on", party.indexOf(who) !== -1);
    }
  }

  function updateBestLabel() {
    const best = loadBest();
    if (best > 0) {
      splashBest.hidden = false;
      splashBestN.textContent = fmt(best);
    }
  }

  function showOver() {
    const sc = Math.floor(scoreAcc);
    const prev = loadBest();
    const rec = sc > prev && sc > 0;
    const best = Math.max(prev, sc);
    if (sc > prev) saveBest(sc);
    overScore.textContent = fmt(sc);
    overBest.textContent = fmt(best);
    overTitle.textContent = rec ? "Nieuw record!" : "Game over";
    recordEl.hidden = true;
    overMsg.textContent = HIT_COPY[lastHit] || "Oeps!";
    const who = FAMILY.filter(function (w) { return met[w]; }).map(function (w) { return NAMES[w]; });
    const bits = [];
    bits.push(pepers + (pepers === 1 ? " pepernoot" : " pepernoten"));
    bits.push(letters + (letters === 1 ? " chocoladeletter" : " chocoladeletters"));
    if (who.length) bits.push("geschaatst met " + joinNl(who));
    overExtra.textContent = bits.join(" · ");
    overEl.hidden = false;
    hudEl.hidden = true;
    teachEl.hidden = true;
    splashEl.hidden = true;
    if (rec) {
      for (let i = 0; i < 28; i++) {
        burst(W * (0.2 + Math.random() * 0.6), H * 0.35, i % 2 ? "#ffd56a" : "#fff", 1, 180);
      }
    }
  }

  function finishOver() {
    if (overShown) return;
    overShown = true;
    state = "over";
    showOver();
  }

  function resetRun() {
    scoreAcc = 0;
    meters = 0;
    lives = 3;
    party = [];
    met = { hailey: false, vera: false, abel: false };
    pepers = 0;
    letters = 0;
    player.nx = 0;
    player.vx = 0;
    player.face = 1;
    followNx[0] = followNx[1] = followNx[2] = 0;
    invuln = 0;
    hop = 0;
    shake = 0;
    hurtFlash = 0;
    dieT = 0;
    overShown = false;
    lastHit = "wak";
    scriptI = 0;
    nextProc = 450;
    lastSint = 120;
    readyAt = { hailey: 9999, vera: 9999, abel: 9999 };
    actors = [];
    particles = [];
    floaters = [];
    tracks = [];
    worldShift = 0;
    bgScroll = 0;
    stepAcc = 0;
    welcomeT = 0.45;
    shownScore = -1;
    shownMult = "";
    buildStreet();
  }

  function startGame() {
    if (rotateEl.hidden === false) return;
    unlockAudio();
    resetRun();
    state = "play";
    splashEl.hidden = true;
    overEl.hidden = true;
    hudEl.hidden = false;
    teachEl.hidden = false;
    teachT = 0;
    syncHud(true);
    sfxStart();
  }

  function loop(ts) {
    try {
      if (!loop.last) loop.last = ts;
      let dt = (ts - loop.last) / 1000;
      loop.last = ts;
      if (dt > 0.05) dt = 0.05;
      if (dt < 0) dt = 0;
      if (document.hidden) dt = 0;
      time += dt;
      if (state === "play") {
        updateFollow(dt);
        updatePlay(dt);
        syncHud(false);
      } else if (state === "splash") {
        updateSplash(dt);
      } else if (state === "dying") {
        updateDying(dt);
      }
      updateParticles(dt);
      updateSnow(dt);
      draw();
    } catch (err) {
      console.error(err && err.stack ? err.stack : err);
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", layout);
  window.addEventListener("orientationchange", layout);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", layout);

  document.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
  document.addEventListener("gesturechange", function (e) { e.preventDefault(); });
  document.addEventListener("dblclick", function (e) { e.preventDefault(); });
  window.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  function trackPointer(e) {
    if (e.target && e.target.closest && e.target.closest("#mute")) return;
    if (state !== "play") return;
    pointers.set(e.pointerId, e.clientX);
  }
  window.addEventListener("pointerdown", function (e) {
    if (e.target && e.target.closest && e.target.closest("#mute")) return;
    trackPointer(e);
  });
  window.addEventListener("pointermove", trackPointer);
  function forgetPointer(e) { pointers.delete(e.pointerId); }
  window.addEventListener("pointerup", forgetPointer);
  window.addEventListener("pointercancel", forgetPointer);

  window.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === " ") e.preventDefault();
    if (e.key === "Enter" || e.key === " ") {
      if (state === "splash" || state === "over") startGame();
    }
    if (e.key === "m" || e.key === "M") {
      unlockAudio();
      audioOn = !audioOn;
      updateMute();
    }
  });
  window.addEventListener("keyup", function (e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });

  function pressStart(e) {
    if (e.target && e.target.closest && e.target.closest("#mute")) return;
    if (state === "splash" || state === "over") {
      e.preventDefault();
      startGame();
    }
  }
  splashEl.addEventListener("pointerdown", pressStart);
  overEl.addEventListener("pointerdown", pressStart);

  muteBtn.addEventListener("pointerdown", function (e) {
    e.stopPropagation();
    e.preventDefault();
    unlockAudio();
    audioOn = !audioOn;
    updateMute();
  });

  window.__EGON = {
    get snap() {
      return {
        state: state,
        score: Math.floor(scoreAcc),
        best: loadBest(),
        lives: lives,
        party: party.slice(),
        nx: player.nx,
        vx: player.vx,
        meters: meters,
        invuln: invuln,
        hop: hop,
        pepers: pepers,
        letters: letters,
        actors: actors.filter(function (a) { return !a.dead; }).map(function (a) {
          return { kind: a.kind, nx: a.nx, nz: a.nz, who: a.who, side: a.side, letter: a.letter };
        }),
      };
    },
  };

  buildLook();
  updateMute();
  updateBestLabel();
  layout();
  resetRun();
  decorateSplash();
  state = "splash";
  requestAnimationFrame(loop);
})();
