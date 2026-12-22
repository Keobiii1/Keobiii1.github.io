// Going in and coming back. A project opens as a dot that grows from where you clicked,
// and closes by shrinking into that same spot, wherever on the page that was.
const memory = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const iris = {
  set(way, x, y) {
    const r = document.documentElement; r.dataset.iris = way;
    r.style.setProperty('--ix', x + 'px'); r.style.setProperty('--iy', y + 'px');
    r.style.setProperty('--ir', Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 'px');
  },
  clear() { delete document.documentElement.dataset.iris; },
  middle(e) { const b = (e.querySelector?.('.pic') || e).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; },
  seen(e) { if (!e || !e.isConnected) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.bottom > 40 && b.top < innerHeight - 40; },
  land(e) { if (!e) return; e.classList.remove('landed'); void e.offsetWidth; e.classList.add('landed'); setTimeout(() => e.classList.remove('landed'), 1600); }
};
const here = document.documentElement.dataset.page; // scribe, nexus, or nothing on the home page

if (here) { // ---------- a project's own page ----------
  const from = memory.get('from');
  addEventListener('pagereveal', e => {
    if (!e.viewTransition || !from || from.back) return;
    iris.set('in', ...(from.hop || from.spot)); e.viewTransition.finished.finally(iris.clear);
  });
  addEventListener('pagehide', () => { const f = memory.get('from'); if (f && !f.hopping) memory.set('from', { ...f, back: true }); else if (f) memory.set('from', { ...f, hopping: false }); });
  addEventListener('pageshow', e => { if (e.persisted) { const f = memory.get('from'); if (f) memory.set('from', { ...f, back: false }); } });
  addEventListener('DOMContentLoaded', () => {
    if (from) for (const t of document.querySelectorAll('[data-back] span')) t.textContent = 'Back to ' + from.label;
    document.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      const back = e.target.closest('[data-back]'), hop = e.target.closest('[data-hop]');
      if (back && from && history.length > 1) { e.preventDefault(); history.back(); }
      // The other project replaces this one, so a single Back still returns to the start
      if (hop && from) { e.preventDefault(); const b = hop.getBoundingClientRect(); memory.set('from', { ...from, back: false, hopping: true, hop: [b.left + b.width / 2, b.top + b.height / 2] }); location.replace(hop.href); }
    });
  });
} else { // ---------- the home page ----------
  const arrive = view => {
    const from = memory.get('from'); if (!from || !from.back) return; memory.set('from', null);
    const spot = document.querySelectorAll(`a[href="${from.href}"]`)[from.i]; if (!spot) return;
    if (Math.abs(scrollY - from.y) > 4) scrollTo({ top: from.y, behavior: 'instant' });
    if (view) { iris.set('out', ...(iris.seen(spot) ? iris.middle(spot) : [innerWidth / 2, innerHeight / 2])); view.finished.finally(() => { iris.clear(); iris.land(spot); }); } else iris.land(spot);
  };
  addEventListener('pagereveal', e => arrive(e.viewTransition));
  addEventListener('pageshow', () => setTimeout(arrive, 120));
}
