// Every dot on the home page is one real commit. Counted on December 22, 2026 from my own repos and the
// public school ones: no merges, no bot commits, no automatic vault syncs, and only my own commits in team repos.
// Volleyball (20 commits, two repos) and the compressor (8) were added on December 24, 2026.
// Lolakad and the clip pipeline were added on December 31, 2026, and the others were counted again.
// To update: change the numbers below. The page counts everything else from them.
const COMMITS = {
  websites:  { main: 'web', name: 'My first websites', short: 'First websites', color: ['#d0602b', '#ff935c'], months: { '2023-12': 6, '2024-01': 14 } },
  tictactoe: { main: 'web', name: 'TicTacToe', color: ['#1277b8', '#58b7f2'], months: { '2024-02': 2 } },
  jof:       { main: 'php', name: 'Jack of Fades', color: ['#c79400', '#ffd047'], months: { '2025-01': 14, '2025-02': 73 } },
  cis:       { main: 'csharp', name: 'Bank CIS form', color: ['#0b8ba6', '#3fd0ea'], months: { '2026-03': 46, '2026-04': 1 } },
  haven:     { main: 'csharp', name: 'Haven Claws', color: ['#db3f86', '#ff6fae'], months: { '2026-10': 295, '2026-11': 111, '2026-12': 24 } },
  office:    { main: 'notes', app: 8, name: "Keobi's Office and my-brain", short: 'Office and brain', color: ['#4a5fe0', '#8c9dff'], months: { '2026-10': 85, '2026-11': 24, '2026-12': 26 } },
  elsewhere: { main: 'python', name: 'The Elsewhere', color: ['#a66200', '#ffb84a'], months: { '2026-11': 1, '2026-12': 4 } },
  volleyball: { main: 'web', name: 'Volleyball team maker', short: 'Volleyball', color: ['#99a000', '#dde35a'], months: { '2026-12': 20 } },
  compressor: { main: 'web', name: 'Recording Compressor', short: 'Compressor', color: ['#2d3291', '#b1b5ff'], months: { '2026-12': 8 } },
  lolakad:   { main: 'csharp', name: 'Lolakad', color: ['#1d5bff', '#7ea6ff'], months: { '2026-12': 5 } },
  clips:     { main: 'python', name: 'Clip pipeline', color: ['#3f8f2a', '#8fe070'], months: { '2026-12': 1 } },
  site:      { main: 'web', name: 'This website', color: ['#3c4250', '#d7dbe6'], months: { '2026-12': 28 } }
};
// The order and names of the bars in the second scene. `app` above: that many of the project's commits are C#.
const TOOLS = [['csharp', 'C# and .NET'], ['notes', 'Notes and scripts for my AI agents'], ['php', 'PHP and MySQL'], ['web', 'JavaScript, HTML and CSS'], ['python', 'Python']];
const calmDots = matchMedia('(prefers-reduced-motion: reduce)');
const isDark = () => getComputedStyle(document.documentElement).colorScheme === 'dark';

// A canvas full of dots that travel to wherever they are told to be
class Dots {
  constructor(canvas, colors) {
    this.cv = canvas; this.g = canvas.getContext('2d'); this.colors = colors; this.n = colors.length;
    for (const k of ['x', 'y', 'vx', 'vy', 'tx', 'ty', 'nx', 'ny', 'r', 'nr', 'wait', 'dim']) this[k] = new Float32Array(this.n);
    this.dim.fill(1); this.only = null; this.pointer = null; this.push = 0; this.raf = 0; this.visible = true; this.last = 0; this.owed = 0; this.under = this.over = null;
    const looks = new Map(); colors.forEach((c, i) => { const k = c.join(); looks.has(k) ? looks.get(k).push(i) : looks.set(k, [i]); }); this.looks = [...looks.values()]; this.dirty = true; this.odd = false;
    new IntersectionObserver(e => { this.visible = e[0].isIntersecting; if (this.visible) { this.wake(); this.seen?.(); } }).observe(canvas);
    addEventListener('visibilitychange', () => this.wake());
  }
  size() {
    const b = this.cv.getBoundingClientRect(); this.w = b.width; this.h = b.height; this.k = Math.min(2, devicePixelRatio || 1);
    this.cv.width = Math.round(this.w * this.k); this.cv.height = Math.round(this.h * this.k);
  }
  // spots: [x, y, radius] for each dot. delay(i): how many steps a dot waits before it leaves
  go(spots, delay = () => 0) {
    const jump = calmDots.matches;
    for (let i = 0; i < this.n; i++) {
      [this.nx[i], this.ny[i], this.nr[i]] = spots[i]; this.wait[i] = jump ? 0 : delay(i);
      if (jump) { this.x[i] = this.tx[i] = this.nx[i]; this.y[i] = this.ty[i] = this.ny[i]; this.r[i] = this.nr[i]; this.vx[i] = this.vy[i] = 0; }
    }
    this.wake();
  }
  step() {
    let moving = 0, landed = 0; const p = this.pointer, R = this.push;
    for (let i = 0; i < this.n; i++) {
      if (this.wait[i] > 0) { if (--this.wait[i] <= 0) { this.wait[i] = 0; } moving = 1; if (this.wait[i] > 0 && this.r[i] === 0) continue; }
      if (this.wait[i] === 0) { this.tx[i] = this.nx[i]; this.ty[i] = this.ny[i]; this.r[i] += (this.nr[i] - this.r[i]) * .12; }
      let ax = (this.tx[i] - this.x[i]) * .028, ay = (this.ty[i] - this.y[i]) * .028;
      if (p && R) { const dx = this.x[i] - p[0], dy = this.y[i] - p[1], d = Math.hypot(dx, dy) || 1; if (d < R) { const f = (1 - d / R) ** 2 * 5; ax += dx / d * f; ay += dy / d * f; } }
      this.vx[i] = (this.vx[i] + ax) * .83; this.vy[i] = (this.vy[i] + ay) * .83;
      this.x[i] += this.vx[i]; this.y[i] += this.vy[i];
      const want = this.only === null || this.only(i) ? 1 : .14; this.dim[i] += (want - this.dim[i]) * .14;
      if (Math.abs(this.vx[i]) + Math.abs(this.vy[i]) > .02 || Math.abs(want - this.dim[i]) > .01) moving = 1;
      if (this.wait[i] === 0) landed++;
    }
    this.landed = landed; return moving;
  }
  draw() {
    const g = this.g; g.setTransform(this.k, 0, 0, this.k, 0, 0); g.clearRect(0, 0, this.w, this.h);
    if (this.under) { this.under(g); g.globalAlpha = 1; }
    const t = this.dark ? 1 : 0;
    // One fill for each color. Only dots that are fading get their own
    for (const list of this.looks) {
      g.fillStyle = this.colors[list[0]][t]; g.globalAlpha = 1; g.beginPath();
      for (const i of list) { const r = this.r[i]; if (r < .15 || this.dim[i] < .985) continue; g.moveTo(this.x[i] + r, this.y[i]); g.arc(this.x[i], this.y[i], r, 0, 6.284); }
      g.fill();
      for (const i of list) { if (this.r[i] < .15 || this.dim[i] >= .985) continue; g.globalAlpha = this.dim[i]; g.beginPath(); g.arc(this.x[i], this.y[i], this.r[i], 0, 6.284); g.fill(); }
    }
    g.globalAlpha = 1; if (this.over) this.over(g);
  }
  // When every dot is at rest, the picture is kept and only the moving light (live) is drawn on top, 30 times a second
  paint(moving) {
    if (!this.live) return this.draw();
    if (moving || this.dirty || this.fading) { this.dirty = moving; this.draw(); this.kept = null; }
    else {
      if (this.odd = !this.odd) return;
      if (!this.kept) { this.kept = document.createElement('canvas'); this.kept.width = this.cv.width; this.kept.height = this.cv.height; this.draw(); this.kept.getContext('2d').drawImage(this.cv, 0, 0); }
      else { this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.globalAlpha = 1; this.g.clearRect(0, 0, this.cv.width, this.cv.height); this.g.drawImage(this.kept, 0, 0); this.g.setTransform(this.k, 0, 0, this.k, 0, 0); }
    }
    this.live(this.g); this.g.globalAlpha = 1;
  }
  wake() { this.dirty = true; if (!this.raf && this.visible && !document.hidden) { this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); } }
  frame(now) {
    this.raf = 0; if (!this.visible) return;
    this.owed = Math.min(80, this.owed + (this.last ? now - this.last : 17)); this.last = now;
    let moving = true; while (this.owed >= 16.6) { moving = this.step(); this.owed -= 16.6; }
    this.paint(moving); this.each?.();
    if (moving || this.busy) this.raf = requestAnimationFrame(t => this.frame(t));
  }
}

