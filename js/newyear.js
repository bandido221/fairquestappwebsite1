/* =========================================================
   FairQuest — Happy New Year animations
   Plays once per visit when the page opens, Jan 1–5 only.
   © 2026 FairQuest. All rights reserved.
   ========================================================= */
(function () {
  // ===== CONFIG =====
  const NY_FROM   = "2027-01-01";
  const NY_UNTIL  = "2027-01-05";
  const NY_YEAR   = "2027";
  const NY_EFFECTS = ["splash", "fireworks", "confetti", "bubbles"];  // pick any: "splash", "fireworks", "confetti", "bubbles"
  // ==================

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- shared canvas ---------- */
  function makeCanvas(z) {
    const c = document.createElement("canvas");
    c.style.cssText = `position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:${z || 99990};`;
    document.body.appendChild(c);
    const fit = () => { c.width = innerWidth; c.height = innerHeight; };
    fit(); addEventListener("resize", fit);
    return { c, ctx: c.getContext("2d"), done() { removeEventListener("resize", fit); c.remove(); } };
  }
  const GOLDS = ["#f1df99", "#c9a84c", "#ffffff", "#e8b04a", "#ff9f43", "#8a6a1a"];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- 1. Fireworks ---------- */
  function fireworks(ms = 5000) {
    const { c, ctx, done } = makeCanvas();
    let parts = [], rockets = [];
    const end = Date.now() + ms;
    const launch = () => rockets.push({ x: c.width * (0.15 + Math.random() * 0.7), y: c.height, vy: -(7 + Math.random() * 3), ty: c.height * (0.15 + Math.random() * 0.3), col: pick(GOLDS) });
    const boom = (x, y, col) => { for (let i = 0; i < 80; i++) { const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 70 + Math.random() * 30, col }); } };
    launch(); launch();
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      if (Date.now() < end && Math.random() < 0.05) launch();
      rockets = rockets.filter(r => { r.y += r.vy; ctx.fillStyle = r.col; ctx.fillRect(r.x, r.y, 3, 8); if (r.y <= r.ty) { boom(r.x, r.y, r.col); return false; } return true; });
      parts = parts.filter(p => p.life > 0);
      parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.life--; ctx.globalAlpha = Math.min(1, p.life / 60); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      if (Date.now() < end || parts.length || rockets.length) requestAnimationFrame(tick); else done();
    })();
  }

  /* ---------- 2. Confetti rain ---------- */
  function confetti(ms = 4500) {
    const { c, ctx, done } = makeCanvas();
    const end = Date.now() + ms;
    let bits = [];
    const add = (n) => { for (let i = 0; i < n; i++) bits.push({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, vy: 2 + Math.random() * 3, vx: -1 + Math.random() * 2, r: Math.random() * 6, vr: -0.2 + Math.random() * 0.4, col: pick(GOLDS) }); };
    add(160);
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      if (Date.now() < end && bits.length < 260) add(4);
      bits = bits.filter(b => b.y < c.height + 30);
      bits.forEach(b => { b.y += b.vy; b.x += b.vx + Math.sin(b.y / 30); b.r += b.vr; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.col; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.r))); ctx.restore(); });
      if (Date.now() < end || bits.length) requestAnimationFrame(tick); else done();
    })();
  }

  /* ---------- 3. Champagne bubbles ---------- */
  function bubbles(ms = 5000) {
    const { c, ctx, done } = makeCanvas();
    const end = Date.now() + ms;
    let bs = [];
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      if (Date.now() < end) for (let i = 0; i < 3; i++) bs.push({ x: Math.random() * c.width, y: c.height + 10, r: 2 + Math.random() * 7, vy: 1.5 + Math.random() * 2.5, w: Math.random() * 6 });
      bs = bs.filter(b => b.y > -20);
      bs.forEach(b => { b.y -= b.vy; b.w += 0.05; const x = b.x + Math.sin(b.w) * 8; ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, 7); ctx.strokeStyle = "rgba(241,223,153,0.8)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = "rgba(241,223,153,0.15)"; ctx.fill(); });
      if (Date.now() < end || bs.length) requestAnimationFrame(tick); else done();
    })();
  }

  /* ---------- 4. "Happy New Year 2027" splash ---------- */
  function splash(ms = 3200) {
    if (!document.getElementById("fqNySplashCss")) {
      const st = document.createElement("style");
      st.id = "fqNySplashCss";
      st.textContent = `
        .fq-ny{position:fixed;inset:0;z-index:99995;display:flex;flex-direction:column;align-items:center;justify-content:center;
          background:radial-gradient(ellipse at center,rgba(26,18,8,.92),rgba(13,10,4,.97));text-align:center;padding:20px;cursor:pointer;
          animation:fqNyOut .6s ease forwards;animation-delay:var(--out)}
        .fq-ny small{font:600 .9rem 'Domine',serif;letter-spacing:.3em;text-transform:uppercase;color:#c9a84c;opacity:0;animation:fqNyUp .7s ease .2s forwards}
        .fq-ny h2{font-family:'Cinzel',serif;font-size:clamp(2rem,7vw,4.5rem);margin:.15em 0;color:#f1df99;opacity:0;animation:fqNyUp .8s ease .45s forwards}
        .fq-ny .yr{font-family:'Cinzel',serif;font-weight:700;font-size:clamp(4rem,18vw,11rem);line-height:1;
          background:linear-gradient(180deg,#fff6cf,#c9a84c 55%,#8a6a1a);-webkit-background-clip:text;background-clip:text;color:transparent;
          opacity:0;transform:scale(.6);animation:fqNyPop .9s cubic-bezier(.2,1.4,.4,1) .8s forwards;filter:drop-shadow(0 0 24px rgba(201,168,76,.45))}
        .fq-ny p{font-family:'Domine',serif;color:rgba(241,223,153,.75);margin-top:.8em;opacity:0;animation:fqNyUp .7s ease 1.3s forwards}
        @keyframes fqNyUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        @keyframes fqNyPop{to{opacity:1;transform:scale(1)}}
        @keyframes fqNyOut{to{opacity:0;visibility:hidden}}`;
      document.head.appendChild(st);
    }
    const el = document.createElement("div");
    el.className = "fq-ny";
    el.style.setProperty("--out", ms + "ms");
    el.innerHTML = `<small>FairQuest wishes you a</small><h2>Happy New Year</h2><div class="yr">${NY_YEAR}</div><p>Huzzah! Here's to a new season of fairs. \u{1F37B}</p>`;
    el.addEventListener("click", () => el.remove());
    el.addEventListener("animationend", (e) => { if (e.animationName === "fqNyOut") el.remove(); });
    document.body.appendChild(el);
  }

  const EFFECTS = { fireworks, confetti, bubbles, splash };

  function play(list) {
    (Array.isArray(list) ? list : [list]).forEach(name => {
      if (name === "splash") EFFECTS.splash();
      else if (EFFECTS[name]) setTimeout(EFFECTS[name], list.includes && list.includes("splash") ? 600 : 0);
    });
  }
  window.FQNewYear = { play };

  /* ---------- auto-play on the real page ---------- */
  if (window.FQ_NY_PREVIEW) return;          // the preview page plays effects from its buttons
  if (reduceMotion) return;
  const now = new Date();
  if (now < new Date(NY_FROM + "T00:00:00") || now > new Date(NY_UNTIL + "T23:59:59")) return;
  try { if (sessionStorage.getItem("fqNySeen")) return; sessionStorage.setItem("fqNySeen", "1"); } catch {}
  const go = () => play(NY_EFFECTS);
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();
