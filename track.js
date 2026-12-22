// The side track: a stop for every section, and a ball that shows where you are.
// Click a stop, or drag the ball like a scrollbar. On phones it only shows while you scroll.
(() => {
  const nav = document.getElementById('track'), root = document.documentElement, line = nav.querySelector('.line'), ball = nav.querySelector('.you'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STOPS = [['story', 'Start', '#ff6fae'], ['projects', 'Projects', '#ffb454'], ['work', 'Experience', '#a883ff'], ['ai', 'AI', '#24c97b'], ['walk', 'Office', '#7d92ff'], ['about', 'About', '#ff935c'], ['contact', 'Contact', '#2fb9d6']];
  const n = STOPS.length - 1, stops = STOPS.map(([id, name], i) => { const a = document.createElement('a'), s = document.createElement('span'); s.textContent = name; a.style.top = i / n * 100 + '%'; a.append(s); nav.append(a); return { a, el: document.getElementById(id) }; });
  nav.append(ball); root.classList.add('tracked');
  let tops = [], end = 1, due = 0, rest = 0;
  // Where each section starts, in page pixels. The last stop is always the very end of the page
  const measure = () => { end = Math.max(1, root.scrollHeight - innerHeight); tops = stops.map(s => Math.min(end, s.el.getBoundingClientRect().top + scrollY)); tops[0] = 0; tops[n] = end; for (let i = n - 1; i > 0; i--) tops[i] = Math.min(tops[i], tops[i + 1] - 1); };
  const at = y => { let i = 0; while (i < n - 1 && y >= tops[i + 1]) i++; return [i, Math.max(0, Math.min(1, (y - tops[i]) / (tops[i + 1] - tops[i])))]; };
  const draw = () => {
    due = 0; measure(); const [i, k] = at(scrollY), on = k > .985 ? i + 1 : i;
    ball.style.top = (i + k) / n * 100 + '%'; ball.style.setProperty('--at', STOPS[on][2]); nav.classList.toggle('top', scrollY < innerHeight * .5); stops.forEach((s, j) => s.a.classList.toggle('on', j === on));
  };
  const soon = () => { if (!due) due = requestAnimationFrame(draw); };
  addEventListener('scroll', () => { nav.classList.add('moving'); clearTimeout(rest); rest = setTimeout(() => nav.classList.remove('moving'), 1100); soon(); }, { passive: true });
  addEventListener('resize', soon); new ResizeObserver(soon).observe(document.body);
  const go = (y, smooth) => scrollTo({ top: y, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
  nav.addEventListener('pointerdown', e => {
    if (e.button) return; e.preventDefault(); const start = e.clientY, stop = e.target.closest('a'); let far = false;
    const b = line.getBoundingClientRect(), to = y => { const p = Math.max(0, Math.min(1, (y - b.top) / b.height)) * n, i = Math.min(n - 1, Math.floor(p)); return tops[i] + (p - i) * (tops[i + 1] - tops[i]); };
    const move = m => { if (!far && Math.abs(m.clientY - start) < 4) return; far = true; nav.classList.add('drag'); go(to(m.clientY)); };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); nav.classList.remove('drag'); if (!far) go(stop ? tops[stops.findIndex(s => s.a === stop)] : to(start), true); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  draw();
})();