// ---------- the opening: name, tools, projects ----------
function story() {
  const cv = document.getElementById('field'), box = document.getElementById('story'); if (!cv) return;
  // One entry per commit, oldest first
  const all = [];
  for (const [id, p] of Object.entries(COMMITS)) for (const [m, n] of Object.entries(p.months)) for (let i = 0; i < n; i++) all.push({ id, m, at: m + String((i + .5) / n).slice(0, 8) });
  all.sort((a, b) => a.at < b.at ? -1 : 1);
  const N = all.length, dots = new Dots(cv, all.map(c => COMMITS[c.id].color));
  const el = id => document.getElementById(id), phone = matchMedia('(max-width:760px)');
  for (const t of document.querySelectorAll('[data-total]')) t.textContent = N;
  const totals = {}; for (const c of all) totals[c.id] = (totals[c.id] || 0) + 1;
  { const left = Object.fromEntries(Object.entries(COMMITS).map(([id, p]) => [id, p.app || 0])); for (let i = N - 1; i >= 0; i--) { const c = all[i]; c.tool = left[c.id]-- > 0 ? 'csharp' : COMMITS[c.id].main; } }

  // The free space on this screen, measured from the text that is really there
  const part = name => box.querySelector(name), low = () => part('.steps-nav').offsetTop - 14, under = name => { const o = part(name); return o.offsetHeight ? o.offsetTop + o.offsetHeight : 0; };
  const short = matchMedia('(max-height:560px)'), menuBottom = () => { const m = document.querySelector('.menu').getBoundingClientRect(); return m.top < innerHeight / 2 ? m.bottom : 0; };

  // 1. The name, filled with exactly N dots, oldest commits on the left
  function nameSpots() {
    const W = dots.w, H = dots.h, roof = menuBottom() + (short.matches ? 8 : 24), floor = part('.s0').offsetTop - (short.matches ? 8 : phone.matches ? 26 : 40), side = phone.matches ? 20 : W * .055, area = { x: side, y: roof, w: W - side * 2, h: Math.max(60, floor - roof) };
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    let size = 100; g.font = `800 ${size}px Montserrat, sans-serif`; const m = g.measureText('Kirby');
    const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; size *= Math.min(area.w / m.width, area.h / tall);
    c.width = Math.ceil(area.w); c.height = Math.ceil(area.h) + 4; g.font = `800 ${size}px Montserrat, sans-serif`; g.textBaseline = 'alphabetic';
    const s = size / 100, left = (area.w - m.width * s) / 2, base = (area.h + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * s) / 2;
    g.fillText('Kirby', left, base);
    const px = g.getImageData(0, 0, c.width, c.height).data, ink = (x, y) => px[((y | 0) * c.width + (x | 0)) * 4 + 3] > 120;
    const grid = gap => { const out = []; let odd = 0; for (let y = gap / 2; y < c.height; y += gap * .866, odd ^= 1) for (let x = gap / 2 + odd * gap / 2; x < c.width; x += gap) if (ink(x, y)) out.push([x, y]); return out; };
    let lo = 1, hi = 60; for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; grid(mid).length >= N ? lo = mid : hi = mid; }
    const cells = grid(lo); for (let i = cells.length - N, k = 7; i > 0; i--) { k = (k * 16807) % 2147483647; cells.splice(k % cells.length, 1); }
    cells.sort((a, b) => a[0] - b[0]);
    return cells.map(([x, y]) => [area.x + x, area.y + y, lo * .43]);
  }

  // 2. One bar for each tool, always the same thickness, so length compares them
  const bars = el('bars'), rows = TOOLS.map(([id, label]) => ({ id, n: all.filter(c => c.tool === id).length, li: Object.assign(document.createElement('li'), { textContent: label }) }));
  for (const o of rows) { o.li.append(Object.assign(document.createElement('b'), { textContent: o.n })); bars.append(o.li); }
  function toolSpots() {
    const W = dots.w, H = dots.h, v = phone.matches, top = Math.max(under('.s1'), menuBottom()) + (short.matches ? 6 : v ? 22 : 40), bottom = low(), left = v ? 20 : Math.max(40, (W - 1360) / 2), band = (bottom - top) / rows.length;
    const label = short.matches ? 20 : v ? 26 : 30, room = band - label - (short.matches ? 3 : v ? 10 : 20), long = W - left - (v ? 20 : left), most = rows[0].n;
    let k = 3, s = 0; for (let q = 2; q <= 16; q++) { const t = Math.min(room / q, long / Math.ceil(most / q), 19); if (t > s) { s = t; k = q; } }
    rows.forEach((o, i) => { o.y = top + i * band + label; o.li.style.transform = `translate(${left}px,${o.y - label}px)`; });
    const place = Object.fromEntries(rows.map(o => [o.id, { y: o.y, i: 0 }]));
    const order = all.map((c, i) => i).sort((a, b) => totals[all[b].id] - totals[all[a].id] || a - b), out = [];
    for (const i of order) { const p = place[all[i].tool], j = p.i++; out[i] = [left + ((j / k) | 0) * s + s / 2, p.y + (j % k) * s + s / 2, s * .43]; }
    return out;
  }

  // 3. A cluster for each project, sized by its commits
  const holder = el('nodes'), nodes = [];
  for (const [id, p] of Object.entries(COMMITS)) nodes.push({ id, name: p.short || p.name, n: totals[id], href: p.href || '#' + id });
  nodes.push({ id: 'scribe', name: 'Scribe', n: 0, href: 'scribe/index.html' }, { id: 'nexus', name: 'Nexus', n: 0, href: 'nexus/index.html' });
  nodes.sort((a, b) => b.n - a.n);
  for (const o of nodes) {
    o.a = Object.assign(document.createElement('a'), { href: o.href, target: /^http/.test(o.href) ? '_blank' : '', rel: /^http/.test(o.href) ? 'noopener' : '', className: 'node' + (o.n ? '' : ' hollow') });
    o.a.innerHTML = `<span></span>`; o.a.firstChild.textContent = o.name; o.a.append(Object.assign(document.createElement('small'), { textContent: o.n ? `${o.n} commit${o.n > 1 ? 's' : ''}` : 'Company code' }));
    o.a.style.setProperty('--p', `var(--${o.id},var(--ink))`);
    for (const on of ['pointerenter', 'focus']) o.a.addEventListener(on, () => { dots.only = i => all[i].id === o.id; dots.wake(); });
    for (const off of ['pointerleave', 'blur']) o.a.addEventListener(off, () => { dots.only = null; dots.wake(); });
    holder.append(o.a);
  }
  function projectSpots() {
    const W = dots.w, H = dots.h, v = phone.matches || short.matches, top = v ? Math.max(under('.s2'), menuBottom()) + 10 : W < 1300 ? under('.s2') + 6 : H * .16, bottom = low(), side = v ? 6 : W * .04, mid = (top + bottom) / 2, cols = v ? Math.min(108, W / 3 - 14) : 160;
    for (const o of nodes) { o.a.style.left = '0px'; o.a.style.width = 'auto'; o.a.style.height = 'auto'; o.a.style.setProperty('--d', '0px'); o.a.style.maxWidth = cols + 'px'; o.lw = o.a.offsetWidth + 2; o.lh = o.a.offsetHeight; o.a.style.maxWidth = 'none'; }
    let s = Math.sqrt((W - side * 2) * (bottom - top) * .5 / N), used = s, ok = false;
    for (let tries = 0; tries < 26 && !ok; tries++) {
      used = s; s *= .95;
      nodes.forEach((o, i) => { o.R = o.n ? Math.max(8, .56 * used * Math.sqrt(o.n) + used * .2) : v ? 17 : 30; o.bw = Math.max(o.R * 2, o.lw); o.bh = o.R * 2 + o.lh; const a = i * 2.39996 + (v ? 1.2 : 0), d = Math.sqrt(i / nodes.length) * .46; o.x = W / 2 + Math.cos(a) * (W - side * 2) * d; o.y = mid + Math.sin(a) * (bottom - top) * d; });
      for (let k = 0; k < 420; k++) {
        ok = true;
        for (const o of nodes) { o.x += (W / 2 - o.x) * .001; o.y += (mid - o.y) * .002; }
        for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j], pad = v ? 8 : 18, ox = (a.bw + b.bw) / 2 + pad - Math.abs(a.x - b.x), oy = (a.bh + b.bh) / 2 + pad - Math.abs(a.y - b.y);
          if (ox > 0 && oy > 0) { if (ox > 3 && oy > 3) ok = false; const t = a.bw * a.bh / (a.bw * a.bh + b.bw * b.bh); if (ox < oy) { const d = ox * .5 * Math.sign(a.x - b.x || 1); a.x += d * (1 - t); b.x -= d * t; } else { const d = oy * .5 * Math.sign(a.y - b.y || 1); a.y += d * (1 - t); b.y -= d * t; } }
        }
        for (const o of nodes) { o.x = Math.max(side + o.bw / 2, Math.min(W - side - o.bw / 2, o.x)); o.y = Math.max(top + o.bh / 2, Math.min(bottom - o.bh / 2, o.y)); }
      }
    }
    if (!ok) { // very small screens: a plain grid, biggest project in the middle of the first row
      const per = W > 640 ? 6 : 3, lines = Math.ceil(nodes.length / per), cw = (W - side * 2) / per, ch = (bottom - top) / lines, high = Math.max(...nodes.map(o => o.lh)), max = Math.max(5, (ch - high - 4) / 2);
      used = Math.min(max, cw / 2 - 6) / (.56 * Math.sqrt(nodes[0].n) + .2);
      nodes.forEach((o, i) => { o.R = o.n ? Math.max(4, .56 * used * Math.sqrt(o.n) + used * .2) : Math.min(13, max); o.bw = Math.max(o.R * 2, o.lw); o.bh = o.R * 2 + o.lh; const at = i < per ? [per >> 1, (per >> 1) - 1, (per >> 1) + 1, 0, per - 1, 1][i] : i % per, last = nodes.length % per, shift = i >= nodes.length - last ? (per - last) / 2 : 0; o.x = side + cw * (at + shift + .5); o.y = top + ch * ((i / per | 0) + .5); });
    }
    const k = {}, by = Object.fromEntries(nodes.map(o => [o.id, o]));
    for (const o of nodes) { o.cy = o.y - o.bh / 2 + o.R; Object.assign(o.a.style, { left: o.x - o.bw / 2 + 'px', top: o.y - o.bh / 2 + 'px', width: o.bw + 'px', height: o.bh + 'px' }); o.a.style.setProperty('--d', o.R * 2 + 'px'); }
    return all.map(c => { const o = by[c.id], i = k[c.id] = (k[c.id] ?? -1) + 1, d = .56 * used * Math.sqrt(i + .4), a = i * 2.39996; return [o.x + Math.cos(a) * d, o.cy + Math.sin(a) * d, used * .43]; });
  }

  // ---------- which picture is showing ----------
  const make = [nameSpots, toolSpots, projectSpots]; let plans = [], stage = -1, born = false;
  const buttons = [...document.querySelectorAll('button[data-stage]')];
  let far = 1; const reach = () => far; // measured in layout(), not while scrolling
  const stageNow = () => { const p = scrollY / reach(); return p < .24 ? 0 : p < .7 ? 1 : 2; };
  function show(next, fresh) {
    if (next === stage && !fresh) return;
    const was = stage; stage = next; box.dataset.stage = next; dots.only = null; hideTip();
    for (const b of buttons) b.setAttribute('aria-pressed', +b.dataset.stage === next);
    holder.inert = next !== 2; dots.push = next === 0 ? (phone.matches ? 55 : 110) : 0;
    const spots = plans[next] ||= make[next]();
    if (!born) { // first visit: the commits land in the order they were made
      born = true; dots.x.set(spots.map(s => s[0])); dots.y.fill(-30); dots.tx.set(dots.x); dots.ty.fill(-30);
      dots.go(spots, i => 6 + i / N * 95 + Math.random() * 14);
    } else dots.go(spots, fresh ? undefined : i => next === 1 ? (was === 0 ? i / N * 30 : Math.random() * 20) : Math.random() * 22);
    dots.wake();
  }
  const count = el('count');
  dots.each = () => { if (count.done) return; const n = calmDots.matches ? N : dots.landed; count.textContent = n; if (n >= N) { count.done = true; setTimeout(sweep, 900); } };
  // Once, a slow pass through the name shows that the dots react
  function sweep() {
    if (calmDots.matches || stage !== 0 || dots.pointer) return; let t = 0; dots.busy = true;
    const y = phone.matches ? dots.h * .26 : dots.h * .38;
    const go = () => { t += .011; if (t >= 1 || stage !== 0 || touched) { if (!touched) dots.pointer = null; dots.busy = false; return; } dots.pointer = [dots.w * t, y + Math.sin(t * 7) * 40]; dots.wake(); requestAnimationFrame(go); }; go();
  }

  let w0 = 0, h0 = 0;
  // The three arrangements are worked out ahead, while nothing else happens, and not in the middle of a swipe
  const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
  const layout = () => { dots.dark = isDark(); dots.size(); far = Math.max(1, box.offsetHeight - part('.pin').offsetHeight); plans = []; const mine = plans; [0, 1, 2].forEach(i => idle(() => { if (mine === plans) plans[i] ||= make[i](); })); w0 = dots.w; h0 = dots.h; const s = stage < 0 ? stageNow() : stage; show(s, true); };
  new ResizeObserver(() => { const b = cv.getBoundingClientRect(); if (Math.abs(b.width - w0) < 1 && Math.abs(b.height - h0) < 1) return; w0 = b.width; h0 = b.height; if (born) layout(); }).observe(cv);
  dots.seen = () => { if (born) show(stageNow()); }; // after a jump straight to the top, no scroll event follows
  let y1 = scrollY, kick = 0, ask = 0;
  addEventListener('scroll', () => {
    const dy = Math.max(-60, Math.min(60, scrollY - y1)); y1 = scrollY; if (!born || !dots.visible) return;
    kick += dy; if (!ask) ask = requestAnimationFrame(() => { ask = 0; const by = Math.max(-60, Math.min(60, kick)); kick = 0; show(stageNow()); if (!calmDots.matches) { for (let i = 0; i < N; i++) dots.vy[i] -= by * (.02 + (i * 7919 % 97) / 97 * .05); dots.wake(); } });
  }, { passive: true });
  for (const b of buttons) b.addEventListener('click', () => scrollTo({ top: box.offsetTop + reach() * [0, .47, 1][b.dataset.stage], behavior: calmDots.matches ? 'auto' : 'smooth' }));

  // The scroll cue goes to the next arrangement, and from the last one to the project list
  el('cue').addEventListener('click', () => stage < 2 ? buttons[stage + 1].click() : el('projects').scrollIntoView({ behavior: calmDots.matches ? 'auto' : 'smooth' }));

  // ---------- pointer ----------
  const tip = el('tip'); let touched = false, pokes = 0, hush = 0;
  const QUIPS = ['Ouch.', `You just knocked over ${N} commits.`, 'They always come back. Like bugs.', "You'd be great at QA.", 'Git blame says it was you.', 'Okay, now you owe them a snack.', "Still here? My projects are just below.", 'Ouch. Again.'];
  function say(text, x, y) { tip.textContent = text; const w = tip.offsetWidth; tip.style.transform = `translate(${Math.max(8, Math.min(dots.w - w - 8, x - w / 2))}px,${Math.max(8, y - 58)}px)`; tip.classList.add('on'); }
  function hideTip() { tip.classList.remove('on'); }
  const near = (x, y, max) => { let best = -1, d = max * max; for (let i = 0; i < N; i++) { const q = (dots.x[i] - x) ** 2 + (dots.y[i] - y) ** 2; if (q < d) { d = q; best = i; } } return best; };
  const pin = cv.parentElement;
  const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function look(e) {
    touched = true; const p = at(e); dots.pointer = p; if (stage === 0) return dots.wake();
    if (stage !== 1) return;
    const i = near(...p, phone.matches ? 26 : 20);
    if (i < 0) { hideTip(); dots.only = null; cv.style.cursor = ''; }
    else { const c = all[i], name = COMMITS[c.id].name; say(`${name}, ${totals[c.id]} commit${totals[c.id] > 1 ? 's' : ''}`, ...p); dots.only = j => all[j].id === c.id; cv.style.cursor = 'pointer'; }
    dots.wake();
  }
  pin.addEventListener('pointermove', look); pin.addEventListener('pointerdown', look);
  for (const off of ['pointerleave', 'pointercancel']) pin.addEventListener(off, () => { dots.pointer = null; if (stage === 1) { dots.only = null; hideTip(); } dots.wake(); });
  pin.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { dots.pointer = null; dots.wake(); } });
  cv.addEventListener('click', e => {
    if (stage === 0 && !calmDots.matches) { const [x, y] = at(e); for (let i = 0; i < N; i++) { const dx = dots.x[i] - x, dy = dots.y[i] - y, d = Math.hypot(dx, dy) || 1, f = 34 * Math.exp(-d / 210); dots.vx[i] += dx / d * f; dots.vy[i] += dy / d * f; }
      dots.wake(); }
    if (stage === 0) { say(QUIPS[pokes < QUIPS.length ? pokes : 1 + pokes % (QUIPS.length - 1)], ...at(e)); pokes++; clearTimeout(hush); hush = setTimeout(hideTip, 2200); dispatchEvent(new CustomEvent('poke', { detail: pokes })); }
    if (stage === 1 && e.pointerType === 'mouse') { const i = near(...at(e), 20); if (i >= 0) nodes.find(o => o.id === all[i].id).a.click(); }
  });
  addEventListener('themechange', () => { dots.dark = isDark(); dots.wake(); dots.draw(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => dispatchEvent(new Event('themechange')));
  Promise.race([document.fonts.load('800 100px Montserrat', 'Kirby'), new Promise(r => setTimeout(r, 2500))]).then(layout);

  // ---------- a project's own commits, landing when its page opens ----------
  window.projectDots = sheet => {
    const c = sheet.querySelector('.commits canvas'); if (!c) return; const id = sheet.id, n = totals[id];
    if (!c.dots) c.dots = new Dots(c, Array.from({ length: n }, () => COMMITS[id].color));
    const d = c.dots; d.dark = isDark(); d.size(); const rows = Math.max(1, Math.min(6, Math.round(Math.sqrt(n / 8)))), gap = Math.min(16, (d.w - 4) / Math.ceil(n / rows), d.h / rows);
    const spots = Array.from({ length: n }, (_, i) => [((i / rows) | 0) * gap + gap / 2 + 1, d.h - (i % rows) * gap - gap / 2 - 1, gap * .4]);
    d.x.set(spots.map(s => s[0])); d.y.fill(-20); d.ty.fill(-20); d.tx.set(d.x); d.vy.fill(0); d.r.fill(0); d.go(spots, i => 16 + i / n * 60 + Math.random() * 8);
  };
  window.commitTotals = totals;
}

// ---------- Nexus: one dot for each automated test, checked one after another ----------
function testDots(cv, { on, rest, unit = 2772, all = 3389, label } = {}) {
  const g = cv.getContext('2d'); let p = calmDots.matches ? 1 : 0, raf = 0, seen = false, odd = false;
  const draw = () => {
    const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!b.width) return;
    if (cv.width !== Math.round(b.width * k)) { cv.width = Math.round(b.width * k); cv.height = Math.round(b.height * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, b.width, b.height);
    let s = Math.sqrt(b.width * b.height / all); while (Math.floor(b.width / s) * Math.floor(b.height / s) < all) s *= .995;
    const cols = Math.floor(b.width / s), step = b.width / cols, done = p * all;
    for (const part of [0, 1, 2, 3]) { // unit waiting, unit done, integration waiting, integration done
      g.fillStyle = part > 1 ? rest : on; g.globalAlpha = part % 2 ? 1 : .22; g.beginPath();
      const from = part > 1 ? Math.max(unit, part % 2 ? 0 : done) : part % 2 ? 0 : done, to = part > 1 ? (part % 2 ? done : all) : Math.min(unit, part % 2 ? done : all);
      for (let i = Math.ceil(from); i < to; i++) { const x = (i % cols + .5) * step, y = (((i / cols) | 0) + .5) * step, r = step * (done - i < 60 && done > i && p < 1 ? .52 : .34); g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.284); }
      g.fill();
    }
    if (label) label.textContent = Math.round(done).toLocaleString('en-US');
  };
  const run = () => { cancelAnimationFrame(raf); if (calmDots.matches) return draw(); const t0 = performance.now(); const f = t => { p = Math.min(1, Math.max(0, (t - t0) / 2600)); p = p < 1 ? 1 - (1 - p) ** 2 : 1; if ((odd = !odd) || p === 1) draw(); if (p < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  new IntersectionObserver(e => { if (e[0].isIntersecting && !seen) { seen = true; run(); } }, { threshold: .4 }).observe(cv);
  new ResizeObserver(draw).observe(cv); draw(); return run;
}

// ---------- Nexus tile: six modules around one database, and what they hand to each other ----------
function moduleDots(cv, say) {
  const g = cv.getContext('2d'), M = [['HR', 0, 0], ['Assets', 1, 0], ['Finance', 2, 0], ['Accounting', 0, 1], ['KYC', 1, 1], ['Inventory', 2, 1]], TRIPS = [[0, 3, 'Payroll posts to the books.'], [2, 5, 'An order becomes a delivery.'], [0, 1, 'Leaving? Return the laptop first.'], [4, 2, 'One customer profile, used in sales.'], [5, 2, 'Sales pick from the real stock.']];
  let W = 0, H = 0, t = 0, last = 0, raf = 0, visible = false; const LONG = 3.4;
  const draw = () => {
    if (!W) return; const k = Math.min(2, devicePixelRatio || 1); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const size = Math.max(12, Math.min(16, W / 25)), pw = Math.min(W / 3 - 8, size * 7), ph = size * 2.3, at = i => [pw / 2 + 2 + M[i][1] * (W - pw - 4) / 2, M[i][2] ? H - ph / 2 - 2 : ph / 2 + 2], c = [W / 2, H / 2], trip = Math.floor(t / LONG) % TRIPS.length, [from, to, text] = TRIPS[trip], p = calmDots.matches ? .5 : Math.min(1, Math.max(0, (t % LONG - .3) / 2)), q = p * p * (3 - 2 * p);
    g.lineWidth = 2; for (let i = 0; i < 6; i++) { const [x, y] = at(i), on = i === from || i === to; g.strokeStyle = on ? '#24d786' : '#2c5a63'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, c[1]); g.lineTo(...c); g.stroke(); }
    const [ax, ay] = at(from), [bx, by] = at(to), road = [[ax, ay], [ax, c[1]], c, [bx, c[1]], [bx, by]], len = road.slice(1).map((r, i) => Math.hypot(r[0] - road[i][0], r[1] - road[i][1])); let d = q * len.reduce((a, b) => a + b, 0), s = 0; while (s < 3 && d > len[s]) d -= len[s++];
    const u = len[s] ? Math.min(1, d / len[s]) : 1, x = road[s][0] + (road[s + 1][0] - road[s][0]) * u, y = road[s][1] + (road[s + 1][1] - road[s][1]) * u;
    const box = (x, y, w, h, fill, line) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 9); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.stroke(); } };
    g.textAlign = 'center'; g.textBaseline = 'middle'; box(...c, size * 7, size * 3, '#041120', '#24d786'); g.fillStyle = '#fff'; g.font = `800 ${size * 1.35}px Montserrat, sans-serif`; g.fillText('Nexus', c[0], c[1] + 1);
    g.font = `700 ${size}px "Open Sans", sans-serif`; M.forEach(([name], i) => { const [x, y] = at(i), on = (i === from && p < 1) || (i === to && p >= .97); box(x, y, pw, ph, on ? '#12d27d' : '#fff'); g.fillStyle = '#0a2540'; g.fillText(name, x, y + 1); });
    if (p > 0 && p < 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 6, 0, 6.284); g.fill(); g.strokeStyle = '#041120'; g.stroke(); }
    if (say.textContent !== text) say.textContent = text;
  };
  const f = now => { raf = 0; if (!visible) return; t += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; draw(); if (!calmDots.matches) raf = requestAnimationFrame(f); };
  new ResizeObserver(() => { const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k); draw(); }).observe(cv);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; last = 0; if (visible && !raf) raf = requestAnimationFrame(f); }).observe(cv);
}

