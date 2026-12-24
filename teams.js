// The volleyball team maker: the demo on its page, and the small scene on its tile. The players are made up.
const teamMaker = (() => {
  // From here to the matching line below, this is the same code the club's app runs
  /* Team maker: balances levels, setters, middles and late arrivals, keeps barkadas together. */
  function makeTeams_(people, opts, rnd) {
    rnd = rnd || Math.random;
    const n = people.length;
    const size = Math.max(2, Number(opts.teamSize) || 6);
    let T = Number(opts.numTeams) || Math.max(2, Math.round(n / size));
    T = Math.max(1, Math.min(T, n));
    const ps = people.map((p, i) => Object.assign({}, p, { id: i, caps: parseCaps_(p.pos), score: levelScore_(p.level) }));
    const ctx = {
      T: T, maxSize: Math.ceil(n / T), minSize: Math.floor(n / T),
      avg: ps.reduce((s, p) => s + p.score, 0) / n,
      adv: ps.filter(p => p.score >= 3).length / T,
      late: ps.filter(p => p.late).length / T,
      setters: ps.filter(p => p.caps.S).length,
      mids: ps.filter(p => p.caps.M).length,
    };

    // units = a barkada (kept together) or a single player
    const groups = new Map(), units = [];
    ps.forEach(p => {
      const g = opts.keepBarkada && p.barkada ? key_(p.barkada) : '';
      if (!g) { units.push([p]); return; }
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(p);
    });
    groups.forEach(m => {
      const per = Math.ceil(m.length / Math.ceil(m.length / ctx.maxSize));
      for (let i = 0; i < m.length; i += per) units.push(m.slice(i, i + per));
    });
    units.forEach(u => {
      const f = u.map(p => Number(p.fixed)).filter(x => x >= 1 && x <= T)[0];
      u.fixed = f ? f - 1 : -1;
    });

    let best = null, bestCost = Infinity;
    for (let restart = 0; restart < 6; restart++) {
      const where = initialPlacement_(units, ctx, rnd);
      const c = improve_(units, where, ctx, rnd);
      if (c < bestCost) { bestCost = c; best = where.slice(); }
    }
    const teams = Array.from({ length: T }, () => []);
    units.forEach((u, i) => u.forEach(p => teams[best[i]].push(p)));
    teams.forEach(t => t.sort((a, b) => b.score - a.score));
    return { teams: teams, cost: bestCost };
  }
  function initialPlacement_(units, ctx, rnd) {
    const order = units.map((u, i) => i);
    shuffle_(order, rnd);
    order.sort((a, b) => (units[b].fixed >= 0) - (units[a].fixed >= 0) || units[b].length - units[a].length);
    const sizes = Array(ctx.T).fill(0), lvl = Array(ctx.T).fill(0), where = Array(units.length);
    order.forEach(i => {
      const u = units[i];
      let t = u.fixed;
      if (t < 0) {
        let bestT = 0, bestKey = Infinity;
        for (let k = 0; k < ctx.T; k++) {
          const over = sizes[k] + u.length > ctx.maxSize ? 1000 : 0;
          const key = over + sizes[k] * 10 + lvl[k] + rnd();
          if (key < bestKey) { bestKey = key; bestT = k; }
        }
        t = bestT;
      }
      where[i] = t;
      sizes[t] += u.length;
      lvl[t] += u.reduce((s, p) => s + p.score, 0);
    });
    return where;
  }
  function improve_(units, where, ctx, rnd) {
    const movable = units.map((u, i) => i).filter(i => units[i].fixed < 0);
    let cost = teamsCost_(units, where, ctx);
    if (movable.length < 1 || ctx.T < 2) return cost;
    for (let it = 0; it < 3000; it++) {
      const i = movable[Math.floor(rnd() * movable.length)];
      const from = where[i];
      if (rnd() < 0.3) { // move one unit
        const to = Math.floor(rnd() * ctx.T);
        if (to === from) continue;
        where[i] = to;
        const c = teamsCost_(units, where, ctx);
        if (c <= cost) cost = c; else where[i] = from;
      } else { // swap two units of the same size
        const j = movable[Math.floor(rnd() * movable.length)];
        if (where[j] === from || units[j].length !== units[i].length) continue;
        where[i] = where[j]; where[j] = from;
        const c = teamsCost_(units, where, ctx);
        if (c <= cost) cost = c; else { where[j] = where[i]; where[i] = from; }
      }
    }
    return cost;
  }
  function teamsCost_(units, where, ctx) {
    const t = Array.from({ length: ctx.T }, () => ({ n: 0, lvl: 0, adv: 0, late: 0, set: 0, mid: 0 }));
    units.forEach((u, i) => {
      const s = t[where[i]];
      u.forEach(p => {
        s.n++; s.lvl += p.score;
        if (p.score >= 3) s.adv++;
        if (p.late) s.late++;
        if (p.caps.S) s.set++;
        if (p.caps.M) s.mid++;
      });
    });
    const setCap = Math.ceil(ctx.setters / ctx.T), midCap = Math.ceil(ctx.mids / ctx.T);
    let c = 0;
    t.forEach(s => {
      c += 50 * (Math.max(0, s.n - ctx.maxSize) + Math.max(0, ctx.minSize - s.n));
      c += Math.pow(s.lvl - ctx.avg * s.n, 2);
      c += 2 * Math.pow(s.adv - ctx.adv, 2);
      c += 1.5 * Math.pow(s.late - ctx.late, 2);
      if (ctx.setters >= ctx.T && s.set === 0) c += 6;
      if (s.set > setCap) c += 3 * (s.set - setCap);
      if (ctx.mids >= ctx.T && s.mid === 0) c += 2;
      if (s.mid > midCap + 1) c += s.mid - midCap - 1;
    });
    return c;
  }
  function parseCaps_(pos) {
    const s = String(pos || '').toLowerCase().trim();
    const c = { S: /set|sitter/.test(s), M: /mid/.test(s), O: /open|outside|hitter|spik|opne/.test(s), X: /oppo/.test(s), L: /lib/.test(s) };
    c.any = /util|n\/a|any/.test(s) || !(c.S || c.M || c.O || c.X || c.L);
    if (c.any) { c.O = true; } // flexible players can always cover an Open spot
    return c;
  }
  function levelScore_(l) { const s = String(l).toLowerCase(); return s.indexOf('adv') === 0 ? 3 : s.indexOf('int') === 0 ? 2 : 1; }
  function key_(n) { return String(n || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function shuffle_(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // End of the app's code

  const PEOPLE = [['Ana', 'Setter', 3], ['Ben', 'Open', 2], ['Carlo', 'Middle', 3], ['Dina', 'Open', 1, 'pals'], ['Enzo', 'Setter', 2, 'late'], ['Faye', 'Middle', 2], ['Gino', 'Opposite', 3], ['Hana', 'Open', 1, 'pals'], ['Ivan', 'Open', 3], ['Jo', 'Setter', 3], ['Kiko', 'Middle', 1], ['Lara', 'Opposite', 2, 'late'], ['Migs', 'Open', 2], ['Nina', 'Open', 3], ['Omar', 'Middle', 2], ['Pia', 'Open', 1, 'late'], ['Quin', 'Opposite', 1], ['You', 'Any', 1]]
    .map(([name, pos, score, tag], i) => ({ i, name, pos, score, level: ['', 'Beginner', 'Intermediate', 'Advanced'][score], late: tag === 'late', barkada: tag === 'pals' ? 'pals' : '' }));
  const three = list => [0, 6, 12].map(k => list.slice(k, k + 6));
  const totals = teams => teams.map(t => t.reduce((s, p) => s + p.score, 0));
  return {
    PEOPLE, totals,
    queue: () => three(PEOPLE),
    luck: () => three(shuffle_(PEOPLE.slice(), Math.random)),
    fair: () => makeTeams_(PEOPLE, { teamSize: 6, numTeams: 3, keepBarkada: true }).teams.map(t => t.map(p => PEOPLE[p.i]))
  };
})();
const COURTS = ['#1f3f7a', '#7d2b30', '#1f5b47']; // the team colors in the app

// ---------- the demo: luck against the team maker ----------
(() => {
  const box = document.getElementById('teams'); if (!box) return;
  const say = document.getElementById('teams-say'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const cards = COURTS.map((color, k) => {
    const total = make('b'), list = make('ul'), card = make('div', { className: 'team' }, make('h4', {}, `Team ${k + 1}`, make('span', {}, 'Level ', total)), list);
    card.style.setProperty('--court', color); box.append(card); return { total, list };
  });
  // One row for each player. The rows are kept, so you can follow a player to the next team
  const rows = teamMaker.PEOPLE.map(p => {
    const dots = make('span', { className: 'lv' }, make('span', { className: 'sr', textContent: p.level })); for (let i = 0; i < p.score; i++) dots.append(make('i'));
    const row = make('li', { className: p.name === 'You' ? 'you' : '' }, make('b', { textContent: p.name }), dots, make('span', { className: 'pos', textContent: p.pos }));
    if (p.late) row.append(make('em', { textContent: '7PM' })); if (p.barkada) row.append(make('em', { className: 'pal', textContent: 'Friends' }));
    return row;
  });
  const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  const problems = teams => {
    const out = [], team = test => teams.map((t, k) => test(t) ? k + 1 : 0).filter(Boolean);
    const none = team(t => !t.some(p => p.pos === 'Setter')); if (none.length) out.push(none.length > 1 ? `Teams ${and(none)} have no setter.` : `Team ${none} has no setter.`);
    if (!team(t => t.filter(p => p.barkada).length === 2).length) out.push('Dina and Hana came together and got split up.');
    const late = team(t => t.filter(p => p.late).length > 1); if (late.length) out.push(`Team ${late[0]} has to wait for ${teams[late[0] - 1].filter(p => p.late).length === 3 ? 'all three' : 'two'} late players.`);
    return out;
  };
  const show = (teams, how) => {
    const before = rows.map(r => r.getBoundingClientRect());
    const sums = teamMaker.totals(teams), wrong = problems(teams), even = Math.max(...sums) - Math.min(...sums) < 2;
    teams.forEach((t, k) => { cards[k].total.textContent = sums[k]; cards[k].list.replaceChildren(...t.map(p => rows[p.i])); });
    const levels = `Levels ${and(sums)}.`;
    say.textContent = how === 'fair' ? `${levels} ${wrong.length ? wrong.join(' ') : 'A setter on every team, one late player each, and Dina and Hana stay together.'}`
      : even && !wrong.length ? `${levels} Luck got it right. Don't get used to it.` : `${how === 'queue' ? 'First come, first served. ' : ''}${levels} ${wrong.slice(0, 2).join(' ')}`;
    if (calm.matches || !before[0].width) return;
    rows.forEach((r, i) => { const b = r.getBoundingClientRect(), x = before[i].left - b.left, y = before[i].top - b.top; if (x || y) r.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.9,.3,1)' }); });
  };
  document.getElementById('teams-luck').onclick = () => show(teamMaker.luck(), 'luck');
  document.getElementById('teams-fair').onclick = () => show(teamMaker.fair(), 'fair');
  show(teamMaker.queue(), 'queue');
})();

// ---------- the tile: every dot is a player from the demo, and a bigger dot is a better one. The yellow one is you ----------
(() => {
  const cv = document.getElementById('courts'), say = document.getElementById('courts-say'); if (!cv) return;
  const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), STAY = 3, MOVE = .9;
  let W = 0, H = 0, t = 0, last = 0, raf = 0, visible = false, fair = calm.matches, now = fair ? teamMaker.fair() : teamMaker.queue(), was = now;
  const place = (teams, i) => {
    const gap = Math.max(8, W * .025), w = (W - gap * 2) / 3; let k = 0, n = 0; teams.forEach((team, q) => { const j = team.findIndex(p => p.i === i); if (j >= 0) { k = q; n = j; } });
    return [k * (w + gap) + w * (n % 3 + .5) / 3, H * (.47 + .3 * (n / 3 | 0))];
  };
  const draw = () => {
    if (!W) return; const k = Math.min(2, devicePixelRatio || 1); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const gap = Math.max(8, W * .025), w = (W - gap * 2) / 3, p = calm.matches ? 1 : Math.min(1, t / MOVE), q = p * p * (3 - 2 * p), sums = teamMaker.totals(p < .5 ? was : now), big = Math.min(w / 7.6, H * .11);
    COURTS.forEach((c, i) => {
      const x = i * (w + gap); g.fillStyle = c; g.beginPath(); g.roundRect(x, 0, w, H, 12); g.fill();
      g.strokeStyle = '#ffffff40'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, H * .3); g.lineTo(x + w, H * .3); g.stroke();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.min(H * .19, w * .3)}px Montserrat, sans-serif`; g.fillText(sums[i], x + w / 2, H * .16);
    });
    for (const m of teamMaker.PEOPLE) { const [x0, y0] = place(was, m.i), [x1, y1] = place(now, m.i), up = Math.sin(q * Math.PI) * H * .12 * (x0 !== x1); g.fillStyle = m.name === 'You' ? '#ffd445' : '#fff'; g.beginPath(); g.arc(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - up, big * [0, .46, .72, 1][m.score], 0, 6.284); g.fill(); }
    const text = fair ? 'The team maker: every team adds up the same.' : 'By luck: somebody is going to have a long night.'; if (p >= .5 && say.textContent !== text) say.textContent = text;
  };
  const uneven = () => { for (;;) { const x = teamMaker.luck(), s = teamMaker.totals(x); if (Math.max(...s) - Math.min(...s) > 2) return x; } };
  const f = time => { raf = 0; if (!visible) return; t += last ? Math.min(.05, (time - last) / 1000) : 0; last = time; if (t > STAY + MOVE) { was = now; fair = !fair; now = fair ? teamMaker.fair() : uneven(); t = 0; } if (t <= MOVE + .1) draw(); raf = requestAnimationFrame(f); };
  new ResizeObserver(() => { const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k); draw(); }).observe(cv);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; last = 0; if (visible && !raf && !calm.matches) raf = requestAnimationFrame(f); }).observe(cv);
  document.fonts?.ready.then(draw);
})();
