(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const homeHref = $(".logo") ? $(".logo").getAttribute("href") : "index.html";
  const thanks = homeHref.replace(/index\.html$/, "spasibo.html");

  /* меню */
  const burger = $(".burger"), nav = $("#nav");
  if (burger) {
    const set = o => { burger.setAttribute("aria-expanded", String(o)); nav.classList.toggle("is-open", o); };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("is-open")) { set(false); burger.focus(); } });
    document.addEventListener("click", e => { if (!e.target.closest(".top__bar")) set(false); });
    if (document.body.dataset.page === "portfolio") nav.children[1].setAttribute("aria-current", "page");
  }

  /* статистика: включается только при номере в настройках и согласии */
  const gid = $('meta[name="ga-id"]')?.content;
  const mem = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const track = (n, p) => window.gtag && window.gtag("event", n, { ...p, transport_type: "beacon" });
  const startGA = () => {
    const s = document.createElement("script"); s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gid); document.head.append(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date()); window.gtag("config", gid);
  };
  if (gid) {
    const v = mem.get("stat");
    if (v === "yes") startGA();
    else if (v !== "no") {
      const d = document.createElement("div"); d.className = "cookie"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Статистика посещений");
      d.innerHTML = '<p>Можно посчитать твой визит через Google Analytics? Он сохранит файлы cookie.</p><div><button class="btn btn--dark btn--s" data-v="yes">Можно</button><button class="btn btn--line btn--s" data-v="no">Не нужно</button></div>';
      d.addEventListener("click", e => { const a = e.target.dataset.v; if (!a) return; mem.set("stat", a); if (a === "yes") startGA(); d.remove(); });
      document.body.append(d);
    }
  }

  /* переход в Telegram: он в новой вкладке, тут страница «Спасибо» */
  const goThanks = iz => setTimeout(() => { location.href = thanks + "?iz=" + iz; }, 350);
  $$("a[data-spasibo]").forEach(a => a.addEventListener("click", e => {
    track("telegram_click", { target: a.dataset.spasibo });
    if (document.body.dataset.page !== "spasibo" && !e.ctrlKey && !e.metaKey && !e.shiftKey) goThanks(a.dataset.spasibo);
  }));
  const tx = $("#th-text");
  if (tx) {
    const iz = new URLSearchParams(location.search).get("iz"), again = $("#th-again");
    if (iz === "ls") { tx.textContent = "Личка Пепел открылась в соседней вкладке."; again.href = "https://t.me/Ashessi"; }
    if (iz === "kanal") tx.textContent = "Канал открылся в соседней вкладке. Осталось нажать «Подписаться».";
    if (iz === "forma") {
      let m = ""; try { m = sessionStorage.getItem("msg") || ""; } catch {}
      again.href = "https://t.me/Ashessi" + (m ? "?text=" + encodeURIComponent(m) : "");
      tx.textContent = "Личка открылась в соседней вкладке, текст уже в поле. Осталось нажать «Отправить».";
    }
  }

  /* форма */
  const form = $("#form");
  if (form) {
    const f = $$("input,textarea", form);
    const check = el => {
      const ok = el.value.trim().length > 0;
      $("#" + el.getAttribute("aria-describedby")).hidden = ok; el.setAttribute("aria-invalid", String(!ok)); return ok;
    };
    f.forEach(el => el.addEventListener("input", () => { if (el.hasAttribute("aria-invalid")) check(el); }));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const bad = f.filter(el => !check(el)); if (bad.length) { bad[0].focus(); return; }
      const text = `Привет! Меня зовут ${f[0].value.trim()}.\n${f[1].value.trim()}`;
      try { sessionStorage.setItem("msg", text); } catch {}
      window.open("https://t.me/Ashessi?text=" + encodeURIComponent(text), "_blank", "noopener");
      track("form_open_telegram", {}); goThanks("forma");
    });
  }

  /* лента рисунков */
  const strip = $("#strip");
  if (strip) {
    const bt = $$("[data-strip]");
    const upd = () => { bt[0].disabled = strip.scrollLeft < 8; bt[1].disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 8; };
    bt.forEach(b => b.addEventListener("click", () => {
      const d = +b.dataset.strip, pad = parseFloat(getComputedStyle(strip).paddingLeft), first = $(".work", strip).offsetLeft;
      const it = $$(".work", strip).map(w => w.offsetLeft - first), x = strip.scrollLeft;
      const to = d > 0 ? it.find(v => v > x + 8) : it.filter(v => v < x - 8).pop();
      strip.scrollTo({ left: to ?? (d > 0 ? strip.scrollWidth : 0), behavior: calm ? "auto" : "smooth" });
    }));
    strip.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); addEventListener("load", upd); upd();
  }

  /* просмотр */
  const lb = $(".lb"), wd = $("#works-data");
  if (lb && wd) {
    const W = JSON.parse(wd.textContent), im = $("img", lb); let i = 0, from = null;
    const show = k => {
      i = (k + W.length) % W.length; const w = W[i];
      im.src = w.s; im.alt = w.a; im.width = w.w; im.height = w.h;
      $(".lb__t", lb).textContent = w.t; $(".lb__n", lb).textContent = w.n; $(".lb__p", lb).href = w.p;
      if (!calm) im.animate([{ opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 400, easing: "ease-out" });
    };
    $$("[data-open]").forEach(b => b.addEventListener("click", () => {
      from = b; show(+b.dataset.open); lb.showModal(); document.documentElement.style.overflow = "hidden"; track("work_open", { work: W[i].t });
    }));
    lb.addEventListener("click", e => {
      const b = e.target.closest("[data-lb]");
      if (b) { if (b.dataset.lb === "close") lb.close(); else show(i + +b.dataset.lb); }
      else if (!e.target.closest("img,figcaption")) lb.close();
    });
    lb.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); });
    let sx = 0;
    lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); });
    lb.addEventListener("close", () => { document.documentElement.style.overflow = ""; if (from) from.focus({ preventScroll: true }); });
  }

  /* кнопка, которая тянется к курсору */
  if (!calm && matchMedia("(hover:hover)").matches) $$("[data-magnet]").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--x", ((e.clientX - r.left - r.width / 2) * .16).toFixed(1) + "px");
      b.style.setProperty("--y", ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + "px");
    });
    b.addEventListener("pointerleave", () => { b.style.setProperty("--x", "0px"); b.style.setProperty("--y", "0px"); });
  });

  /* раскраска на баннере */
  const ban = $("#banner");
  if (ban) {
    const c = $(".banner__paint", ban), x = c.getContext("2d"); let last = null;
    const size = () => {
      const w = Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 2)), h = Math.round(w * 282 / 736);
      if (!w || c.width === w) return;
      const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; o.getContext("2d").drawImage(c, 0, 0);
      c.width = w; c.height = h; x.drawImage(o, 0, 0, w, h);
    };
    new ResizeObserver(size).observe(ban); size();
    ban.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), k = c.width / r.width, p = [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
      if (last) {
        x.strokeStyle = "#fff"; x.lineCap = x.lineJoin = "round"; x.lineWidth = c.width * .05;
        x.beginPath(); x.moveTo(last[0], last[1]); x.lineTo(p[0], p[1]); x.stroke(); ban.classList.add("is-painted");
      }
      last = p;
    });
    ["pointerleave", "pointercancel", "pointerup"].forEach(n => ban.addEventListener(n, () => { last = null; }));
  }
})();
