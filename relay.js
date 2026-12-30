// How I work with AI: one real task, and what each of the five steps left behind.
// Pick a step on the left (or press Next) and its paper comes to the top. The small people are from my pixel office.
(() => {
  const tabs = [...document.querySelectorAll('#way [role=tab]')], papers = tabs.map(t => document.getElementById(t.getAttribute('aria-controls'))), world = window.officeWorld; if (!tabs.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function pick(i, focus) {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; papers[k].classList.toggle('on', k === i); papers[k].inert = k !== i; });
    if (focus) tabs[i].focus({ preventScroll: true });
    if (!calm.matches) tabs[i].querySelector('canvas').animate([{ transform: 'none' }, { transform: 'translateY(-9px)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }
  tabs.forEach((t, i) => {
    t.onclick = () => pick(i);
    t.onkeydown = e => { const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); pick((to + tabs.length) % tabs.length, true); };
    const cv = t.querySelector('canvas'); if (!world?.spriteFor) return;
    const s = world.spriteFor({ id: 'way-' + cv.dataset.who, ...world.LOOKS[cv.dataset.who] }, 'stand', 0); cv.width = 22; cv.height = 34; cv.getContext('2d').drawImage(s.img, -2, -8);
  });
  // On a phone the steps sit above the paper, so Next brings them back into view
  for (const b of document.querySelectorAll('#way [data-to]')) b.onclick = () => { pick(+b.dataset.to, true); const top = document.getElementById('way').getBoundingClientRect().top; if (top < 0) document.getElementById('way').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };
  document.getElementById('way').classList.add('ready'); pick(0);
})();
