/* пепельница: клик сыплет кошачьи головы */
(() => {
  const root = document.getElementById("ash"); if (!root) return;
  const cv = root.querySelector("canvas"), g = cv.getContext("2d"), stage = root.querySelector(".ash__stage");
  const btn = root.querySelector(".ash__btn"), out = document.getElementById("ash-n"), dump = document.getElementById("ash-dump");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const DPR = Math.min(2, devicePixelRatio || 1), N = 640; cv.width = cv.height = N * DPR;
  const INK = "#1c2a3a";
  // f шерсть, e ушко внутри, s полоски, p пятно, d тёмный кот
  const coats = [
    { f: "#ffffff", e: "#f3c9d3" }, { f: "#cdd6de", e: "#eef1f4", s: "#9fadba" }, { f: "#a9cbee", e: "#dceaf7" },
    { f: "#4a5868", e: "#8897a6", d: 1 }, { f: "#ffffff", e: "#f3c9d3", p: "#9fb2c4" },
    { f: "#8d7c70", e: "#cbb9ad", s: "#63554b" }, { f: "#ffffff", e: "#f3c9d3", p: "#f0c3a8" },
  ];
  const faces = ["dot", "sleep", "wink", "happy", "big"];

  const draw = (coat, face, r) => {
    const c = document.createElement("canvas"), S = r * 3; c.width = c.height = S * DPR;
    const x = c.getContext("2d"); x.scale(DPR, DPR); x.translate(S / 2, S / 2); x.scale(r / 40, r / 40);
    x.lineJoin = x.lineCap = "round";
    const head = new Path2D("M-38 2C-40-12-39-30-37-43c.5-4 4-5.500 7-3l17 14c8-2.500 18-2.500 26 0l17-14c3-2.500 6.500-1 7 3 2 13 3 31 1 45 2 24-17 37-38 37S-40 26-38 2Z");
    x.fillStyle = coat.f; x.fill(head); x.save(); x.clip(head);
    if (coat.p) { x.fillStyle = coat.p; x.beginPath(); x.ellipse(26, -26, 26, 30, .3, 0, 7); x.fill(); }
    if (coat.s) {
      x.strokeStyle = coat.s; x.lineWidth = 5;
      [[-9, -30, -8, -19], [0, -32, 0, -17], [9, -30, 8, -19], [-40, 6, -29, 8], [-40, 17, -29, 16], [40, 6, 29, 8], [40, 17, 29, 16]].forEach(l => { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); });
    }
    x.fillStyle = coat.e;
    [-1, 1].forEach(k => { x.beginPath(); x.moveTo(k * 31, -36); x.lineTo(k * 20, -25); x.lineTo(k * 32, -20); x.closePath(); x.fill(); });
    x.restore(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(head);
    const ln = coat.d ? "#fff" : INK; x.strokeStyle = x.fillStyle = ln; x.lineWidth = 3.2;
    const dot = (a, b, q) => { x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); };
    const arc = (a, b, q, up) => { x.beginPath(); if (up) x.arc(a, b, q, Math.PI * 1.1, Math.PI * 1.9); else x.arc(a, b, q, Math.PI * .1, Math.PI * .9); x.stroke(); };
    if (face === "dot") { dot(-15, 3, 4); dot(15, 3, 4); }
    if (face === "sleep") { arc(-15, 0, 6); arc(15, 0, 6); }
    if (face === "happy") { arc(-15, 6, 6, 1); arc(15, 6, 6, 1); }
    if (face === "wink") { dot(-15, 3, 4); arc(15, 6, 6, 1); }
    if (face === "big") { dot(-15, 3, 7); dot(15, 3, 7); x.fillStyle = coat.d ? INK : "#fff"; dot(-13, 0, 2.6); dot(17, 0, 2.6); x.fillStyle = ln; }
    x.lineWidth = 3; x.beginPath(); x.moveTo(0, 13); x.bezierCurveTo(-1, 22, -10, 22, -11, 15); x.moveTo(0, 13); x.bezierCurveTo(1, 22, 10, 22, 11, 15); x.stroke(); dot(0, 12, 2.6);
    if (!coat.d) { x.fillStyle = "rgba(240,150,170,.38)"; x.beginPath(); x.ellipse(-25, 15, 6.5, 4, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(25, 15, 6.5, 4, 0, 0, 7); x.fill(); }
    return c;
  };
  const cache = {};
  const sprite = (a, b, r) => cache[a + "_" + b + "_" + r] || (cache[a + "_" + b + "_" + r] = draw(coats[a], faces[b], r));

  /* стенки: слева, дно, справа; стол */
  const wall = [[96, 408, 132, 536], [132, 536, 190, 566], [190, 566, 450, 566], [450, 566, 508, 536], [508, 536, 544, 408]];
  const TABLE = 606, H = 1 / 240, G = 2300;
  let cats = [], queue = 0, raf = 0, open = false, quiet = 0, deck = [];
  const pick = () => { if (!deck.length) deck = coats.flatMap((_, a) => faces.map((_, b) => [a, b])).sort(() => Math.random() - .5); return deck.pop(); };
  const spawn = () => {
    const [a, b] = pick(), r = [29, 33, 37][Math.random() * 3 | 0], x = 230 + Math.random() * 180, y = -50 - Math.random() * 60;
    cats.push({ x, y, px: x - (Math.random() - .5) * 2, py: y - 4, r, a: Math.random() * 6.28, w: (Math.random() - .5) * .04, im: sprite(a, b, r), o: 1 });
  };
  const inside = c => !c.table && c.x > 86 && c.x < 554 && c.y > 120;

  const step = () => {
    for (const c of cats) { const vx = (c.x - c.px) * .9985, vy = (c.y - c.py) * .9985; c.px = c.x; c.py = c.y; c.x += vx; c.y += vy + G * H * H; c.hit = 0; }
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < cats.length; i++) for (let j = i + 1; j < cats.length; j++) {
        const A = cats[i], B = cats[j], dx = B.x - A.x, dy = B.y - A.y, R = (A.r + B.r) * .97, q = dx * dx + dy * dy;
        if (q >= R * R || q < 1e-6) continue;
        const l = Math.sqrt(q), m = (R - l) / l * .43;
        A.x -= dx * m; A.y -= dy * m; B.x += dx * m; B.y += dy * m; A.hit = B.hit = 1;
      }
      if (!open) for (const c of cats) {
        for (const s of wall) {
          const ex = s[2] - s[0], ey = s[3] - s[1], t = Math.max(0, Math.min(1, ((c.x - s[0]) * ex + (c.y - s[1]) * ey) / (ex * ex + ey * ey)));
          const nx = c.x - s[0] - ex * t, ny = c.y - s[1] - ey * t, l = Math.hypot(nx, ny);
          if (l < c.r && l > 1e-4) { c.x += nx / l * (c.r - l); c.y += ny / l * (c.r - l); c.hit = 1; }
        }
        if (c.y > TABLE - c.r && (c.x < 128 || c.x > 512)) { c.y = TABLE - c.r; c.hit = 1; c.table = 1; }
      }
    }
    for (const c of cats) {
      if (c.hit) { c.px += (c.x - c.px) * .028; c.py += (c.y - c.py) * .028; c.w += ((c.x - c.px) / c.r - c.w) * .12; }
      c.a += c.w;
      if (c.table || c.x < -20 || c.x > N + 20) c.o -= H * .9;
    }
    cats = cats.filter(c => c.o > 0 && c.y < N + 120);
  };
  const paint = () => {
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, N, N);
    for (const c of cats) { g.save(); g.globalAlpha = Math.max(0, c.o); g.translate(c.x, c.y); g.rotate(c.a); const s = c.im.width / DPR; g.drawImage(c.im, -s / 2, -s / 2, s, s); g.restore(); }
  };
  const word = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? "котик" : a > 1 && a < 5 && (b < 12 || b > 14) ? "котика" : "котиков"; };
  let shown = -1;
  const label = () => {
    const n = cats.filter(inside).length; if (n === shown) return; shown = n;
    out.textContent = n ? `В пепельнице ${n} ${word(n)}` : "В пепельнице пусто"; dump.hidden = !n;
  };
  let acc = 0, prev = 0, drop = 0;
  const loop = t => {
    acc += Math.min(.034, (t - prev) / 1000 || 0); prev = t;
    while (acc > H) { acc -= H; drop -= H; if (queue && drop <= 0) { spawn(); queue--; drop = .075; } step(); }
    paint();
    const move = cats.reduce((m, c) => Math.max(m, Math.hypot(c.x - c.px, c.y - c.py)), 0);
    quiet = move < .035 && !queue && cats.every(c => c.o === 1) ? quiet + 1 : 0;
    if (quiet > 25 || (!cats.length && !queue)) { raf = 0; label(); return; }
    raf = requestAnimationFrame(loop);
  };
  const run = () => { quiet = 0; if (!raf) { prev = performance.now(); raf = requestAnimationFrame(loop); } };
  const instant = () => { for (let i = 0; i < 1500; i++) { if (queue && i % 24 === 0) { spawn(); queue--; } step(); } paint(); label(); };

  let tick = 0;
  btn.addEventListener("click", () => {
    if (open) return;
    if (cats.length + queue > 30) { shown = -1; out.textContent = "Больше не влезет. Вытряхни пепельницу"; dump.hidden = false; return; }
    queue += 5; stage.classList.remove("is-hit"); void stage.offsetWidth; stage.classList.add("is-hit");
    if (calm) { instant(); return; }
    run(); clearInterval(tick); tick = setInterval(() => { label(); if (!raf) clearInterval(tick); }, 300);
  });
  dump.addEventListener("click", () => {
    queue = 0;
    const done = () => { cats = []; open = false; shown = -1; paint(); label(); btn.focus({ preventScroll: true }); };
    if (calm) { done(); return; }
    open = true; cats.forEach(c => { c.px = c.x - (Math.random() - .5) * 7; c.py = c.y + 2.6 + Math.random() * 1.8; c.w = (Math.random() - .5) * .05; });
    run(); setTimeout(done, 1200);
  });
})();