// ---------- Scribe: visits wait on the phone, then leave in order when the signal is back ----------
function syncDots(cv, say) {
  const g = cv.getContext('2d'), n = 7; let t = 0, raf = 0, last = 0, visible = false;
  const ease = p => p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p);
  let W = 0, H = 0; const measure = () => { const b = cv.getBoundingClientRect(); W = b.width; H = b.height; draw(); };
  const draw = () => {
    const k = Math.min(2, devicePixelRatio || 1); if (!W) return;
    if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const pw = Math.min(W * .2, H * .46), ph = Math.min(H * .86, pw * 1.75), px = W * .1, sx = W * .9 - pw * 1.1, y = (H - ph) / 2, r = Math.min(ph / (n * 2.9), 9);
    g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(px, y, pw, ph, pw * .18); g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(sx, y + i * ph / 3 + 3, pw * 1.1, ph / 3 - 6, 7); g.stroke(); }
    const online = t > 4.2 && t < 9.6; g.setLineDash([3, 8]); g.globalAlpha = online ? .9 : .28; g.beginPath(); g.moveTo(px + pw + 10, H / 2); g.lineTo(sx - 10, H / 2); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    if (!online) { const mx = (px + pw + sx) / 2; g.beginPath(); g.moveTo(mx - 9, H / 2 - 9); g.lineTo(mx + 9, H / 2 + 9); g.moveTo(mx + 9, H / 2 - 9); g.lineTo(mx - 9, H / 2 + 9); g.stroke(); }
    for (let i = 0; i < n; i++) {
      const born = ease((t - .3 - i * .45) / .4), sent = ease((t - 4.5 - i * .55) / .9), gone = ease((t - 9.7) / .5); if (!born) continue;
      const x0 = px + pw / 2, y0 = y + ph - r * 1.8 - i * r * 2.55, x1 = sx + pw * 1.1 * (.22 + (i % 3) * .28), y1 = y + ph / 3 * (((i / 3) | 0) + .5);
      const x = x0 + (x1 - x0) * sent, yy = sent ? y0 + (y1 - y0) * sent + Math.sin(sent * Math.PI) * (H / 2 - (y0 + y1) / 2) : y0 - (1 - born) * 14;
      g.globalAlpha = born * (1 - gone); g.fillStyle = sent >= 1 ? '#ffffff' : '#ffd166'; g.beginPath(); g.arc(x, yy, r * born, 0, 6.284); g.fill();
    }
    g.globalAlpha = 1; const text = t > 4.2 && t < 9.7 ? 'Signal is back. Sent in order.' : 'No signal. Saved on the phone.'; if (say.textContent !== text) say.textContent = text;
  };
  const f = now => { raf = 0; if (!visible) return; t += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (t > 10.4) t = 0; draw(); raf = requestAnimationFrame(f); };
  new ResizeObserver(measure).observe(cv);
  if (calmDots.matches) { t = 3.9; return measure(); }
  new IntersectionObserver(e => { visible = e[0].isIntersecting; last = 0; if (visible && !raf) raf = requestAnimationFrame(f); }).observe(cv);
}

