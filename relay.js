// How I work with AI, played by itself: one real task is handed from person to person.
// When my check finds something wrong, it goes back to Build and I check again. The bar under each name is the timer.
(() => {
  const box = document.getElementById('way'), world = window.officeWorld; if (!box || !world?.spriteFor) return;
  const $ = q => box.querySelector(q), stage = $('.way-stage'), who = [...box.querySelectorAll('.way-who')], beats = [...box.querySelectorAll('.beat')], bubble = $('.way-say'), work = $('.way-work'), trail = $('.way-trail path'), play = $('.way-play');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // One line for each moment: who has it, how long (seconds), what they say, and what the work looks like before and after
  const PLAY = [
    [0, 8, 'I\'ll write a plan first.', 'note', 'plan'],
    [1, 8, 'Yes. Go.', 'plan', 'yes'],
    [2, 9, 'On it.', 'yes', 'code'],
    [3, 8, 'Let me look for mistakes.', 'code', 'ok'],
    [4, 7, 'Hmm. Not yet.', 'ok', 'bad'],
    [2, 7, 'My bad. Fixing it.', 'bad', 'ok'],
    [4, 8, 'Now it can ship.', 'ok', 'box']
  ];
  let now = -1, stopped = calm.matches, seen = false, over = false, look = '', tick = 0;

  // ---------- the people ----------
  const people = who.map(b => { const c = b.querySelector('canvas'); c.width = 22; c.height = 34; return { c, g: c.getContext('2d'), look: { id: 'way-' + c.dataset.who, ...world.LOOKS[c.dataset.who] } }; });
  const drawPerson = (p, pose, f) => { const s = world.spriteFor(p.look, pose, f); p.g.clearRect(0, 0, 22, 34); p.g.drawImage(s.img, -2, -8); };
  // ---------- the work ----------
  const OUT = '#15121d', wg = work.getContext('2d'); work.width = 19; work.height = 20;
  function drawWork(kind) {
    look = kind; wg.clearRect(0, 0, 19, 20); const q = (x, y, w, h, c) => { wg.fillStyle = c; wg.fillRect(x + 2, y + 1, w, h); };
    const tick = (y, bg, ink) => { q(6, y, 7, 5, bg); q(7, y + 2, 1, 1, ink); q(8, y + 3, 1, 1, ink); q(9, y + 2, 1, 1, ink); q(10, y + 1, 1, 1, ink); };
    if (kind === 'note') { q(1, 4, 13, 14, OUT); q(2, 5, 11, 12, '#ffd84d'); q(4, 8, 7, 1, '#8a6a00'); q(4, 11, 5, 1, '#8a6a00'); return; }
    if (kind === 'box') { q(-2, 4, 19, 14, OUT); q(-1, 5, 17, 12, '#c98a4c'); q(-1, 5, 17, 3, '#dba162'); q(6, 5, 3, 12, '#ff6fae'); return; }
    q(0, 0, 15, 18, OUT);
    if (kind === 'plan' || kind === 'yes') { q(1, 1, 13, 16, '#fbfaf4'); for (const [y, l] of [[3, 7], [6, 9], [9, 8]]) { q(2, y, 1, 1, '#4a5fe0'); q(4, y, l, 1, '#8b90ab'); } if (kind === 'yes') tick(11, '#12874d', '#fff'); return; }
    q(1, 1, 13, 16, '#2b2847'); for (const [x, y, l, c] of [[2, 3, 5, '#ff8fc0'], [8, 3, 4, '#8f9bff'], [4, 5, 7, '#5be0a5'], [4, 7, 4, '#ffd84d'], [9, 7, 3, '#8f9bff'], [2, 9, 6, '#ff8fc0']]) q(x, y, l, 1, c);
    if (kind === 'ok') tick(11, '#5be0a5', OUT);
    if (kind === 'bad') { q(6, 11, 7, 5, '#ff6b61'); for (const [x, y] of [[8, 12], [10, 12], [9, 13], [8, 14], [10, 14]]) q(x, y, 1, 1, OUT); }
  }

  // ---------- handing it over ----------
  const spot = i => { const s = stage.getBoundingClientRect(); if (i < 0) return -50; if (i > 4) return s.width + 50; const c = people[i].c.getBoundingClientRect(); return c.left + c.width / 2 - s.left; };
  const floor = () => { const s = stage.getBoundingClientRect(), c = people[0].c.getBoundingClientRect(); return c.top + c.height - s.top; };
  let flight = null;
  function hand(from, to, then) {
    const a = spot(from), b = spot(to), y = floor() - work.offsetHeight + 4, back = b < a && from <= 4 && from >= 0, up = Math.min(y - 6, people[0].c.offsetHeight * (back ? .95 : .55)), at = p => [a + (b - a) * p, y - Math.sin(p * Math.PI) * up];
    flight?.cancel(); work.style.transform = `translate(${b}px,${y}px)`;
    if (calm.matches) return then();
    const pts = Array.from({ length: 17 }, (_, i) => at(i / 16)); trail.setAttribute('d', 'M' + pts.map(([x, t]) => `${x.toFixed(1)} ${(t + work.offsetHeight / 2).toFixed(1)}`).join('L'));
    trail.classList.toggle('back', back); trail.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
    flight = work.animate(pts.map(([x, t], i) => ({ transform: `translate(${x}px,${t}px) rotate(${(back ? -1 : 1) * Math.sin(i / 16 * Math.PI * 2) * 12}deg)` })), { duration: back ? 1300 : 950, easing: 'cubic-bezier(.45,.05,.4,1)' });
    flight.onfinish = then;
  }
  function say(i, text) {
    bubble.textContent = text; bubble.classList.remove('on'); const s = stage.clientWidth, w = bubble.offsetWidth, x = spot(i), left = Math.max(8, Math.min(s - w - 8, x - w / 2));
    bubble.style.left = left + 'px'; bubble.style.setProperty('--tip', x - left + 'px'); void bubble.offsetWidth; bubble.classList.add('on');
  }
  function show(n) {
    const [i, secs, text, before] = PLAY[n], old = now, from = old < 0 || n === 0 ? -1 : PLAY[old][0]; now = n;
    beats.forEach((b, k) => { b.classList.toggle('on', k === n); b.inert = k !== n; });
    who.forEach((b, k) => { b.classList.toggle('now', k === i); b.classList.toggle('went', k < i); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    bubble.classList.remove('on'); box.style.setProperty('--secs', secs + 's'); box.classList.remove('timing'); drawWork(before); people.forEach(p => drawPerson(p, 'stand', 0));
    hand(from, i, () => { if (now !== n) return; say(i, text); if (calm.matches) return drawWork(PLAY[n][4]); void box.offsetWidth; box.classList.add('timing'); });
  }
  // The timer is the bar itself, so pausing the bar pauses everything
  box.addEventListener('animationend', e => {
    if (e.animationName !== 'way-fill') return;
    if (now < PLAY.length - 1) return show(now + 1);
    box.classList.remove('timing'); bubble.classList.remove('on'); hand(4, 5, () => { if (now === PLAY.length - 1) show(0); });
  });
  const state = () => { const run = !stopped && seen && !over && !document.hidden; box.classList.toggle('paused', !run); play.setAttribute('aria-label', stopped ? 'Play' : 'Pause'); play.classList.toggle('is-stopped', stopped); if (run && now < 0) show(0); return run; };
  play.onclick = () => { stopped = !stopped; if (!stopped && now >= 0 && !box.classList.contains('timing')) show((now + (calm.matches ? 1 : 0)) % PLAY.length); state(); };
  // Picking a person shows their step and waits there, so there is time to read
  who.forEach((b, i) => b.onclick = () => { const n = PLAY.findIndex(p => p[0] === i); stopped = true; show(n); state(); });
  const text = $('.beats'); text.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = true; state(); } }); text.addEventListener('pointerleave', () => { over = false; state(); });
  document.addEventListener('visibilitychange', state);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; state(); }, { threshold: .3 }).observe(box);
  new ResizeObserver(() => { if (now < 0) return; flight?.cancel(); const i = PLAY[now][0]; work.style.transform = `translate(${spot(i)}px,${floor() - work.offsetHeight + 4}px)`; if (bubble.classList.contains('on')) say(i, bubble.textContent); }).observe(stage);

  // Halfway through the bar the work changes, and whoever made it cheers
  setInterval(() => {
    if (box.classList.contains('paused') || now < 0) return; tick++; const [i, , , before, after] = PLAY[now], a = box.classList.contains('timing') && who[i].querySelector('i').getAnimations({ subtree: true })[0], p = a ? a.effect.getComputedTiming().progress ?? 0 : 0, done = p > .4;
    if (done && look === before) { drawWork(after); work.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 320 }); }
    people.forEach((q, k) => drawPerson(q, k === i && done && p < .62 ? 'cheer' : 'stand', k !== i && (tick + k * 7) % 23 === 0 ? 99 : 0));
    people[i].c.style.translate = !done && a && tick % 4 < 2 ? '0 -3px' : ''; people.forEach((q, k) => { if (k !== i) q.c.style.translate = ''; });
  }, 150);
  box.classList.add('ready'); drawWork('note'); people.forEach(p => drawPerson(p, 'stand', 0));
  if (calm.matches) show(0); state();
})();
