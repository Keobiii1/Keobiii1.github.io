// The AI team as a conveyor belt. One task moves from left to right and turns into something new at every stop.
// The belt really stops at Approve: the visitor plays me and decides. If nobody answers, I come back and say yes myself.
(() => {
  const world = window.officeWorld, $ = id => document.getElementById(id), cv = $('line'); if (!cv || !world?.spriteFor) return;
  const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width:1000px)');
  const steps = [...document.querySelectorAll('#relay li')], say = $('line-say'), name = $('line-task'), yes = $('line-yes'), no = $('line-no');
  const TASKS = ['Loyalty card', 'Dark mode', 'Thank-you email']; // real December updates of Haven Claws
  const PLAN = ['One short plan, coming up.', 'Here is plan 2.', 'Plan 3. Even shorter.', 'I can do this all day.'], NO = ['Send it back? Okay.', 'Again? Fine.', 'You are enjoying this.'];
  const who = id => ({ id: 'line-' + id, ...world.LOOKS[id] });
  const TEAM = { claude: who('claude'), gemini: who('gemini'), codex: who('codex'), qa: who('qa') }, BOSS = who('boss'), BUILDERS = ['claude', 'gemini', 'codex'];
  let S = 3; // how many real pixels one drawn pixel takes
  let W = 0, H = 0, stops = [], road = 0, dark = true, raf = 0, last = 0, visible = false, clock = 0, tread = 0, cam = 0;
  let run = 0, shipped = 0, plans = 0, bounced = false, look = 0, at = -1, to = 0, mode = 'move', t = 0, x = 0, stamp = 0, bossX = 0, bossTo = 1, line = { at: 0, text: '' };
  const ease = p => p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p);

  const tell = text => { if (say.textContent !== text) say.textContent = text; };
  const mark = () => { steps.forEach((s, i) => { s.classList.toggle('now', i === at); }); const wait = mode === 'wait'; for (const b of [yes, no]) b.setAttribute('aria-disabled', !wait); cv.parentElement.classList.toggle('waiting', wait); };
  const xOf = i => i < 0 ? -90 : i > 4 ? road + 90 : stops[i];
  const speak = (i, text) => { line = { at: i, text }; };
  const go = i => { to = i; mode = 'move'; t = 0; };
  const work = () => { mode = 'work'; t = 0; };
  const start = () => { at = -1; look = 0; plans = 0; bounced = false; x = xOf(-1); name.textContent = TASKS[run % TASKS.length]; tell('A new task comes in.'); speak(-1, ''); bossTo = 1; go(0); mark(); };

  // What happens when the task arrives somewhere
  function arrive() {
    at = to;
    if (at === 0) { speak(0, PLAN[Math.min(plans, 3)]); tell('Claude writes the plan.'); work(); }
    if (at === 1) { mode = 'wait'; t = 0; speak(1, 'Well? You decide.'); tell("The belt stopped. You're me now. Is the plan okay?"); }
    if (at === 2) { const b = BUILDERS[run % 3]; speak(2, look === 3 ? 'My bad. Fixing it.' : 'I got this one.'); tell(`${b[0].toUpperCase() + b.slice(1)} was free, so ${b[0].toUpperCase() + b.slice(1)} builds it.`); work(); }
    if (at === 3) { speak(3, 'Let me see...'); tell('A fresh agent reads the code.'); work(); }
    if (at === 4) { speak(4, 'Click. Click. Click.'); tell('I test it by hand.'); work(); }
    if (at > 4) { shipped++; run++; at = -1; tell(`Shipped. ${shipped} so far.`); mode = 'rest'; t = 0; speak(-1, ''); }
    mark();
  }
  function done() {
    if (at === 0) { look = 1; plans++; go(1); }
    else if (at === 2) { look = 3; go(3); }
    else if (at === 3) {
      if (run % 3 === 1 && !bounced) { bounced = true; speak(3, 'Found a bug. Back you go.'); tell('Review found a bug, so it goes back to Build.'); go(2); }
      else { look = 4; speak(3, 'Clean.'); go(4); }
    } else if (at === 4) { look = 5; speak(4, 'Ship it!'); go(5); }
  }
  function approve(me) { if (mode !== 'wait') return; look = 2; stamp = 1; bossTo = 4; speak(1, me ? 'Fine, I\'ll do it. Yes.' : 'Approved!'); tell(me ? "You didn't answer, so I said yes myself." : 'You said yes, so now somebody may write code.'); go(2); mark(); draw(); }
  function reject() { if (mode !== 'wait') return; look = 0; speak(1, NO[Math.min(plans - 1, 2)]); tell('Back to Claude for a new plan. No code was written.'); go(0); mark(); draw(); }
  yes.onclick = () => approve(false); no.onclick = reject;

  function step(dt) {
    t += dt; clock += dt; stamp = Math.max(0, stamp - dt * 2.5);
    if (mode === 'move') {
      const far = Math.abs(xOf(to) - x), v = Math.min(300, 60 + far * 2.6) * dt, way = Math.sign(xOf(to) - x);
      if (stamp <= 0) { if (far <= Math.max(1, v)) { x = xOf(to); arrive(); } else { x += way * v; tread += way * v; } }
    } else if (mode === 'work') { if (t > (at === 2 ? 2.6 : 1.9)) done(); }
    else if (mode === 'wait') { if (t > 14) approve(true); }
    else if (t > 1.6) start();
    const goal = xOf(bossTo), d = goal - bossX; if (Math.abs(d) > 2) bossX += Math.sign(d) * Math.min(Math.abs(d), 190 * dt); else bossX = goal;
    if (mode === 'work' && at === 4 && Math.abs(d) > 4) t = 0; // the test can't start before I get there
    const want = phone.matches ? Math.max(0, Math.min(road - W, Math.max(0, Math.min(road, x)) - W / 2)) : 0; cam += (want - cam) * Math.min(1, dt * 5);
  }

  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), w * S, h * S); };
  function person(p, px, py, pose, f) { const s = world.spriteFor(p, pose, f); g.drawImage(s.img, Math.round(px - (s.ox + 8) * S), Math.round(py - (s.oy + 24) * S), s.img.width * S, s.img.height * S); }
  // The task: a note, a plan, a plan with a stamp, code, checked code, and a box
  function task(px, py) {
    const w = 15, h = 18, a = px - w * S / 2, b = py - h * S, q = (x, y, ww, hh, c) => R(a + x * S, b + y * S, ww, hh, c), OUT = '#15121d';
    if (look === 0) { q(1, 4, 13, 14, OUT); q(2, 5, 11, 12, '#ffd84d'); q(4, 8, 7, 1, '#8a6a00'); q(4, 11, 5, 1, '#8a6a00'); return; }
    if (look === 5) { q(-2, 4, 19, 14, OUT); q(-1, 5, 17, 12, '#c98a4c'); q(-1, 5, 17, 3, '#dba162'); q(6, 5, 3, 12, '#ff6fae'); return; }
    q(0, 0, w, h, OUT);
    if (look < 3) { q(1, 1, 13, 16, '#fbfaf4'); for (const [y, l] of [[3, 8], [6, 10], [9, 9]]) { q(2, y, 1, 1, '#4a5fe0'); q(4, y, l - 1, 1, '#8b90ab'); } if (look === 2) { q(6, 11, 7, 5, '#12874d'); q(7, 13, 1, 1, '#fff'); q(8, 14, 1, 1, '#fff'); q(9, 13, 1, 1, '#fff'); q(10, 12, 1, 1, '#fff'); } return; }
    q(1, 1, 13, 16, '#23213a'); for (const [x0, y, l, c] of [[2, 3, 5, '#ff8fc0'], [8, 3, 4, '#8f9bff'], [4, 5, 7, '#5be0a5'], [4, 7, 4, '#ffd84d'], [9, 7, 3, '#8f9bff'], [2, 9, 6, '#ff8fc0']]) q(x0, y, l, 1, c);
    if (look === 4) { q(6, 11, 7, 5, '#5be0a5'); q(7, 13, 1, 1, OUT); q(8, 14, 1, 1, OUT); q(9, 13, 1, 1, OUT); q(10, 12, 1, 1, OUT); }
  }
  function bubble(text, cx, bottom) {
    g.font = '700 16px "Open Sans",sans-serif'; const w = g.measureText(text).width + 28, a = Math.max(8, Math.min(W - w - 8, cx - w / 2)), b = bottom - 38;
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(a, b, w, 34, 12); g.fill(); g.beginPath(); g.moveTo(cx - 7, b + 33); g.lineTo(cx + 7, b + 33); g.lineTo(cx, b + 42); g.fill();
    g.fillStyle = '#171625'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, a + 14, b + 18);
  }
  function draw() {
    if (!W) return; const k = Math.min(2, devicePixelRatio || 1); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
    const C = dark ? { wall: '#2a2742', line: '#35314f', lamp: '#4a4568', glow: '#ffe9a81c', floor: '#1f1d31' } : { wall: '#ccd2ee', line: '#bdc4e5', lamp: '#8d93b8', glow: '#fff8d999', floor: '#aab1d6' };
    const top = H - 66, feet = top - 3 * S, off = Math.round(cam); // high enough that the task never hides a face
    g.fillStyle = C.wall; g.fillRect(0, 0, W, H); g.fillStyle = C.line; for (let y = 30; y < top - 9 * S; y += 30) g.fillRect(0, y, W, 3); g.fillStyle = C.floor; g.fillRect(0, top - 9 * S, W, H);
    const lit = at >= 0 ? at : -1;
    stops.forEach((s, i) => { const a = s - off; if (i === lit) { g.fillStyle = C.glow; g.beginPath(); g.moveTo(a - 24, 24); g.lineTo(a + 24, 24); g.lineTo(a + 92, top); g.lineTo(a - 92, top); g.fill(); } g.fillStyle = C.lamp; g.fillRect(a - 1.5, 0, 3, 12); g.fillRect(a - 24, 12, 48, 12); g.fillStyle = i === lit ? '#ffe28a' : C.line; g.fillRect(a - 18, 24, 36, 6); });
    const f = Math.floor(clock * 6), busy = i => mode === 'work' && at === i, idle = (n) => (Math.floor(clock * 3 + n * 5) % 17 === 0 ? 99 : 0);
    const walking = Math.abs(xOf(bossTo) - bossX) > 2;
    // One boss, two jobs: after the yes I walk over to Test, behind everybody
    if (walking) person(BOSS, bossX - off, feet - 5 * S, 'walk', f);
    person(TEAM.claude, stops[0] - off, feet, busy(0) ? 'cheer' : 'stand', idle(0));
    BUILDERS.forEach((b, i) => { const mine = run % 3 === i, up = busy(2) && mine && f % 2; person(TEAM[b], stops[2] + (i - 1) * 19 * S - off, feet - (up ? S : 0), busy(2) && mine ? 'cheer' : 'stand', idle(i + 1)); });
    person(TEAM.qa, stops[3] - off + (busy(3) ? Math.round(Math.sin(clock * 3)) * 6 : 0), feet, 'stand', idle(4));
    if (!walking) person(BOSS, bossX - off, feet, (busy(4) && t > 1.3) || (at === 1 && stamp > 0) ? 'cheer' : 'stand', idle(5));
    // the belt
    g.fillStyle = '#15121d'; g.fillRect(0, top, W, 30); g.fillStyle = '#4b4768'; g.fillRect(0, top + 3, W, 6); g.fillStyle = '#322f49'; g.fillRect(0, top + 9, W, 18);
    g.fillStyle = '#5f5a80'; const shift = ((tread - off) % 36 + 36) % 36; for (let a = shift - 36; a < W; a += 36) g.fillRect(Math.round(a), top + 15, 12, 6);
    const stopped = mode === 'wait'; g.fillStyle = '#15121d'; g.fillRect(stops[1] - off - 105, top + 9, 18, 18); g.fillStyle = stopped ? '#ff6b61' : '#3ddc8a'; g.fillRect(stops[1] - off - 102, top + 12, 12, 12);
    if (mode !== 'rest') { task(x - off, top + 5 - Math.round(Math.sin(stamp * Math.PI) * 4 * S)); }
    if (line.text && line.at >= 0) { const bx = line.at === 2 ? stops[2] + (run % 3 - 1) * 19 * S : line.at === 1 && walking ? bossX : stops[line.at]; if (bx - off > -20 && bx - off < W + 20) bubble(line.text, bx - off, feet - 32 * S); }
  }
  const frame = now => { raf = 0; if (!visible || document.hidden) return; step(last ? Math.min(.05, (now - last) / 1000) : 0); last = now; draw(); raf = requestAnimationFrame(frame); };
  const wake = () => { last = 0; if (visible && !raf && !calm.matches) raf = requestAnimationFrame(frame); };
  const measure = () => {
    const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!b.width) return; const was = stops.length && at >= 0 ? at : null; W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    if (phone.matches) { const gap = Math.max(230, W * .62); stops = [0, 1, 2, 3, 4].map(i => W / 2 + gap * i); road = W + gap * 4; } else { stops = steps.map(s => { const c = s.getBoundingClientRect(); return c.left + c.width / 2 - b.left; }); road = W; }
    S = !phone.matches && W / 5 > 245 ? 4 : 3;
    bossX = xOf(bossTo); if (was !== null && mode !== 'move') x = xOf(was); if (calm.matches) cam = phone.matches ? Math.max(0, Math.min(road - W, x - W / 2)) : 0; draw();
  };
  dark = isDark(); measure(); bossX = xOf(1); start();
  // Less motion: nothing slides. The task waits at Approve, and each answer jumps to the next stop
  if (calm.matches) {
    look = 1; plans = 1; to = 1; x = xOf(1); arrive(); measure();
    const jump = () => { if (mode === 'wait') return; if (mode === 'move') { x = xOf(to); bossX = xOf(bossTo); stamp = 0; arrive(); } else if (mode === 'work') done(); else start(); cam = phone.matches ? Math.max(0, Math.min(road - W, x - W / 2)) : 0; draw(); setTimeout(jump, mode === 'move' ? 0 : 2200); };
    for (const b of [yes, no]) b.addEventListener('click', () => setTimeout(jump, 1200));
  }
  new ResizeObserver(measure).observe(cv);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; wake(); }, { rootMargin: '80px' }).observe(cv);
  document.addEventListener('visibilitychange', wake);
  const paint = () => { dark = isDark(); draw(); share(); };
  addEventListener('themechange', paint); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);

  // One dot for each Haven Claws commit. The filled ones name an AI as co-author
  const sc = $('share'), ALL = 430, AI = 229;
  function share() {
    const b = sc.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!b.width) return; const c = sc.getContext('2d'); sc.width = Math.round(b.width * k); sc.height = Math.round(b.height * k); c.setTransform(k, 0, 0, k, 0, 0);
    const css = getComputedStyle(sc), rows = Math.max(5, Math.ceil(Math.sqrt(ALL * b.height / b.width))), s = Math.min(b.height / rows, b.width / Math.ceil(ALL / rows));
    for (let i = 0; i < ALL; i++) { c.beginPath(); c.arc(((i / rows | 0) + .5) * s, (i % rows + .5) * s, s * .36, 0, 6.284); c.fillStyle = i < AI ? css.getPropertyValue('--haven') : css.getPropertyValue('--line'); c.fill(); }
  }
  new ResizeObserver(share).observe(sc);
})();
