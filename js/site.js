const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, part = (p, a, b) => clamp((p - a) / (b - a)), soft = t => t * t * (3 - 2 * t);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), wa = (text, to = SFA.whatsapp) => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
root.classList.toggle('fx', !still);
// if a host refuses our own font files, take the same family from Google Fonts
Promise.all([document.fonts.load('italic 900 20px Archivo'), document.fonts.load('500 20px Archivo')]).then(r => { if (r.some(f => !f.length)) throw 0; }).catch(() => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&display=swap'; l.onload = () => document.fonts.load('500 20px Archivo').catch(() => {}).then(() => { again(); dress(); }); document.head.append(l); });

/* content from data.js */
const groups = SFA.groups, tint = ['#cfe6f7', '#a5d3f2', '#74b2e2', '#3f7cc0', '#24539b', '#0b1d47'];
$('#faq').innerHTML = SFA.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
$('#steps').innerHTML = groups.map((g, i) => `<li class="${i > 2 ? 'dk' : ''}" style="--c:${tint[Math.round(i * (tint.length - 1) / (groups.length - 1))]}"><button type="button" data-g="${i}" aria-label="${esc(/\d/.test(g.years) ? 'Born ' + g.years : 'Older players')}"><span>${esc(g.years).split('–').map(y => `<i>${y}</i>`).join('')}</span></button></li>`).join('');
{ // camp dates: past days are crossed out, and the block changes by itself when the camp is over
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, today = iso(new Date()), { days, over } = SFA.camp, next = days.find(d => d >= today);
  const f = (d, o) => new Date(d + 'T12:00').toLocaleDateString('en-GB', o);
  $('#days').innerHTML = days.map(d => `<li class="${d < today ? 'past' : d === today ? 'now' : ''}">${f(d, { weekday: 'short' })}<b>${f(d, { day: 'numeric' })}</b>${f(d, { month: 'short' })}</li>`).join('');
  $('#campline').textContent = today < days[0] ? `${SFA.camp.name} starts ${f(days[0], { day: 'numeric', month: 'long' })}` : `${SFA.camp.name}: next morning ${next ? f(next, { day: 'numeric', month: 'long' }) : ''}`;
  if (!next) { SFA.sessions = SFA.sessions.filter(s => s !== SFA.camp.name); $('#campline').remove(); $('#days').remove(); $('#camph').textContent = over.title; $('#campp').textContent = over.text; const b = $('[data-camp]'); b.dataset.ask = 'your next holiday camp'; b.textContent = over.button; b.style.marginTop = '26px'; }
}
$$('[data-ask]').forEach(a => { a.href = wa(`Hello SFA, I would like to know more about ${a.dataset.ask}.`); a.target = '_blank'; a.rel = 'noopener'; });
const chips = (box, name, list) => { $(box).innerHTML = list.map((s, i) => `<label><input type="radio" id="${name}${i}" name="${name}" value="${esc(s)}"><span>${esc(s)}</span></label>`).join(''); };
chips('#years', 'year', [...groups.map(g => g.years), 'Another year']); chips('#kinds', 'kind', SFA.sessions);

/* the group the ball is standing on */
const steps = $$('#steps li'), now = $('#now'); let group = -1;
function stand(i) {
  if (i === group) return; group = i; const g = groups[i], when = [g.days, g.time].filter(Boolean).join(', ');
  steps.forEach((l, k) => { l.classList.toggle('on', k <= i); l.firstElementChild.setAttribute('aria-pressed', k === i); });
  $('b', now).textContent = /\d/.test(g.years) ? `Born ${g.years.replace('–', ' or ')}` : 'Older players'; $('span', now).textContent = when || (SFA.review ? 'Training days and times: to be added' : 'Ask us for the training days');
}
$('a', now).onclick = () => { $('#year' + group).checked = true; message(); };

/* words that light up as you read */
const words = $('#words');
if (!still) { const w = document.createTreeWalker(words, NodeFilter.SHOW_TEXT), t = []; while (w.nextNode()) t.push(w.currentNode); t.forEach(n => { const f = document.createDocumentFragment(); n.data.split(/(\s+)/).forEach(p => { if (!p.trim()) f.append(p); else { const i = document.createElement('i'); i.textContent = p; f.append(i); } }); n.replaceWith(f); }); }
const lit = $$('i', words);

/* scroll scenes. Every value comes from the scroll position, so they run the same way back. */
const top_ = $('#top'), say = $('.say'), kicker = $('.kicker'), belief = $('.belief'), gs = $('#groups'), eye = $('#eye'), photo = $('.photo'), colour = $('.colour'), pane = $('.frame'), lines = $$('#eye h2 span'), kitS = $('#kit'), shirt = $('#shirt'), strike = $('#strike'), tones = $$('[data-tone]');
// where the ball rolls between the photo and the goal: element, then the point on it (0 to 1 across and down).
// It keeps to gaps, photos and the page edge, so it never sits on words.
const ROAD = {
  wide: [['.man', -.07, .3], ['.man', -.07, .85], ['#training>h2', .9, .5], ['.ways article:first-child img', 1.02, .5], ['.ways article:first-child p', .8, .5], ['.camp>img', .75, .35], ['.camp>img', .86, .9], ['#kit h2', 1.2, .4], ['#shirt', 1.3, .4], ['#shirt', 1.3, .9], ['#kit .fields', 1.5, .5]],
  narrow: [['#coach h2', .96, .1], ['#coach .txt>p', 1.085, 0], ['#coach dl', 1.085, .95], ['.man', .17, .5], ['.man', .3, 1], ['#training>h2', .98, .5], ['.ways article:first-child img', .8, .5], ['.ways article:first-child p', .95, .5], ['.ways article:last-child img', .2, .55], ['.ways article:last-child p', 1.085, 0], ['.ways article:last-child p', 1.085, .9], ['.camp>img', .78, .5], ['.camp .in', 1.07, .12], ['.camp .in', 1.07, .85], ['#kit', .5, -.06], ['#kit', -.015, .06], ['#kit', -.015, .96]]
};
let P = [], T = [];
const curve = y => { let i = 0; while (i < P.length - 2 && y > P[i + 1].y) i++; const a = P[i], b = P[i + 1], h = b.y - a.y || 1, t = clamp((y - a.y) / h), u = 1 - t; return a.x * u * u * (1 + 2 * t) + T[i] * h * u * u * t + b.x * t * t * (3 - 2 * t) - T[i + 1] * h * t * t * u; };
let M = {}, last = null, docked = false, tone = '', queued = false;
function measure() {
  const s = scrollY, W = root.clientWidth, H = $('.stage', top_).offsetHeight, vh = innerHeight, abs = e => e.getBoundingClientRect().top + s, wide = W > 760;
  // step heights: on wide screens the text sits in the free corner above the low steps
  const lo = still ? 24 : wide ? 13 : 11, hi = still ? 100 : wide ? 71 : 49; steps.forEach((l, i) => l.style.setProperty('--h', mix(lo, hi, (i / (steps.length - 1)) ** 1.12) + '%'));
  const inStage = (e, st) => { let x = 0, y = 0; for (let n = e; n && n !== st; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y }; };
  const scene = e => ({ top: abs(e), len: e.offsetHeight - H });
  const k = { x: kicker.offsetLeft, y: kicker.offsetTop, w: kicker.offsetWidth, h: kicker.offsetHeight }, tr = getComputedStyle(kicker).translate.split(' ').map(parseFloat);
  const st = $('.stage', gs), cols = steps.map(l => { const p = inStage(l, st); return { x: p.x + l.offsetWidth / 2, y: p.y, w: l.offsetWidth }; }), rs = Math.min(44, cols[0].w * .31), stop = $('#stop'), sp = inStage(stop, $('.stage', top_));
  M = { W, H, vh, r: Ball.r, bar: $('#bar').offsetHeight, open: scene(top_), groups: scene(gs), eye: scene(eye),
    foot: { x: k.x + k.w * (.099 + tr[0] / 100), y: k.y + k.h * (.905 + (tr[1] || 0) / 100), r: k.h * .0703 }, big: { x: W / 2, y: H * .53, r: Math.min(W * .4, H * .34) },
    stop: { x: sp.x + stop.offsetWidth / 2, y: sp.y + stop.offsetHeight / 2, r: stop.offsetWidth / 2 }, cols: cols.map(c => ({ x: c.x, y: c.y - rs * .96, r: rs })),
    kit: abs(shirt), strike: strike.offsetTop, spot: strike.offsetTop + $('#spot1').offsetTop, tones: tones.map(e => [abs(e), e.dataset.tone]) };
  const b = photo, w = b.clientWidth, h = b.clientHeight, z = Math.max(w / 1500, h / 953), [ox, oy] = getComputedStyle(colour).objectPosition.split(' ').map(v => parseFloat(v) / 100), iw = 1500 * z, ih = 953 * z, X = (w - iw) * ox, Y = (h - ih) * oy, fw = Math.max(120, iw * .17), cx = X + iw * .565, cy = Y + ih * .86;
  M.win = { l: clamp(cx - fw / 2, 14, w), t: clamp(cy - fw * .52, 14, h), r: clamp(w - cx - fw / 2, 14, w), b: clamp(h - cy - fw * .42, 14, h) };
  // the 3D ball lands on the ball in the photo, then takes the road down to the goal
  const E = M.eye.top + M.eye.len; M.shot = { x: X + iw * .579, y: Y + ih * .914, r: iw * .037 }; M.last = M.strike - H * .62;
  P = [{ x: M.shot.x, y: E + M.shot.y }, ...ROAD[wide ? 'wide' : 'narrow'].map(([q, x, y]) => { const e = $(q), o = inStage(e, $('#pitch')); return { x: o.x + e.offsetWidth * x, y: o.y + e.offsetHeight * y }; })]; P.push({ x: P.at(-1).x, y: M.last + H * .56 });
  P = P.filter((q, i, a) => !i || i === a.length - 1 || (q.y > a[i - 1].y + 30 && q.y < a.at(-1).y - 30));
  // harmonic slopes, flat where the ball turns, so it never swings past a point
  const D = P.slice(1).map((q, i) => (q.x - P[i].x) / (q.y - P[i].y || 1)); T = P.map((_, i) => { const a = D[i - 1], b = D[i]; return a === undefined ? b : b === undefined || a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  last = null; tick();
}
const frame = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
const between = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), r: a.r * (b.r / a.r) ** t });
function ballAt(s) { // where the ball is on the screen; fix: it moves with the page, so it does not turn
  const { open: O, groups: G, cols: C, W, H } = M, end = O.top + O.len;
  if (s <= end) { const p = s / O.len; return p < .42 ? between(M.foot, M.big, soft(part(p, .015, .34))) : between(M.big, M.stop, soft(part(p, .42, .62))); }
  if (s < G.top) { // out of the sentence, down past the heading, onto the first step
    const t = part(s, end, G.top), b = between(M.stop, C[0], t), side = W > 760 ? W * .58 : W * 1.015;
    b.x = t < .6 ? mix(M.stop.x, side, soft(part(t, .06, .34))) : mix(side, C[0].x, soft(part(t, .6, 1))); return b;
  }
  if (s <= G.top + G.len) { const u = part((s - G.top) / G.len, .03, .93) * (C.length - 1), i = Math.min(C.length - 2, Math.floor(u)), t = soft(part(u - i, .34, 1)), b = between(C[i], C[i + 1], t); b.y -= 4 * t * (1 - t) * H * .075; b.step = t > .9 ? i + 1 : i; return b; }
  const E = M.eye, B = M.shot, out = E.top + E.len;
  if (s < E.top) { const t = part(s, G.top + G.len, E.top), b = between(C.at(-1), B, t); b.x = mix(C.at(-1).x, B.x, soft(t)); b.y = mix(C.at(-1).y, B.y, t * t); b.step = C.length - 1; return b; }
  if (s <= out) return { ...B, fix: true };
  if (s < M.last) { const y = mix(B.y, H * .56, soft(part(s, out, out + H * .9))); return { x: curve(s + y), y, r: mix(B.r, M.r, part(s, out, out + H * .7)) }; }
  const t = part(s, M.last, M.strike - M.vh * .12); return { x: mix(P.at(-1).x, W / 2, soft(part(t, .55, 1))), y: mix(M.last + H * .56, M.spot, t) - s, r: M.r, night: part(t, .3, .9) };
}
function tick() {
  queued = false; const s = scrollY, { W, H } = M;
  let t = 'day'; for (const [y, n] of M.tones) if (y <= s + M.bar * .6) t = n; if (t !== tone) { tone = t; root.classList.toggle('night', t === 'night'); $('meta[name=theme-color]').content = t === 'night' ? '#0b1d47' : s < 10 ? '#a5d3f2' : '#ffffff'; }
  // at the penalty spot the ball belongs to the shot
  const s1 = M.strike - M.vh * .12, near = s >= s1 || (docked && s > s1 - (Strike.busy ? M.vh * .3 : 3)), el = Ball.el;
  if (near !== docked) { docked = near; last = null; if (docked) { el.classList.remove('roll'); Ball.night = 1; Strike.dock(); } else Strike.undock(); }
  if (!docked) {
    if (still) { el.classList.remove('roll'); Ball.night = 0; Ball.at(M.foot.x, M.foot.y, M.foot.r / M.r); Ball.draw(); }
    else {
      const b = ballAt(s); el.classList.add('roll'); Ball.night = b.night || 0; $('#stop').classList.toggle('left', s > M.open.top + M.open.len + 2);
      Ball.at(b.x, b.y, b.r / M.r); if (last && !b.fix) Ball.roll(b.x - last.x, b.y - last.y + (b.step === undefined ? s - last.s : 0)); Ball.draw(); last = { x: b.x, y: b.y, s }; if (b.step !== undefined) stand(b.step); else if (s < M.groups.top) stand(0);
    }
  }
  if (still) return;
  if (s < M.open.top + M.open.len + H) {
    const p = s / M.open.len, a = part(p, .03, .17), k = part(p, .1, .28), w = part(p, .56, .92);
    top_.classList.toggle('kicked', p > .018); say.style.opacity = 1 - a; say.style.transform = `translateY(${-70 * a}px) scale(${1 - .05 * a})`; say.style.visibility = a === 1 ? 'hidden' : ''; kicker.style.opacity = 1 - k; kicker.style.transform = `translate(${9 * soft(k)}%,${4 * k}%) scale(${1 - .08 * k})`;
    const shown = part(p, .52, .6); belief.style.opacity = shown; belief.style.visibility = shown ? 'visible' : 'hidden'; lit.forEach((e, i) => e.style.setProperty('--o', mix(.14, 1, part(w * (lit.length + 2), i, i + 2.4)).toFixed(2)));
  }
  if (Math.abs(s - M.eye.top - M.eye.len / 2) < M.eye.len / 2 + H) {
    const p = (s - M.eye.top) / M.eye.len, c = 1 - soft(part(p, -.42, .16)), w = 1 - soft(part(p, .34, .84)), n = M.win, i = [n.t, n.r, n.b, n.l].map(v => (v * w).toFixed(1) + 'px').join(' ');
    photo.style.clipPath = `inset(${(13 * c).toFixed(2)}% ${(16 * c).toFixed(2)}% round ${(34 * c).toFixed(1)}px)`; colour.style.clipPath = `inset(${i} round ${(18 * w).toFixed(1)}px)`; pane.style.inset = i; pane.style.borderRadius = 18 * w + 'px'; pane.style.opacity = part(w, 0, .14);
    const a = part(p, .36, .46), b = part(p, .46, .58); lines[0].style.opacity = part(p, -.12, .06) * (1 - a); lines[0].style.transform = `translateY(${-26 * a}px)`; lines[1].style.opacity = b; lines[1].style.transform = `translateY(${30 * (1 - soft(b))}px)`;
  }
  if (Math.abs(s - M.kit) < H * 1.3) { const k = soft(part(s, M.kit - H * .95, M.kit - H * .2)); shirt.style.setProperty('--ry', mix(-62, 0, k).toFixed(1) + 'deg'); shirt.style.setProperty('--sc', mix(.8, 1, k).toFixed(3)); }
}
steps.forEach((l, i) => l.firstElementChild.onclick = () => { if (still) return stand(i); const { top, len } = M.groups; scrollTo({ top: top + len * mix(.03, .93, Math.min(1, (i + .14) / (steps.length - 1))) }); });
addEventListener('scroll', frame, { passive: true });
let rz; const again = () => { clearTimeout(rz); rz = setTimeout(() => { Strike.resize(); measure(); }, 120); };
stand(0); measure(); new ResizeObserver(again).observe($('#pitch')); addEventListener('resize', again); addEventListener('load', again); document.fonts?.ready.then(again);
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12%' }); $$('.rv').forEach(e => seen.observe(e));
addEventListener('shot', e => { if (e.detail === 'goal' && (document.activeElement === document.body || $('.corners').contains(document.activeElement))) $('.done a').focus({ preventScroll: true }); });

