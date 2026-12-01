/* 404: лапка выкатывает клубок на место нуля и ложится рядом, нитка тянется к ней */
(() => {
  const $ = id => document.getElementById(id), scene = $("scene"), ball = $("ball"), yarn = $("yarn"), paw = $("paw"), th = [$("thread"), $("thread2")];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const R = 150, X0 = 600, Y = 350, FLOOR = 500, REST = { x: 905, y: 572, a: 15 };
  const fit = () => scene.setAttribute("viewBox", innerWidth < 700 ? "140 150 896 540" : "0 150 1200 540"); fit(); addEventListener("resize", fit);
  const out = t => 1 - Math.pow(1 - t, 3), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t, cl = t => Math.max(0, Math.min(1, t));
  const set = (bx, px, py, pa, slack) => {
    ball.setAttribute("transform", `translate(${bx} ${Y})`); yarn.setAttribute("transform", `rotate(${(bx - X0) / R * 57.3})`);
    paw.setAttribute("transform", `translate(${px} ${py}) rotate(${pa})`);
    const sx = bx + 30, sy = FLOOR - 1, ex = px + 2, ey = py + 4, d = ex - sx;
    const p = `M${sx} ${sy}C${sx + d * .35} ${sy + 12} ${sx + d * .2} ${mix(sy + 14, 590, slack)} ${sx + d * .5} ${mix(sy + 10, 592, slack)}S${ex - d * .22} ${mix(ey, 540, slack)} ${ex} ${ey}`;
    th.forEach(t => t.setAttribute("d", p));
  };
  const ROLL = 1250, BACK = 900, START = 1900; let raf = 0;
  const play = () => {
    cancelAnimationFrame(raf); const t0 = performance.now();
    const ballX = t => { const k = cl(t / ROLL); return k < 1 ? mix(START, X0 - 14, out(k)) : X0 - 14 * Math.exp(-(t - ROLL) / 130) * Math.cos((t - ROLL) / 90); };
    const LET = 760, letX = ballX(LET) + R - 6;
    const frame = now => {
      const t = Math.max(0, now - t0), bx = ballX(t);
      if (t < LET) set(bx, bx + R - 6, 400, 0, 0);
      else { const k = io(cl((t - LET - 120) / BACK)); set(bx, mix(letX, REST.x, k), mix(400, REST.y, k), mix(0, REST.a, k), k); }
      if (t < LET + BACK + 900) raf = requestAnimationFrame(frame); else set(X0, REST.x, REST.y, REST.a, 1);
    };
    raf = requestAnimationFrame(frame);
  };
  set(calm ? X0 : START, calm ? REST.x : START + R, calm ? REST.y : 400, calm ? REST.a : 0, calm ? 1 : 0);
  if (!calm) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(play, 250));
  const again = () => { if (!calm) play(); };
  ball.addEventListener("click", again);
  ball.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); again(); } });
})();