// ---------- my brain: every dot is a note in my Obsidian vault, every line is a real link between two notes ----------
// The data is in brain.js, written by scripts/export-brain-map.py in the vault. Only group names and safe titles leave the vault.
function brainMap() {
  const cv = document.getElementById('brain-map'); if (!cv || !window.BRAIN) return;
  const { groups, notes, links } = window.BRAIN, N = notes.length, el = id => document.getElementById(id);
  const dots = new Dots(cv, notes.map(([g]) => [groups[g].color, groups[g].color])); dots.dark = true;
  const next = Array.from({ length: N }, () => []); for (const [a, b] of links) { next[a].push(b); next[b].push(a); }
  const deg = next.map(l => l.length), say = el('brain-say'), phone = matchMedia('(max-width:760px)');
  for (const [k, v] of [['notes', N], ['links', links.length.toLocaleString('en')], ['date', window.BRAIN.date], ['skills', window.BRAIN.skills]]) for (const t of document.querySelectorAll(`[data-brain=${k}]`)) t.textContent = v;
  const size = i => 1 + Math.min(1.1, Math.sqrt(deg[i]) * .13);
  let area = null, mode = 'brain', graph = null;

  // The outline, on a 400 by 320 sheet
  const OUT = new Path2D('M66 208C34 204 18 180 26 154C10 132 20 102 46 92C50 62 82 44 110 52C130 28 168 22 192 36C216 18 256 22 274 42C306 38 336 60 340 88C368 98 384 128 374 156C386 182 372 210 346 216C340 226 330 232 318 234C322 258 300 278 272 276C256 276 244 270 236 260C232 276 236 292 242 306L210 310C204 290 200 272 196 254C176 262 150 258 138 242C112 246 84 234 80 214C75 212 70 210 66 208Z');
  const FOLDS = new Path2D('M80 214C112 214 128 196 158 194C196 192 214 170 252 176M110 52C104 74 118 86 112 106M192 36C184 62 206 78 196 108C190 126 200 138 196 152M274 42C266 66 282 80 274 102M46 92C66 96 76 110 98 108M340 88C320 92 312 108 292 112M374 156C350 150 338 164 316 158M26 154C52 148 66 160 90 152M236 260C240 240 262 228 290 230C304 230 312 232 318 234M250 250C266 246 284 248 300 250M254 264C268 262 280 262 290 264');
  const probe = document.createElement('canvas').getContext('2d');
  const HOME = { work:[290,150], haven:[96,120], fixes:[220,90], standards:[150,80], skills:[178,176], ai:[262,70], projects:[96,190], me:[272,250] };

  // Working out the brain takes a moment, so it is done once, before you get there
  let ready = null; const brainSpots = () => { const key = dots.w + 'x' + dots.h; if (ready?.key !== key) ready = { key, spots: shapeBrain() }; return ready.spots; };
  function shapeBrain() {
    const W = dots.w, H = dots.h, side = phone.matches ? 14 : 300, box = { x: side, y: 16, w: W - side - (phone.matches ? 14 : 40), h: H - 32 };
    const s = Math.min(box.w / 366, box.h / 296), ox = box.x + (box.w - 366 * s) / 2 - 18 * s, oy = box.y + (box.h - 296 * s) / 2 - 20 * s; area = { s, ox, oy };
    const cells = gap => { const out = []; let odd = 0; for (let y = 16; y < 316; y += gap * .866, odd ^= 1) for (let x = 10 + odd * gap / 2; x < 390; x += gap) if (probe.isPointInPath(OUT, x, y)) out.push([x, y]); return out; };
    let lo = 4, hi = 40; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; cells(m).length >= N ? lo = m : hi = m; }
    const all = cells(lo); for (let k = 11; all.length > N;) { k = k * 16807 % 2147483647; all.splice(k % all.length, 1); }
    // each group gets the cells nearest to its own part of the brain
    const room = groups.map((_, g) => notes.filter(n => n[0] === g).length), owner = new Array(N).fill(-1), pairs = [];
    all.forEach(([x, y], c) => groups.forEach((g, i) => { const [hx, hy] = HOME[g.id]; pairs.push([Math.hypot(x - hx, y - hy) - Math.sqrt(room[i]) * lo * .56, c, i]); })); pairs.sort((a, b) => a[0] - b[0]);
    for (const [, c, g] of pairs) if (owner[c] < 0 && room[g] > 0) { owner[c] = g; room[g]--; }
    const mine = groups.map((_, g) => all.map((_, c) => c).filter(c => owner[c] === g)), at = new Array(N);
    groups.forEach((g, gi) => { const [hx, hy] = HOME[g.id]; const mid = mine[gi].sort((a, b) => Math.hypot(all[a][0] - hx, all[a][1] - hy) - Math.hypot(all[b][0] - hx, all[b][1] - hy)); notes.map((_, i) => i).filter(i => notes[i][0] === gi).sort((a, b) => deg[b] - deg[a]).forEach((i, k) => { at[i] = all[mid[k]]; }); });
    // swap neighbours inside a group while that makes the links shorter
    const cost = i => { let c = 0; for (const j of next[i]) c += Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1]); return c; };
    const lists = groups.map((_, g) => notes.map((_, i) => i).filter(i => notes[i][0] === g)); let r = 5; const rnd = n => (r = r * 16807 % 2147483647) % n;
    for (let k = 0; k < 9000; k++) { const l = lists[rnd(lists.length)]; if (l.length < 2) continue; const a = l[rnd(l.length)], b = l[rnd(l.length)]; if (a === b) continue; const was = cost(a) + cost(b); [at[a], at[b]] = [at[b], at[a]]; if (cost(a) + cost(b) > was) [at[a], at[b]] = [at[b], at[a]]; }
    return at.map(([x, y], i) => [ox + x * s, oy + y * s, lo * s * .3 * size(i)]);
  }

  // The same notes the way Obsidian's graph view lays them out: links pull, everything else pushes
  function graphSpots() {
    const W = dots.w, H = dots.h, side = phone.matches ? 10 : 290, cx = side + (W - side - 20) / 2, cy = H / 2, rx = (W - side - 40) / 2, ry = (H - 40) / 2;
    if (!graph) {
      const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
      for (let i = 0; i < N; i++) { const a = notes[i][0] / groups.length * 6.283 + i * .013, d = 90 + i * 7919 % 90; x[i] = Math.cos(a) * d; y[i] = Math.sin(a) * d; }
      for (let k = 0; k < 260; k++) {
        const heat = 1 - k / 260;
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = x[i] - x[j], dy = y[i] - y[j], q = dx * dx + dy * dy + 30; if (q > 90000) continue; const f = 95 / q; vx[i] += dx * f; vy[i] += dy * f; vx[j] -= dx * f; vy[j] -= dy * f; }
        for (const [a, b] of links) { const dx = x[b] - x[a], dy = y[b] - y[a], d = Math.hypot(dx, dy) || 1, f = (d - 34) / d * .09 / Math.sqrt(Math.min(deg[a], deg[b])); vx[a] += dx * f; vy[a] += dy * f; vx[b] -= dx * f; vy[b] -= dy * f; }
        for (let i = 0; i < N; i++) { vx[i] -= x[i] * .012; vy[i] -= y[i] * .012; const v = Math.hypot(vx[i], vy[i]), cap = 14 * heat + 1; if (v > cap) { vx[i] *= cap / v; vy[i] *= cap / v; } x[i] += vx[i]; y[i] += vy[i]; vx[i] *= .7; vy[i] *= .7; }
      }
      const far = Array.from({ length: N }, (_, i) => Math.hypot(x[i], y[i])).sort((a, b) => a - b)[Math.floor(N * .97)]; graph = { x, y, far };
    }
    const base = Math.min(rx, ry) * .021;
    return Array.from({ length: N }, (_, i) => { let u = graph.x[i] / graph.far, v = graph.y[i] / graph.far; const d = Math.hypot(u, v); if (d > 1) { u /= d; v /= d; } return [cx + u * rx * .96, cy + v * ry * .96, base * size(i) * 1.15]; });
  }

  // ---------- lines, the outline and the light that follows links ----------
  let picked = -1, group = -1, outline = 0, walk = [], step = 0, rest = 60, beatAt = 0;
  const root = notes.reduce((best, _, i) => deg[i] > deg[best] ? i : best, 0);
  const near = i => picked < 0 ? (group < 0 || notes[i][0] === group) : i === picked || next[picked].includes(i);
  dots.under = g => {
    const to = mode === 'brain' ? 1 : 0; outline += (to - outline) * .08; dots.fading = Math.abs(to - outline) > .01; if (!dots.fading) outline = to;
    if (area && outline > .02) { g.save(); g.translate(area.ox, area.oy); g.scale(area.s, area.s); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = outline; g.fillStyle = '#ffffff0a'; g.fill(OUT); g.strokeStyle = '#ffffff38'; g.lineWidth = 2; g.stroke(OUT); g.strokeStyle = '#ffffff1f'; g.lineWidth = 3; g.stroke(FOLDS); g.restore(); }
    const line = (list, color, alpha, width) => { g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width; g.beginPath(); for (const [a, b] of list) { if (dots.r[a] < .2 || dots.r[b] < .2) continue; g.moveTo(dots.x[a], dots.y[a]); g.lineTo(dots.x[b], dots.y[b]); } g.stroke(); };
    const quiet = picked >= 0 || group >= 0; line(links, '#cfd3ff', quiet ? .05 : .15, 1);
    if (quiet) line(links.filter(([a, b]) => picked >= 0 ? a === picked || b === picked : notes[a][0] === group || notes[b][0] === group), picked >= 0 ? groups[notes[picked][0]].color : groups[group].color, picked >= 0 ? .9 : .4, picked >= 0 ? 1.8 : 1.2);
  };
  // an agent reading: start at the busiest note, follow a few links, start again
  dots.live = g => {
    if (calmDots.matches || picked >= 0 || group >= 0) return;
    const now = performance.now(), beat = Math.min(4, (now - (beatAt || now)) / 16.7); beatAt = now;
    if (!walk.length) { if ((rest -= beat) > 0) return; walk = [root]; for (let k = 0; k < 5; k++) { const from = walk[walk.length - 1], list = next[from].filter(j => !walk.includes(j) && next[j].length); if (!list.length) break; walk.push(list[Math.floor(Math.random() * list.length)]); } step = 0; }
    step += .022 * beat; const k = Math.floor(step), p = step - k, a = walk[k], b = walk[k + 1];
    if (b === undefined) { walk = []; rest = 50; return; }
    for (let q = 0; q <= k; q++) { g.globalAlpha = Math.max(0, .75 - (step - q) * .16); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); const u = walk[q], w = walk[q + 1], e = q === k ? p : 1; g.moveTo(dots.x[u], dots.y[u]); g.lineTo(dots.x[u] + (dots.x[w] - dots.x[u]) * e, dots.y[u] + (dots.y[w] - dots.y[u]) * e); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 14; g.beginPath(); g.arc(dots.x[a] + (dots.x[b] - dots.x[a]) * p, dots.y[a] + (dots.y[b] - dots.y[a]) * p, 3.6, 0, 6.284); g.fill(); g.shadowBlur = 0;
  };
  dots.over = g => { if (picked < 0) return; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(dots.x[picked], dots.y[picked], dots.r[picked] + 5, 0, 6.284); g.stroke(); };

  // ---------- controls ----------
  const hello = say.textContent, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function pick(i, text) { picked = i; dots.only = i < 0 && group < 0 ? null : near; const n = i < 0 ? null : notes[i]; say.textContent = i < 0 ? (group < 0 ? hello : groups[group].about) : text || `${n[1] || groups[n[0]].one}, linked to ${plural(deg[i], 'other note')}.`; for (const c of skills) c.setAttribute('aria-pressed', i >= 0 && +c.dataset.note === i); dots.wake(); }
  const legend = el('brain-groups'), keys = groups.map((g, gi) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--g', g.color); b.setAttribute('aria-pressed', 'false'); b.append(g.name, Object.assign(document.createElement('small'), { textContent: notes.filter(n => n[0] === gi).length }));
    b.onclick = () => { group = group === gi ? -1 : gi; keys.forEach((k, j) => k.setAttribute('aria-pressed', j === group)); pick(-1); }; legend.append(b); return b; });
  const skills = [...document.querySelectorAll('[data-skill]')];
  for (const c of skills) { const i = notes.findIndex(n => n[1] === c.dataset.skill); c.dataset.note = i; c.onclick = () => { const on = picked !== i || i < 0; group = -1; keys.forEach(k => k.setAttribute('aria-pressed', 'false')); el('skill-say').textContent = c.dataset.say; if (i >= 0) pick(on ? i : -1); }; }
  const find = (x, y, max) => { let best = -1, d = max * max; for (let i = 0; i < N; i++) { const q = (dots.x[i] - x) ** 2 + (dots.y[i] - y) ** 2; if (q < d) { d = q; best = i; } } return best; };
  const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = find(...at(e), 22); cv.style.cursor = i < 0 ? '' : 'pointer'; if (i !== picked) pick(i); });
  cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pick(-1); });
  cv.addEventListener('click', e => { if (e.pointerType !== 'mouse') { const i = find(...at(e), 34); pick(i === picked ? -1 : i); } });
  const modes = [...document.querySelectorAll('[data-brain-mode]')];
  function arrange(fresh) { const spots = mode === 'brain' ? brainSpots() : graphSpots(); for (const m of modes) m.setAttribute('aria-pressed', m.dataset.brainMode === mode); dots.go(spots, fresh ? undefined : () => Math.random() * 26); }
  for (const m of modes) m.onclick = () => { if (mode !== m.dataset.brainMode) { mode = m.dataset.brainMode; arrange(); } };

  // The notes appear when you reach them: the busiest one first, then whatever it links to
  let born = false, w0 = 0, h0 = 0;
  const birth = () => { born = true; const far = new Array(N).fill(9), line = [root]; far[root] = 0; for (let q = 0; q < line.length; q++) for (const j of next[line[q]]) if (far[j] === 9) { far[j] = far[line[q]] + 1; line.push(j); }
    const spots = brainSpots(); for (let i = 0; i < N; i++) { dots.x[i] = dots.tx[i] = spots[root][0]; dots.y[i] = dots.ty[i] = spots[root][1]; dots.r[i] = 0; } dots.busy = !calmDots.matches; for (const m of modes) m.setAttribute('aria-pressed', m.dataset.brainMode === mode); dots.go(spots, i => 8 + Math.min(far[i], 6) * 20 + Math.random() * 22); };
  new ResizeObserver(() => { const b = cv.getBoundingClientRect(); if (!b.width || (Math.abs(b.width - w0) < 1 && Math.abs(b.height - h0) < 1)) return; w0 = b.width; h0 = b.height; dots.size(); if (born) arrange(true); }).observe(cv);
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => { if (!born) { dots.size(); if (dots.w) brainSpots(); } });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); dots.size(); birth(); } }, { threshold: .25 }).observe(cv);
}