/* shirt: name and number, shared with the form */
const kit = { name: '', num: '' }, nm = $('.nm'), no = $('.no'), kname = $('#kname'), knum = $('#knum'), fname = $('#fname');
function dress() { nm.firstElementChild.textContent = (kit.name.trim() || 'Karim').toUpperCase(); no.textContent = kit.num || '10'; nm.style.fontSize = '104px'; const w = nm.getComputedTextLength(); if (w > 440) nm.style.fontSize = 104 * 440 / w + 'px'; message(); }
kname.oninput = () => { kit.name = kname.value.replace(/[<>\d]/g, ''); fname.value = kit.name; dress(); };
knum.oninput = () => { kit.num = knum.value.replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/^0+/, ''); if (knum.value !== kit.num) knum.value = kit.num; dress(); };

/* trial form: writes the WhatsApp message, sends nothing by itself */
function message() {
  const v = id => $(id).value.trim(), on = n => $(`[name=${n}]:checked`)?.value, year = on('year');
  const rows = [v('#fname') && `Player: ${v('#fname')}`, year && (year === 'Another year' ? 'Birth year: not in your list' : /\d/.test(year) ? `Born: ${year}` : `Group: ${year}`), on('kind') && `Session: ${on('kind')}`, kit.num && `Shirt number: ${kit.num}`, v('#fparent') && `Parent: ${v('#fparent')}`].filter(Boolean);
  $('#send').href = wa(['Hello SFA, we would like to book a trial session.', ...(rows.length ? ['', ...rows] : []), '', 'Sent from the SFA website'].join('\n'));
}
$('#form').oninput = message; $('#form').onsubmit = e => e.preventDefault();
dress(); document.fonts?.ready.then(dress);

