// The recording compressor: the drag-to-compare picture on its page, and the small scene on its tile.
(() => {
  const box = document.getElementById('peek'); if (!box) return;
  const line = box.querySelector('input'); line.oninput = () => box.style.setProperty('--cut', line.value + '%');
})();

// ---------- the tile: one dot is one MB of my test recording. 27 don't fit in Discord's 20, but 4 do ----------
(() => {
  const cv = document.getElementById('squeeze'), say = document.getElementById('squeeze-say'); if (!cv) return;
  const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), BEFORE = 27, LIMIT = 20, AFTER = 4, ROWS = 4, STAY = 2.6, MOVE = 1.1;
  let W = 0, H = 0, t = 0, last = 0, raf = 0, visible = false, small = calm.matches;
  const draw = () => {
    if (!W) return; const k = Math.min(2, devicePixelRatio || 1); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const cols = Math.ceil(BEFORE / ROWS), s = Math.min((W - 6) / (cols + .3), (H - 6) / (ROWS + .3)), left = (W - s * (cols + .3)) / 2, top = (H - s * (ROWS + .3)) / 2, r = s * .36;
    const at = i => [left + s * ((i / ROWS | 0) + .65 + (i >= LIMIT ? .15 : 0)), top + s * (i % ROWS + .65)];
    g.strokeStyle = '#eef0fc'; g.lineWidth = 3; g.beginPath(); g.roundRect(left + s * .06, top + s * .06, s * (LIMIT / ROWS + .18), s * (ROWS + .18), s * .3); g.stroke();
    g.fillStyle = '#eef0fc1f'; for (let i = 0; i < LIMIT; i++) { g.beginPath(); g.arc(...at(i), r, 0, 6.284); g.fill(); }
    const p = calm.matches ? 1 : Math.min(1, t / MOVE), e = p * p * (3 - 2 * p), q = small ? e : 1 - e;
    for (let i = BEFORE - 1; i >= 0; i--) { const [x0, y0] = at(i), [x1, y1] = at(i % AFTER); g.fillStyle = i >= LIMIT && q < .5 ? '#ff9b92' : '#f5b62e'; g.beginPath(); g.arc(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, r, 0, 6.284); g.fill(); }
    const text = small ? '4 MB. It fits, and you can still read it.' : '27 MB. Discord takes 20.'; if (p >= .5 && say.textContent !== text) say.textContent = text;
  };
  const f = time => { raf = 0; if (!visible) return; t += last ? Math.min(.05, (time - last) / 1000) : 0; last = time; if (t > STAY + MOVE) { small = !small; t = 0; } if (t <= MOVE + .1) draw(); raf = requestAnimationFrame(f); };
  if (!small) t = MOVE;
  new ResizeObserver(() => { const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k); draw(); }).observe(cv);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; last = 0; if (visible && !raf && !calm.matches) raf = requestAnimationFrame(f); }).observe(cv);
})();
