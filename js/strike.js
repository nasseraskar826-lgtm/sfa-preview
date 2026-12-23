// The last shot. Canvas 2D: wall, banner, goal, net and keeper. The ball itself is Ball.
const Strike = (() => {
  const box = document.getElementById('strike'), cv = document.getElementById('goal'), c = cv.getContext('2d');
  const call = document.getElementById('call'), sub = document.getElementById('sub'), done = box.querySelector('.done'), corners = box.querySelector('.corners'), spot = document.getElementById('spot1');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wall = new Image(), crest = new Image(); let art = false;
  const load = () => { if (art) return; art = true; wall.onload = crest.onload = () => { back = null; if (!raf) frame(performance.now(), true); }; wall.src = 'assets/wall.webp'; crest.src = 'assets/crest.webp'; };
  let W = 0, H = 0, g = {}, state = 'wait', shot = null, tries = 0, scored = false, hit = null, raf = 0, last = 0, kx = 0, dir = 1, dive = 0, dk = 0, back;
  const player = () => { const n = document.getElementById('kname').value.trim(); return n ? n + ' is' : 'You are'; };

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    const w = Math.min(W * .86, H * .88, 820), h = w * .36, y = H * (W < 760 ? .575 : .66); g = { x: W / 2 - w / 2, y: y - h, w, h, b: y }; back = null;
  }
  function backdrop() {
    back = document.createElement('canvas'); const d = Math.min(devicePixelRatio || 1, 2); back.width = W * d; back.height = H * d; const b = back.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0);
    let s = b.createLinearGradient(0, 0, 0, g.b); s.addColorStop(0, '#0b1d47'); s.addColorStop(1, '#0a1838'); b.fillStyle = s; b.fillRect(0, 0, W, H);
    const wh = g.h * 1.02, wt = g.b - wh - g.h * .03;
    if (wall.complete && wall.naturalWidth) { const ww = wh * wall.naturalWidth / wall.naturalHeight; for (let x = W / 2 - ww / 2 - Math.ceil(W / ww) * ww, i = 0; x < W; x += ww, i++) { b.save(); if (i % 2) { b.translate(x + ww, 0); b.scale(-1, 1); b.drawImage(wall, 0, wt, ww + 1, wh); } else b.drawImage(wall, x, wt, ww + 1, wh); b.restore(); } b.fillStyle = '#0a1838a8'; b.fillRect(0, wt, W, wh); }
    b.fillStyle = '#c7d3e4'; b.fillRect(0, wt - 5, W, 5);
    // the academy's own banner above the wall
    const side = g.x > 270, bw = side ? Math.min(g.x * .78, 330) : g.w * .46, bh = bw * .235, bx = side ? g.x * .52 - bw / 2 : W / 2 - bw / 2, by = side ? wt + wh * .16 : wt - bh - 8; b.fillStyle = '#b9ddf3'; b.fillRect(bx, by, bw, bh);
    if (crest.complete && crest.naturalWidth) { const ch = bh * .82; b.drawImage(crest, bx + bw * .06, by + bh * .09, ch * .948, ch); }
    b.fillStyle = '#0a1c44'; b.textBaseline = 'alphabetic'; b.font = `italic 900 expanded ${bh * .42}px Archivo, sans-serif`; b.fillText('STRIKE', bx + bw * .33, by + bh * .56); b.font = `italic 700 ${bh * .185}px Archivo, sans-serif`; b.fillText('FOOTBALL ACADEMY', bx + bw * .335, by + bh * .8);
    // ground, seen from behind the ball
    s = b.createLinearGradient(0, g.b, 0, H); s.addColorStop(0, '#173a7c'); s.addColorStop(1, '#0d2355'); b.fillStyle = s; b.fillRect(0, g.b - 1, W, H - g.b + 1);
    const D = H - g.b, vx = W / 2, vy = g.b - g.h * 1.6, at = (x, y) => vx + (x - vx) * (y - vy) / (g.b - vy);
    b.fillStyle = '#ffffff0b'; for (let i = 0; i < 6; i += 2) { const y0 = g.b + D * (i / 6) ** 1.5, y1 = g.b + D * ((i + 1) / 6) ** 1.5; b.fillRect(0, y0, W, y1 - y0); }
    b.strokeStyle = '#ffffffd9'; b.lineWidth = 4; const ln = (...p) => { b.beginPath(); p.forEach(([x, y], i) => i ? b.lineTo(x, y) : b.moveTo(x, y)); b.stroke(); };
    ln([0, g.b], [W, g.b]); const y6 = g.b + D * .2, a = g.x - g.w * .17, z = g.x + g.w * 1.17; ln([a, g.b], [at(a, y6), y6], [at(z, y6), y6], [z, g.b]);
    // light from both sides
    for (const [x, o] of [[W * .06, .5], [W * .94, .5]]) { const r = b.createRadialGradient(x, g.y - g.h * .9, 0, x, g.y - g.h * .9, W * .3 + 140); r.addColorStop(0, `rgba(226,240,255,${o})`); r.addColorStop(.12, 'rgba(180,214,255,.2)'); r.addColorStop(1, 'rgba(120,170,240,0)'); b.fillStyle = r; b.fillRect(0, 0, W, H); }
  }
  function net(t) {
    const nx = 26, ny = 10, amp = hit ? Math.exp(-(t - hit.t) / 420) * Math.cos((t - hit.t) / 95) : 0;
    const pt = (i, j) => { let u = i / nx, v = j / ny, x = g.x + g.w * (.035 + .93 * u), y = g.y + g.h * (.05 + .95 * v); if (hit) { const dx = x - hit.x, dy = y - hit.y, k = Math.exp(-(dx * dx + dy * dy) / (2 * (g.h * .27) ** 2)); x -= dx * k * .55 * (amp + .25); y -= dy * k * .55 * (amp + .25) - k * amp * 7; } return [x, y]; };
    c.strokeStyle = '#ffffff61'; c.lineWidth = 1.2; c.beginPath();
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = pt(i, j); i ? c.lineTo(...p) : c.moveTo(...p); }
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const p = pt(i, j); j ? c.lineTo(...p) : c.moveTo(...p); }
    c.stroke();
  }
  function keeper() {
    const s = g.h * .74, x = W / 2 + kx * g.w / 2, bob = state === 'dive' ? 0 : Math.abs(Math.sin(last / 210)) * s * .035;
    c.save(); c.translate(x, g.b + 2); c.fillStyle = '#06102b66'; c.beginPath(); c.ellipse(0, 2, s * .34, s * .05, 0, 0, 7); c.fill();
    c.translate(0, -bob - Math.abs(dive) * s * .1); c.rotate(dive * 1.12);
    const limb = (w, col, ...p) => { c.strokeStyle = col; c.lineWidth = w * s; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a * s, b * s) : c.moveTo(a * s, b * s)); c.stroke(); };
    const skin = '#c98f68', kit = '#ffb21a', dark = '#0a1c44', up = Math.min(1, Math.abs(dive) * 1.6);
    for (const k of [-1, 1]) { limb(.095, skin, [k * .1, -.36], [k * .17, -.22], [k * .165, -.12]); limb(.09, dark, [k * .168, -.17], [k * .16, -.05]); limb(.07, '#fff', [k * .155, -.02], [k * .23, -.02]); }
    c.fillStyle = dark; c.beginPath(); c.moveTo(-.145 * s, -.46 * s); c.lineTo(.145 * s, -.46 * s); c.lineTo(.215 * s, -.26 * s); c.lineTo(.075 * s, -.235 * s); c.lineTo(0, -.34 * s); c.lineTo(-.075 * s, -.235 * s); c.lineTo(-.215 * s, -.26 * s); c.closePath(); c.fill();
    for (const k of [-1, 1]) { const hx = k * (.42 - up * .18), hy = -.62 - up * .5; limb(.105, kit, [k * .16, -.76], [k * (.33 - up * .08), -.66 - up * .18]); limb(.075, skin, [k * (.33 - up * .08), -.66 - up * .18], [hx, hy]); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx * s, hy * s, .075 * s, 0, 7); c.fill(); }
    c.fillStyle = kit; c.beginPath(); c.moveTo(-.2 * s, -.82 * s); c.lineTo(.2 * s, -.82 * s); c.lineTo(.145 * s, -.42 * s); c.lineTo(-.145 * s, -.42 * s); c.closePath(); c.fill(); c.fillStyle = '#0a1c4424'; c.beginPath(); c.moveTo(.05 * s, -.82 * s); c.lineTo(.2 * s, -.82 * s); c.lineTo(.145 * s, -.42 * s); c.lineTo(.03 * s, -.42 * s); c.fill();
    c.fillStyle = dark; c.textAlign = 'center'; c.font = `850 condensed ${.24 * s}px Archivo, sans-serif`; c.fillText('1', 0, -.54 * s);
    c.fillStyle = skin; c.beginPath(); c.ellipse(0, -.95 * s, .085 * s, .105 * s, 0, 0, 7); c.fill(); c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(0, -.99 * s, .095 * s, .08 * s, 0, Math.PI, 0); c.fill();
    c.restore();
  }
  function frame(t, once) {
    if (!W) size(); if (!back) backdrop();
    const dt = Math.min(40, t - last || 16); last = t;
    if (state === 'ready' && !still) { kx += dir * dt * (tries > 1 ? .00042 : .0006); if (Math.abs(kx) > .5) { dir = -Math.sign(kx); } }
    if (state === 'dive') { const k = Math.min(1, (t - shot.t0 - 150) / 430); if (k > 0) { const e = 1 - (1 - k) ** 2; kx = shot.k0 + (shot.kt - shot.k0) * e; dive = shot.lean * e; } }
    else if (state !== 'over') dive *= .9;
    c.clearRect(0, 0, W, H); c.drawImage(back, 0, 0, W, H); net(t);
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(7, g.w * .014); c.lineJoin = 'round'; c.lineCap = 'butt'; keeper();
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(7, g.w * .014); c.lineJoin = 'miter'; c.lineCap = 'butt'; c.beginPath(); c.moveTo(g.x, g.b + 2); c.lineTo(g.x, g.y); c.lineTo(g.x + g.w, g.y); c.lineTo(g.x + g.w, g.b + 2); c.stroke();
    if (shot) fly(t);
    if (!once && raf) raf = requestAnimationFrame(frame);
  }
  const home = () => ({ x: W * parseFloat(getComputedStyle(spot).left) / W, y: spot.offsetTop });
  function fly(t) {
    const top = box.offsetTop, dur = still ? 1 : 620, k = Math.min(1, (t - shot.t0) / dur), e = 1 - (1 - k) ** 1.7, S = shot;
    if (!S.end) {
      const x = S.a.x + (S.b.x - S.a.x) * e + Math.sin(k * Math.PI) * S.bend, y = S.a.y + (S.b.y - S.a.y) * e - Math.sin(k * Math.PI) * g.h * .16, z = 1 - .56 * e;
      Ball.roll((x - S.px) * 2.2, (y - S.py) * 2.2); S.px = x; S.py = y; Ball.at(x, y + top, z);
      if (k === 1) { S.end = t; land(t); }
    } else {
      const q = Math.min(1, (t - S.end) / (still ? 1 : 760));
      let x = S.b.x, y = S.b.y, z = .44;
      if (S.res === 'goal') { const f = g.b - Ball.r * .34; y = q < .55 ? S.b.y + (f - S.b.y) * (q / .55) ** 2 : f - Math.abs(Math.sin((q - .55) / .45 * Math.PI)) * g.h * .1 * (1 - q); }
      else if (S.res === 'saved') { x = S.b.x + S.out * g.w * .34 * q; y = S.b.y + (g.b + g.h * .34 - S.b.y) * q - Math.sin(q * Math.PI) * g.h * .3; z = .44 + .2 * q; }
      else { x = S.b.x + S.out * g.w * .1 * q; y = S.b.y - g.h * .35 * q; z = .44 - .16 * q; }
      Ball.roll((x - S.px) * 2, (y - S.py) * 2); S.px = x; S.py = y; Ball.at(x, y + top, z);
      if (q === 1) shot = null;
    }
  }
  function land(t) {
    const S = shot, dx = Math.abs(S.b.x - (W / 2 + kx * g.w / 2)) / g.w, over = S.b.y < g.y || S.b.x < g.x || S.b.x > g.x + g.w, high = (g.b - S.b.y) / g.h;
    S.out = Math.sign(S.b.x - W / 2) || 1;
    S.res = over ? 'wide' : dx < (high > .74 ? .075 : .125) ? 'saved' : 'goal';
    box.classList.toggle('goal', S.res === 'goal');
    if (S.res === 'goal') { hit = { x: S.b.x, y: S.b.y, t }; scored = true; call.textContent = 'Goal.'; sub.textContent = `${player()} on the scoresheet. Now make it official.`; }
    else { tries++; call.textContent = S.res === 'saved' ? 'Saved.' : 'Off target.'; sub.textContent = 'Every repetition makes the difference. Go again.'; }
    state = 'over'; done.hidden = S.res !== 'goal'; corners.hidden = S.res === 'goal';
    if (S.res !== 'goal') setTimeout(() => { if (state === 'over' && !box.classList.contains('goal')) reset(true); }, 1500);
    dispatchEvent(new CustomEvent('shot', { detail: S.res }));
  }
  function shoot(nx, ny) { // nx from -1 to 1 across the goal, ny 0 on the grass to 1 at the bar
    if (state !== 'ready') return; const a = home(), b = { x: W / 2 + nx * g.w / 2, y: g.b - ny * g.h }; if (ny * g.h < Ball.r * .45 && Math.abs(nx) < 1) b.y = g.b - Ball.r * .45;
    const lead = Math.max(-.86, Math.min(.86, nx)), reach = Math.min(.42, Math.abs(lead - kx)) * (tries > 1 ? .55 : .8);
    shot = { t0: performance.now(), a, b, px: a.x, py: a.y, bend: (nx - .1) * -W * .03, k0: kx, kt: kx + Math.sign(lead - kx) * reach, lean: Math.max(-1, Math.min(1, (lead - kx) * 1.7)) };
    state = 'dive'; call.textContent = '…'; sub.textContent = ''; hit = null; if (!raf) run(true);
  }
  function reset(focus) { shot = null; hit = null; state = 'ready'; box.classList.remove('goal'); done.hidden = true; corners.hidden = false; const a = home(); Ball.at(a.x, a.y + box.offsetTop); Ball.draw(); if (focus) { call.textContent = 'Your turn. Take the shot.'; sub.textContent = 'Tap the goal to shoot.'; } }
  const run = on => { if (on && !raf) raf = requestAnimationFrame(frame); if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };

  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y > g.b + g.h * .4) return; shoot((x - W / 2) / (g.w / 2), Math.min(1.5, (g.b - y) / g.h)); });
  corners.addEventListener('click', e => { const b = e.target.closest('[data-aim]'); if (b) shoot(+b.dataset.aim, .3 + Math.random() * .45); });
  document.getElementById('again').addEventListener('click', () => { tries = 0; reset(true); });
  new IntersectionObserver(es => run(es[0].isIntersecting)).observe(box);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '1400px' }).observe(box);
  document.fonts?.ready.then(() => { back = null; });
  return { resize() { size(); if (state === 'ready' || state === 'over') { if (state === 'over') reset(true); else reset(); } if (!raf) frame(performance.now(), true); },
    dock() { if (state === 'wait') reset(); }, undock() { if (state !== 'wait') { reset(true); state = 'wait'; } }, get busy() { return state === 'dive' || state === 'over'; }, get scored() { return scored; } };
})();