/* feedback panel, for the preview only */
if (SFA.review) {
  const { parts, asks } = SFA.feedback, f = $('#fbform'), dlg = $('#fb'), store = { get() { try { return JSON.parse(localStorage.getItem('sfa-feedback-2')) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem('sfa-feedback-2', JSON.stringify(v)); } catch {} } }, saved = store.get();
  f.innerHTML = `<div class="dtop"><h2 id="hf">Your feedback</h2><button class="x" type="button" aria-label="Close" data-close>×</button></div><p style="margin:10px 0 18px">Mark each part, add a note where you want, then send everything in one message.</p>` +
    parts.map((p, i) => `<fieldset class="fb1"><legend>${esc(p)}</legend><div class="chips">${['Keep', 'Change'].map(v => `<label><input type="radio" id="p${i}${v}" name="p${i}" value="${v}"><span>${v}</span></label>`).join('')}</div><input type="text" id="t${i}" aria-label="Note about ${esc(p)}" placeholder="Note (optional)"></fieldset>`).join('') +
    asks.map((q, i) => `<label class="q">${esc(q)}<textarea id="q${i}" rows="2"></textarea></label>`).join('') + `<div class="acts"><a class="btn big" id="fbsend" target="_blank" rel="noopener">Send on WhatsApp</a><button class="more" type="button" id="fbcopy">Copy my notes</button></div>`;
  const all = $$('input,textarea', f); all.forEach(e => { if (e.type === 'radio') e.checked = saved[e.name] === e.value; else e.value = saved[e.id] || ''; });
  const text = () => { const v = i => $('#' + i).value.trim(); return ['SFA website feedback, version 2', '', ...parts.map((p, i) => { const r = $(`[name=p${i}]:checked`)?.value, t = v('t' + i); return r || t ? `${p}: ${r || 'Note'}${t ? '. ' + t : ''}` : null; }), ...asks.map((q, i) => v('q' + i) ? `${q} ${v('q' + i)}` : null)].filter(x => x !== null).join('\n'); };
  const sync = () => { $('#fbsend').href = `https://wa.me/?text=${encodeURIComponent(text())}`; }; sync();
  f.oninput = () => { sync(); store.set(Object.fromEntries(all.filter(e => e.type !== 'radio' || e.checked).map(e => [e.type === 'radio' ? e.name : e.id, e.value]))); };
  f.onclick = async e => { if (e.target.closest('[data-close]')) dlg.close(); if (e.target.id === 'fbcopy') { try { await navigator.clipboard.writeText(text()); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Copy is blocked here, use WhatsApp'; } setTimeout(() => { e.target.textContent = 'Copy my notes'; }, 2200); } };
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); }; $('#fbopen').hidden = false; $('#fbopen').onclick = () => dlg.showModal();
} else { $('#draft').remove(); $('#fbopen').remove(); $('#fb').remove(); }

// once the first screen is ready, fetch the photos below it, so a slow phone never scrolls into an empty box
addEventListener('load', () => $$('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }));