// ---------- the relay: one task (a dot) goes through the team ----------
function relay() {
  const list = document.getElementById('relay'); if (!list) return;
  const steps = [...list.children].filter(e => e.tagName === 'LI'), ball = list.querySelector('.ball'), say = document.getElementById('relay-say');
  const plan = [[0, 'A new task comes in.'], [1, 'I read the plan first.'], [2, 'Approved. Someone writes the code.'], [3, 'A fresh pair of eyes checks it.'], [2, 'Sent back. It happens to all of us.'], [3, 'Checked again.'], [4, 'My turn. I click everything.'], [5, 'Shipped.']];
  let k = 0, timer = 0, on = false;
  const put = i => { const box = list.getBoundingClientRect(), last = steps[steps.length - 1].querySelector('i').getBoundingClientRect(), m = i < steps.length ? steps[i].querySelector('i').getBoundingClientRect() : { left: last.left, top: last.top + 0, width: last.width, height: last.height };
    ball.style.transform = `translate(${m.left - box.left + m.width / 2}px,${m.top - box.top + m.height / 2}px) scale(${i < steps.length ? 1 : 0})`; steps.forEach((s, j) => s.classList.toggle('now', j === i || (i === steps.length && j === steps.length - 1))); };
  const tick = () => { const [i, text] = plan[k]; put(i); say.textContent = text; k = (k + 1) % plan.length; timer = setTimeout(tick, k === 0 ? 1500 : 2100); };
  addEventListener('resize', () => { if (on) put(plan[(k + plan.length - 1) % plan.length][0]); });
  if (calmDots.matches) { put(2); say.textContent = plan[2][1]; on = true; return; }
  new IntersectionObserver(e => { if (e[0].isIntersecting && !on) { on = true; tick(); } else if (!e[0].isIntersecting && on) { on = false; clearTimeout(timer); } }, { threshold: .3 }).observe(list);
}
story();
brainMap();
relay();
