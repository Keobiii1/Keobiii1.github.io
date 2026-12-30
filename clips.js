// The clip pipeline's tile: a long video goes by, one moment is picked, it becomes a phone clip, and it waits for my yes.
(() => {
  const cv = document.getElementById('clipcut'), say = document.getElementById('clipcut-say'); if (!cv) return;
  const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), N = 14, FROM = 8, TO = 11, LOOP = 9.5;
  let W = 0, H = 0, t = calm.matches ? 7 : 0, last = 0, raf = 0, visible = false;
  const ease = p => p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p;
  const box = (x, y, w, h, r, fill, line) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.stroke(); } };
  const draw = () => {
    if (!W) return; const k = Math.min(2, devicePixelRatio || 1); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineWidth = 3;
    const seen = ease(t / 3), up = ease((t - 3.7) / 1.1), ok = ease((t - 6.1) / .4), gap = 4, w = (W - gap * (N - 1)) / N, h = Math.min(w * 1.5, H * .2), y = H - h - 6, at = i => i * (w + gap);
    for (let i = 0; i < N; i++) { const mine = i >= FROM && i < TO; box(at(i), y, w, h, 4, mine && t > 3 ? '#8fe070' : (i + .5) / N < seen ? '#5f7d63' : '#2f4634'); }
    if (t < 3.2) { const x = seen * W; g.fillStyle = '#fff'; g.fillRect(Math.min(W - 3, x), y - 8, 3, h + 14); }
    if (up > 0) {
      const ph = H - h - 34, pw = ph * .56, x0 = at(FROM), w0 = at(TO) - gap - x0, x = mix(x0, W / 2 - pw / 2, up), top = mix(y, 8, up), ww = mix(w0, pw, up), hh = mix(h, ph, up);
      box(x, top, ww, hh, mix(4, 14, up), '#0e1a11', '#8fe070');
      g.globalAlpha = ease((up - .7) / .3); const m = ww * .13;
      box(x + m, top + hh * .09, ww - m * 2, hh * .07, 4, '#fff'); box(x + m, top + hh * .2, (ww - m * 2) * .7, hh * .07, 4, '#fff');
      g.fillStyle = '#5f7d63'; g.beginPath(); g.moveTo(x + ww * .41, top + hh * .42); g.lineTo(x + ww * .64, top + hh * .53); g.lineTo(x + ww * .41, top + hh * .64); g.fill();
      const bw = (ww - m * 2 - 6) / 2, bh = hh * .13, by = top + hh * .8; box(x + m, by, bw, bh, bh / 2, ok > 0 ? '#8fe070' : '#2f4634', '#8fe070'); box(x + m + bw + 6, by, bw, bh, bh / 2, null, '#5f7d63');
      const cx = x + m + bw / 2, cy = by + bh / 2, s = bh * .22; g.strokeStyle = ok > 0 ? '#0e1a11' : '#8fe070'; g.beginPath(); g.moveTo(cx - s, cy); g.lineTo(cx - s * .2, cy + s * .8); g.lineTo(cx + s * 1.1, cy - s * .8); g.stroke();
      const dx = x + m + bw * 1.5 + 6; g.strokeStyle = '#a9bfac'; g.beginPath(); g.moveTo(dx - s, cy - s); g.lineTo(dx + s, cy + s); g.moveTo(dx + s, cy - s); g.lineTo(dx - s, cy + s); g.stroke(); g.globalAlpha = 1;
    }
    const text = t < 3.2 ? 'Gemini watches the whole video.' : t < 5 ? 'One good moment gets cut.' : ok > 0 ? 'I said yes. Now it can go out.' : 'Nothing goes out until I say yes.'; if (say.textContent !== text) say.textContent = text;
  };
  const f = now => { raf = 0; if (!visible) return; t += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (t > LOOP) t = 0; draw(); raf = requestAnimationFrame(f); };
  new ResizeObserver(() => { const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k); draw(); }).observe(cv);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; last = 0; if (visible && !raf && !calm.matches) raf = requestAnimationFrame(f); }).observe(cv);
})();
