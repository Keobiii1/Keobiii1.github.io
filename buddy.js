// Pixel me. He stands in the empty space next to each heading, so he never covers anything.
// Tap him for a tip and the next stop. Pick him up and something goes wrong, every time in a different way.
// Where you pull him matters too: down opens a parachute, any other way and he flies head first behind your finger.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), page = document.documentElement.dataset.page || 'home', $ = (q, o = document) => o.querySelector(q);

  // ---------- where he stands and what he says there ----------
  const HOME = [
    { at: '.key b', id: 'story', only: '(min-width:1200px) and (min-height:700px)', tip: 'Poke the dots in my name. They always come back.', more: ['788 commits. I felt every one of them.'] },
    { at: '.work-head h2', id: 'projects', name: 'Projects', tip: 'Every card opens its own page. The big pink one is live, so start there.', more: ['My first website is at the bottom. Be kind.', 'I counted the cards. Twice. I\'m a professional.'] },
    { at: '.exp-intro h2', id: 'work', name: 'Experience', tip: 'My day job. Open Scribe or Nexus and press the buttons. Nothing breaks. Probably.', more: ['3,389 tests. I know some of them by name.'] },
    { at: '.ai-head h2', id: 'ai', name: 'AI', tip: 'Watch the work go around. Two of the five people are me.', more: ['The dots in the brain are my real notes. Tap a few.', 'They type, I approve. I have the crown for a reason.', 'None of them ask for overtime pay.'] },
    { at: '.walk-in h2', id: 'walk', name: 'Office', tip: 'You can walk around in there. Click the floor or use the arrow keys.', more: ['Yes, that\'s also me at the desk. Don\'t think about it.', 'The arcade works. I checked during work hours.'] },
    { at: '.about h2', id: 'about', name: 'About', tip: 'Tap my photo. The other side is more accurate.', more: ['The suit is real. The height isn\'t.'], flow: '(max-width:900px)' },
    { at: '.contact h2', id: 'contact', name: 'Contact', tip: 'If you\'re hiring, this is my favorite part of the page.', more: ['I\'d shake your hand, but mine is two pixels wide.'], prop: 'sign' }
  ];
  const PROJECT = {
    haven: ['nails', 'Gel-X, almond shape. It\'s called research.'], volleyball: ['ball', 'My position? Left side. Of the bench.'], compressor: ['clipplay', 'I tested it on myself first. I used to be taller.'], cis: ['pen', 'Sign here, please. And here. And here.'], office: ['mug', 'I look better at this size.'],
    lolakad: ['clip', 'I read your ID. Now please check that I read it right.'], clips: ['phone', 'Approve or skip? I\'m waiting. No pressure.'],
    elsewhere: ['lamp', 'Don\'t open the door. Okay, open the door.'], bottle2print: ['bottle', 'It eats bottles. I checked, it doesn\'t eat people.'], notibin: ['trash', 'It tells you when it\'s full. My inbox should try that.'],
    jof: ['scissors', 'Fresh cut. You just can\'t see it under the crown.'], tictactoe: ['xo', 'Try Expert. I\'ll wait.'], lab: ['clip', 'Four labs, one calendar. We survived.'],
    websites: ['shades', 'Yes, I wrote "Keobi the Great". Yes, I\'d do it again.'], site: ['wrench', 'You\'re standing in it.'], scribe: ['phone', 'No signal? No problem. That\'s the whole point.'], nexus: ['check', '3,389 little green lights. Very relaxing.']
  };
  // Each disaster: what he shouts, what he says after landing
  const DRAG = {
    panic: [['PUT ME DOWN!', 'I have a deadline!', 'This is not in my job description!'], ['Rude. But fun.', 'I\'m telling HR. I am HR.']],
    jetpack: [['I built this jetpack myself!', 'No tests. No regrets.'], ['Out of fuel. I knew I forgot something.', 'It worked on my machine.']],
    wings: [['I\'m a bug now. Please don\'t fix me!', 'Flap flap flap flap flap!'], ['Smooth landing. Ten out of ten.', 'My arms. I can\'t feel my arms.']],
    tickle: [['Hahaha! Stop! I\'ll talk!', 'Okay, okay! It was me! I broke the build!'], ['I told you everything I know.', 'Fine. I\'ll fix the bug.']],
    stretch: [['I\'m not that flexible!', 'My legs! They\'re responsive!'], ['And back to normal size.', 'I was tall for a second. It was beautiful.']]
  };
  // What he shouts when you pull him somewhere, and what he says after a parachute landing
  const WAY = {
    down: ['Parachute! I packed it myself!', 'Going down. Like a deploy on a Friday.', 'It opened! I\'m as surprised as you are.'],
    up: ['To the cloud! The real one!', 'Finally, a promotion!', 'I can see my commits from here!'],
    left: ['Git revert! Git revert!', 'Ctrl+Z! Ctrl+Z!', 'We\'re going back? I just got here!'],
    right: ['Fast-forward merge!', 'Shipping it!', 'No speed limit in this browser!']
  }, SOFT = ['Soft landing. No rollback needed.', 'Now I have to fold this thing.'], RISE = { // his ways back up, in turns
    boots: ['Thrusters on! Tested once, by accident.', 'Boots online. Battery at 3%.', 'Please stand clear of the CEO.'],
    swing: ['I saw this in a movie. Twice.', 'Rope, don\'t fail me now!', 'Who needs an elevator?'],
    balloons: ['Balloons. The stairs are still in the backlog.', 'Going up! Hold my crown.', 'Back to work. The scenic way.']
  };
  const pickFrom = (list, k) => list[k % list.length];

  // ---------- style: shared by the home page, Scribe and Nexus ----------
  const style = document.createElement('style');
  style.textContent = `@media not all and (min-width:1200px) and (min-height:700px){.with-me.opt{display:contents!important}.with-me.opt .spot{display:none}}
.with-me{position:relative;display:flex;align-items:flex-end;gap:clamp(12px,1.8vw,26px)}.with-me:not(.opt)>:first-child{margin-block:0!important}.with-me>:first-child{flex:0 1 auto;min-width:0}
.spot{--u:3px;position:relative;flex:none;width:calc(16*var(--u));height:calc(31*var(--u));margin-bottom:2px}@media(max-width:760px){.spot{--u:2px;width:44px}}
#buddy{position:absolute;left:0;top:0;width:100%;height:100%;padding:0;margin:0;border:0;background:none;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#buddy.held{cursor:grabbing}#buddy.loose{position:fixed;z-index:9;right:auto;bottom:auto}#buddy:focus-visible{outline:3px solid currentColor;outline-offset:4px;border-radius:8px}
#buddy canvas{position:absolute;left:50%;bottom:calc(-22*var(--u));width:calc(60*var(--u));height:calc(78*var(--u));margin-left:calc(-30*var(--u));image-rendering:pixelated;pointer-events:none;transform-origin:50% 34%}
#buddy-rope{position:fixed;left:0;top:0;z-index:8;height:4px;margin-top:-2px;transform-origin:0 50%;pointer-events:none;background:repeating-linear-gradient(100deg,#c99a5b 0 5px,#8a5a36 5px 8px);box-shadow:0 0 0 1px #15121d}#buddy-rope[hidden]{display:none}#buddy-rope::after{content:"";position:absolute;right:-7px;top:-5px;width:14px;height:14px;border-radius:50%;background:#c9ced8;border:3px solid #15121d}
#buddy-say{position:absolute;z-index:8;width:max-content;max-width:min(300px,calc(100vw - 40px));padding:12px 16px;border-radius:16px;border:2px solid #171625;background:#fff;color:#171625;font:600 15px/1.45 var(--body,'Open Sans',sans-serif);letter-spacing:0;text-align:left}
#buddy-say.loose{position:fixed!important}#buddy-say[hidden]{display:none}#buddy-say button{display:block;min-height:40px;margin:8px 0 0;padding:0 16px;border:0;border-radius:99px;background:#171625;color:#fff;font:inherit;cursor:pointer}#buddy-say button:hover{background:#4a4660}`;
  document.head.append(style);

  // ---------- the drawing: same art as the office, 60 by 78 pixels with room for the props ----------
  const W = 60, H = 78, OX = 22, OY = 32;
  const buddy = Object.assign(document.createElement('button'), { type: 'button', id: 'buddy' }), cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), out = cv.getContext('2d');
  const paper = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = paper.getContext('2d'); buddy.append(cv);
  buddy.setAttribute('aria-label', 'Pixel Kirby. Press for a tip, or drag him around.');
  const SKIN = '#e8b88a', SKIN2 = '#c8925f', SUIT = '#1e1e28', SUIT2 = '#15151c', HAIR = '#111018', PANTS = '#2d3350', PANTS2 = '#1f2338', SHOE = '#231d26';
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(OX + Math.round(x), OY + Math.round(y), w, h); };
  const f = (x, y, w, h, c) => { out.fillStyle = c; out.fillRect(OX + Math.round(x), OY + Math.round(y), w, h); };
  const bits = []; // dust, smoke, tears: [x, y, vx, vy, life, color]
  const puff = (n, x, y, c, up = 1) => { if (!calm.matches) for (let i = 0; i < n; i++) bits.push([x + (Math.random() - .5) * 10, y, (Math.random() - .5) * 26, -Math.random() * 12 * up, .45 + Math.random() * .3, c]); };

  function paint(s) {
    const { t, arms = 'down', eyes = 'open', mouth = 'smile', legs = 'stand', prop, crown = 0, long = 0, mode, stars, light, flip, open = 0, cape = 0, wind = 0, balloons = 0, boots = 0 } = s, fast = Math.floor(t * 14) % 2, mid = Math.floor(t * 7) % 2;
    g.clearRect(0, 0, W, H);
    // behind him
    if (mode === 'jetpack') { r(-1, 9, 5, 10, '#c9ced8'); r(12, 9, 5, 10, '#aab1bf'); r(-1, 11, 5, 2, '#e0405a'); r(12, 11, 5, 2, '#e0405a'); r(0, 19, 3, 2, '#5b6272'); r(13, 19, 3, 2, '#5b6272'); }
    if (mode === 'wings') { if (fast) { r(-9, 3, 5, 3, '#fff'); r(-7, 5, 6, 4, '#fff'); r(-4, 8, 6, 3, '#dfe6f5'); r(20, 3, 5, 3, '#fff'); r(17, 5, 6, 4, '#fff'); r(14, 8, 6, 3, '#dfe6f5'); } else { r(-8, 14, 5, 4, '#fff'); r(-6, 11, 6, 4, '#fff'); r(-3, 9, 5, 3, '#dfe6f5'); r(19, 14, 5, 4, '#fff'); r(16, 11, 6, 4, '#fff'); r(14, 9, 5, 3, '#dfe6f5'); } }
    if (cape > .05) for (let y = 0, n = Math.round(6 + cape * 20); y < n; y++) { const w = 7 + Math.round(y * .32), o = Math.round(Math.sin(t * 16 - y * .42) * y * .1); r(8 - w / 2 + o, 10 + y, w, 1, y > n - 3 ? '#92222a' : '#d0303a'); }
    if (open > .05) [12, 18, 22, 26, 28, 28, 28].forEach((full, y) => { const w = Math.max(4, Math.round(full * open / 2) * 2); for (let x = -w / 2; x < w / 2; x++) r(8 + x, -31 + y + Math.round((1 - open) * 8), 1, 1, y === 0 ? '#ffcc33' : Math.floor((x / w + .5) * 6) % 2 ? '#fff' : '#e0405a'); });
    if (balloons > .05) for (const [x, y, c, c2] of [[-2, -23, '#58b7f2', '#bfe3ff'], [18, -24, '#ffcc33', '#fff0b0'], [8, -30, '#e0405a', '#ff9db0']]) { const n = Math.max(2, Math.round(9 * balloons)), sway = Math.round(Math.sin(t * 3 + x) * 1), px = 8 + (x - 8) * balloons + sway, py = y + Math.round((1 - balloons) * 18); r(px - n / 2 + 1, py, n - 2, n + 1, c); r(px - n / 2, py + 1, n, n - 1, c); r(px - 1, py + n + 1, 2, 1, c); if (n > 6) r(px - 2, py + 2, 2, 2, c2); }
    // legs
    const a = legs === 'kick' ? (mid ? 2 : -1) : legs === 'walk' ? (Math.floor(t * 9) % 2 ? 1 : -1) : 0, L = Math.round(long), wob = long > 1 ? Math.round(Math.sin(t * 22) * 1.4) : 0;
    r(5, 17 - Math.max(0, a), 3, 5 + Math.max(0, a), PANTS); r(8, 17 - Math.max(0, -a), 3, 5 + Math.max(0, -a), PANTS);
    for (let y = 0; y < L; y++) { const w = Math.round(wob * Math.sin(y / Math.max(1, L) * 3.1)); r(5 + w, 22 + y, 3, 1, y % 4 < 2 ? PANTS : PANTS2); r(8 - w, 22 + y, 3, 1, y % 4 < 2 ? PANTS2 : PANTS); }
    r(7, 17, 1, 5, PANTS2); r(10, 17, 1, 5, PANTS2); r(4 - (a > 0 ? 1 : 0), 22 + L - Math.max(0, a), 4, 2, SHOE); r(8 + (a < 0 ? 1 : 0), 22 + L - Math.max(0, -a), 4, 2, SHOE);
    if (boots) { r(4, 20 - Math.max(0, a), 4, 4, '#dfe4ee'); r(8, 20 - Math.max(0, -a), 4, 4, '#b8c0cf'); r(4, 21, 8, 1, '#e0405a'); }
    // body
    r(4, 10, 8, 7, SUIT); r(10, 10, 2, 7, SUIT2); r(4, 10, 8, 1, '#262632'); r(6, 10, 4, 1, '#fff'); r(7, 11, 2, 1, '#fff'); r(7, 11, 2, 4, '#d0303a'); r(7, 15, 2, 1, '#92222a'); r(4, 16, 8, 1, '#191c2c');
    // arms: each hand's place is kept for the props
    const down = x => { r(x, 11, 2, 5, x < 8 ? SUIT : SUIT2); r(x, 16, 2, 1, SKIN); }, up = (x, k = 0) => { r(x, 4 - k, 2, 7 + k, x < 8 ? SUIT : SUIT2); r(x, 3 - k, 2, 1, SKIN); }, side = (x, y = 11) => { r(x < 8 ? -2 : 12, y, 6, 2, x < 8 ? SUIT : SUIT2); r(x < 8 ? -3 : 18, y, 1, 2, SKIN); };
    if (arms === 'up') { up(2); up(12); } else if (arms === 'flail') { if (mid) { up(2, 1); side(12, 9); } else { side(2, 9); up(12, 1); } } else if (arms === 'side') { side(2, 10 + fast); side(12, 10 + (1 - fast)); }
    else if (arms === 'reach') { down(2); up(12, 8); } else if (arms === 'fly') { up(2, 2); up(12, 2); } else if (arms === 'jet') { r(1, 11, 3, 2, SUIT); r(-1, 12, 3, 2, SUIT); r(12, 11, 3, 2, SUIT2); r(14, 12, 3, 2, SUIT2); } else if (arms === 'hug') { r(3, 12, 10, 2, SUIT2); r(4, 12, 2, 2, SKIN); r(10, 12, 2, 2, SKIN); }
    else if (arms === 'wave') { down(2); up(12, mid); } else if (arms === 'hold') { down(2); up(12); } else { down(2); down(12); }
    if (boots) { r(-2, 14, 3, 3, '#dfe4ee'); r(15, 14, 3, 3, '#b8c0cf'); }
    // head
    r(7, 9, 2, 1, SKIN2); r(4, 1, 8, 9, SKIN); r(3, 2, 10, 7, SKIN); r(11, 2, 2, 7, SKIN2); r(4, 9, 8, 1, SKIN2);
    const E = '#2a1f2a';
    if (eyes === 'shut') { r(5, 6, 2, 1, E); r(9, 6, 2, 1, E); } else if (eyes === 'laugh') { r(5, 5, 1, 1, E); r(4, 6, 1, 1, E); r(6, 6, 1, 1, E); r(10, 5, 1, 1, E); r(9, 6, 1, 1, E); r(11, 6, 1, 1, E); }
    else if (eyes === 'x') { for (const x of [4, 9]) { r(x, 4, 1, 1, E); r(x + 2, 4, 1, 1, E); r(x + 1, 5, 1, 1, E); r(x, 6, 1, 1, E); r(x + 2, 6, 1, 1, E); } }
    else if (eyes === 'wide') { r(4, 4, 3, 3, '#fff'); r(9, 4, 3, 3, '#fff'); r(5, 5, 1, 1, E); r(10, 5, 1, 1, E); } else { r(5, 5, 2, 2, E); r(9, 5, 2, 2, E); r(6, 5, 1, 1, '#fff'); r(10, 5, 1, 1, '#fff'); }
    r(4, 7, 1, 1, '#f08a8a'); r(11, 7, 1, 1, '#f08a8a');
    if (mouth === 'yell') { r(6, 7, 4, 2, '#7a3030'); r(7, 8, 2, 1, '#e0707a'); } else if (mouth === 'oh') r(7, 8, 2, 1, '#7a3030'); else { r(6, 8, 1, 1, '#8a4a40'); r(7, 8, 2, 1, '#c0605a'); r(9, 8, 1, 1, '#8a4a40'); }
    r(3, 1, 10, 3, HAIR); r(4, 0, 8, 1, HAIR); r(3, 4, 1, 2, HAIR); r(12, 4, 1, 2, HAIR); r(4, -1, 1, 1, HAIR); r(7, -2, 2, 2, HAIR); r(11, -1, 1, 1, HAIR);
    const c = Math.round(crown); r(4, -3 + c, 8, 3, '#ffcc33'); r(4, -5 + c, 2, 2, '#ffcc33'); r(7, -5 + c, 2, 2, '#ffcc33'); r(10, -5 + c, 2, 2, '#ffcc33'); r(7, -2 + c, 2, 1, '#e0405a'); r(4, -3 + c, 8, 1, '#ffe68a');
    // things he holds
    if (prop === 'nails') { r(1, 1, 2, 2, '#ff2f8a'); r(3, 0, 1, 3, '#ff2f8a'); r(12, 0, 1, 3, '#ff2f8a'); r(13, 1, 2, 2, '#ff2f8a'); }
    if (prop === 'ball') { r(14, -5, 5, 7, '#fff'); r(13, -4, 7, 5, '#fff'); r(14, -4, 2, 5, '#2f5fd0'); r(16, -2, 4, 2, '#ffd445'); r(13, -2, 1, 1, '#2f5fd0'); }
    if (prop === 'clipplay') { r(13, -5, 8, 7, '#2d3291'); r(14, -4, 6, 5, '#f5b62e'); r(16, -4, 1, 5, '#191c3a'); r(17, -3, 1, 3, '#191c3a'); r(18, -2, 1, 1, '#191c3a'); }
    if (prop === 'pen') { r(14, -4, 2, 7, '#2f5fd0'); r(14, 3, 2, 1, '#ffcc33'); r(14, 4, 1, 2, '#e6e6f0'); }
    if (prop === 'mug') { r(12, 0, 5, 5, '#f4f1e6'); r(17, 1, 1, 3, '#f4f1e6'); r(12, 0, 5, 1, '#6b3e1f'); }
    if (prop === 'lamp') { r(13, -2, 3, 1, '#7a5a40'); r(12, -1, 5, 5, mid ? '#ffd75a' : '#ffb84a'); r(12, 4, 5, 1, '#7a5a40'); }
    if (prop === 'bottle') { r(13, -4, 2, 2, '#2f7fd0'); r(12, -2, 4, 7, '#bfe3ff'); r(12, 0, 4, 2, '#5bb0ff'); }
    if (prop === 'trash') { r(11, -1, 7, 1, '#8b93a1'); r(12, 0, 5, 5, '#d0402f'); r(13, 1, 1, 3, '#a02c1f'); r(15, 1, 1, 3, '#a02c1f'); }
    if (prop === 'scissors') { r(12, -3, 1, 4, '#dfe4ee'); r(15, -3, 1, 4, '#dfe4ee'); r(13, 0, 2, 2, '#dfe4ee'); r(12, 2, 2, 2, '#ffcc33'); r(14, 2, 2, 2, '#ffcc33'); }
    if (prop === 'xo') { r(11, -4, 9, 8, '#fff'); r(12, -3, 1, 1, '#d0303a'); r(14, -3, 1, 1, '#d0303a'); r(13, -2, 1, 1, '#d0303a'); r(12, -1, 1, 1, '#d0303a'); r(14, -1, 1, 1, '#d0303a'); r(16, 0, 3, 3, '#2f5fd0'); r(17, 1, 1, 1, '#fff'); }
    if (prop === 'clip') { r(11, -3, 7, 8, '#8a5a36'); r(12, -2, 5, 6, '#f4f1e6'); r(13, -4, 3, 1, '#c9c9c9'); r(13, 0, 3, 1, '#99a'); r(13, 2, 3, 1, '#99a'); }
    if (prop === 'shades') { r(4, 4, 4, 3, '#0d0c12'); r(8, 4, 5, 3, '#0d0c12'); r(5, 4, 1, 1, '#8c9dff'); r(10, 4, 1, 1, '#8c9dff'); }
    if (prop === 'wrench') { r(13, -1, 2, 5, '#b8c0cf'); r(12, -4, 1, 3, '#b8c0cf'); r(15, -4, 1, 3, '#b8c0cf'); r(12, -2, 4, 1, '#b8c0cf'); }
    if (prop === 'phone') { r(12, -4, 5, 8, '#0d0c12'); r(13, -3, 3, 5, '#c4a1ff'); r(13, -1, 1, 2, '#6d28d9'); }
    if (prop === 'check') { r(11, -4, 8, 8, '#12d27d'); r(13, 0, 1, 1, '#fff'); r(14, 1, 1, 1, '#fff'); r(15, 0, 1, 1, '#fff'); r(16, -1, 1, 1, '#fff'); r(17, -2, 1, 1, '#fff'); }
    if (prop === 'sign') { r(13, -1, 1, 5, '#8a5a36'); r(3, -23, 21, 16, '#fff'); r(13, -7, 1, 6, '#8a5a36'); ['101 111 110 111', '101 010 101 100', '111 010 110 110', '101 010 101 100', '101 111 101 111', '', '   10001 111', '   11011 100', '   10101 110', '   10001 100', '   10001 111'].forEach((row, y) => [...row].forEach((b, x) => b === '1' && r(6 + x, -21 + y, 1, 1, '#c0202c'))); }
    if (mode === 'tickle') { const w = fast ? 1 : -1; for (const [x, d, c1, c2] of [[3 + w, -1, '#ff8fc0', '#ffc4de'], [12 - w, 1, '#58b7f2', '#bfe3ff']]) for (let i = 0; i < 11; i++) { const px = x + d * i, py = 13 - i * .7 + (i > 7 ? w : 0); if (i > 1) { r(px, py - (i < 9 ? 2 : 1), 1, i < 9 ? 5 : 3, i % 3 ? c1 : c2); } r(px, py, 1, 1, i > 1 ? '#fff' : '#ffd047'); } }
    // outline, then the parts that glow
    out.setTransform(1, 0, 0, 1, 0, 0); out.clearRect(0, 0, W, H); out.save(); if (flip) { out.translate(2 * OX + 16, 0); out.scale(-1, 1); }
    out.globalCompositeOperation = 'source-over'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) out.drawImage(paper, dx, dy);
    out.globalCompositeOperation = 'source-in'; out.fillStyle = light ? '#d9d6ea' : '#15121d'; out.fillRect(0, 0, W, H); out.globalCompositeOperation = 'source-over'; out.drawImage(paper, 0, 0); out.restore();
    if (mode === 'jetpack' && s.fuel > 0 && (s.fuel === 1 || fast)) for (const x of [0, 13]) { const h = 5 + Math.round(Math.random() * 6); f(x, 21, 3, h, '#ff8a1f'); f(x, 21, 3, h - 3, '#ffd047'); f(x + 1, 21, 1, h - 4, '#fff'); }
    if (open > .3) { const e = Math.round(13 * open), y0 = -24 + Math.round((1 - open) * 8); for (const [a, b] of [[8 - e, 2], [8 - e * .4, 3], [7 + e * .4, 12], [7 + e, 13]]) for (let y = y0; y < 2; y++) f(a + (b - a) * (y - y0) / (2 - y0), y, 1, 1, light ? '#d9d6ea' : '#15121d'); }
    if (balloons > .5) for (const [x, y, b] of [[-2, -13, 3], [18, -14, 13], [8, -20, 12]]) for (let q = y; q < 2; q++) f(x + (b - x) * (q - y) / (2 - y), q, 1, 1, light ? '#d9d6ea' : '#15121d');
    // the wind shows which way he is going: it always blows past him from the front
    if (wind > .1) for (let i = 0; i < 6; i++) { const q = ((t * 110 + i * 23) % 60) / 60, y = open > .3 ? 38 - q * 40 : -12 + q * 52; out.globalAlpha = wind * Math.sin(q * 3.14) * .8; f([-13, 25, -7, 20, -17, 29][i], y, 1, 6, light ? '#d9d6ea' : '#6b6783'); } out.globalAlpha = 1;
    // thrusters: two in the boots, two in the gloves. The harder he climbs, the longer they burn
    if (boots) for (const [x, y, w, k] of [[4, 24, 3, 1], [9, 24, 3, 1], [-2, 17, 3, .55], [15, 17, 3, .55]]) { const h = Math.max(2, Math.round((3 + boots * 11 + Math.random() * 4) * k)); f(x, y, w, h, '#2f8fff'); f(x, y, w, Math.ceil(h * .65), '#7fe3ff'); f(x + 1, y, 1, Math.ceil(h * .5), '#fff'); }
    if (stars) for (let i = 0; i < 3; i++) { const q = t * 5 + i * 2.09, x = 8 + Math.cos(q) * 10, y = -7 + Math.sin(q) * 3; f(x - 1, y, 3, 1, '#ffd047'); f(x, y - 1, 1, 3, '#ffd047'); }
    if (mode === 'panic') { f(-1 - mid, 2 + fast, 1, 2, '#58b7f2'); f(16 + mid, 1 + fast, 1, 2, '#58b7f2'); }
    if (s.sleep) { f(15, -4 - mid * 2, 3, 1, '#8c9dff'); f(16, -3 - mid * 2, 1, 1, '#8c9dff'); f(15, -2 - mid * 2, 3, 1, '#8c9dff'); }
    for (const [x, y, , , life, col] of bits) { out.globalAlpha = Math.min(1, life * 3); f(x, y, 2, 2, col); } out.globalAlpha = 1;
  }

  // ---------- putting him next to a heading ----------
  const spots = [];
  function addSpot(head, info) {
    const box = document.createElement('div'), spot = document.createElement('span'), cs = getComputedStyle(head); box.className = info.only ? 'with-me opt' : 'with-me'; spot.className = 'spot';
    box.style.margin = `${cs.marginTop} 0 ${cs.marginBottom}`; head.before(box); box.append(head, spot); spots.push({ box, spot, ...info, sheet: head.closest('dialog.sheet') });
  }
  if (page === 'home') {
    for (const p of HOME) { const h = $(p.at); if (h) addSpot(h, p); }
    for (const [id, [prop, line]] of Object.entries(PROJECT)) { const h = $(`#${id} header h2`); if (h) addSpot(h, { id: 'p-' + id, prop, tip: line, more: [] }); }
  } else { const h = $('h1'), [prop, line] = PROJECT[page]; if (h) addSpot(h, { id: 'p-' + page, prop, tip: line, more: [] }); }
  if (!spots.length) return;

  const say = Object.assign(document.createElement('div'), { id: 'buddy-say', hidden: true }); say.setAttribute('role', 'status');
  let here = null, mode = 'idle', t = 0, last = 0, raf = 0, x = 0, y = 0, vx = 0, vy = 0, turn = 0, turnV = 0, crown = 0, crownV = 0, long = 0, longV = 0, squash = 0, hop = 1, stars = 0, wait = 0, still = 0, act = 'panic', fuel = 1, taps = {}, hold = null, bag = [], hush = 0, light = false, flip = false, way = null, slow = 0, open = 0, cape = 0, wind = 0, chute = false, ground = null, balloons = 0, via = 'boots', ways = [], up = 0, burn = 0, hops = null, hook = null, said = {}, quietTill = 0;
  const unit = () => (here ? parseFloat(getComputedStyle(here.spot).getPropertyValue('--u')) : 3) || 3;
  const home = () => here.spot.getBoundingClientRect();
  const loose = on => { buddy.classList.toggle('loose', on); say.classList.toggle('loose', on); if (!on) { buddy.style.cssText = ''; } };
  const dark = () => { const m = getComputedStyle(here.spot).color.match(/[\d.]+/g); return m ? (+m[0] * .3 + +m[1] * .59 + +m[2] * .11) > 128 : false; };

  // ---------- talking ----------
  function talk(text, next, ms = 9000) {
    clearTimeout(hush); say.textContent = text; say.hidden = false;
    if (next) say.append(Object.assign(document.createElement('button'), { type: 'button', textContent: `Next: ${next.name}`, onclick: () => visit(next) }));
    if (say.classList.contains('loose') || !(mode === 'idle' || mode === 'hop')) { if (!say.isConnected) here.box.append(say); }
    else { inFlow() ? here.box.after(say) : here.box.append(say); placeSay(); }
    hush = setTimeout(quiet, ms);
  }
  // No room above some headings (a photo, or the Back button). There the text makes room below the heading instead
  const beside = () => here.box.getBoundingClientRect().right - home().right - 14;
  const inFlow = () => (here.flow && matchMedia(here.flow).matches) || ((here.sheet || page !== 'home') && beside() < 220);
  const quiet = () => { say.hidden = true; clearTimeout(hush); };
  function placeSay() {
    if (say.hidden) return;
    if (say.classList.contains('loose')) { const b = buddy.getBoundingClientRect(), w = say.offsetWidth, h = say.offsetHeight;
      // While he swings, the rope is above him, so the text goes below, or beside him when the menu is in the way
      if (mode === 'rise' && via === 'swing') { const m = $('.menu')?.getBoundingClientRect(), end = (m && m.top > innerHeight / 2 ? m.top : innerHeight) - h - 8, low = b.bottom + unit() * 6, side = low > end, left = !side ? b.left + b.width / 2 - w / 2 : b.left > innerWidth / 2 ? b.left - w - 12 : b.right + 12; say.style.cssText = `left:${Math.max(8, Math.min(innerWidth - w - 8, left))}px;top:${Math.min(low, end)}px`; return; }
      const above = b.top - h - unit() * (9 + (open > .05 || (mode === 'rise' && via === 'balloons') ? 20 : 0)); say.style.cssText = `left:${Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2))}px;top:${above > 8 ? above : Math.min(innerHeight - h - 8, b.bottom + unit() * 6)}px`; return; }
    if (inFlow()) { say.style.cssText = 'position:static;margin:14px 0 18px'; return; }
    // Beside him if there is room, or else above the heading. Never on top of text
    const B = here.box.getBoundingClientRect(), s = home(), free = B.right - s.right - 14, w = Math.min(300, say.scrollWidth + 4);
    if (free >= Math.min(w, 220)) { say.style.cssText = `left:${s.right - B.left + 14}px;bottom:0;max-width:${Math.min(300, free)}px`; return; }
    say.style.cssText = `bottom:calc(100% + ${here.prop === 'sign' ? 16 * unit() + 6 : 10}px);left:0`; say.style.left = Math.max(0, Math.min(B.width - say.offsetWidth, s.left - B.left + s.width / 2 - say.offsetWidth / 2)) + 'px';
    const top = say.getBoundingClientRect().top, menu = $('.menu')?.getBoundingClientRect(), roof = menu && menu.top < innerHeight / 2 ? menu.bottom + 10 : 10;
    if (top < roof) scrollBy({ top: top - roof, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  const order = HOME.filter(p => p.name);
  const visit = p => { quiet(); const s = spots.find(q => q.id === p.id); taps[p.id] = 0; scrollTo({ top: s.box.getBoundingClientRect().top + scrollY - Math.min(230, innerHeight * .3), behavior: calm.matches ? 'auto' : 'smooth' }); setTimeout(() => { if (here === s && mode === 'idle') poke(); }, calm.matches ? 100 : 1300); };
  function poke() {
    const n = taps[here.id] = (taps[here.id] || 0) + 1, at = order.findIndex(p => p.id === here.id), next = here.sheet || page !== 'home' ? null : order[at + 1] || null, lines = [here.tip, ...here.more];
    talk(pickFrom(lines, n - 1), next); still = 0; if (!calm.matches) { hop = .45; mode = 'hop'; } wake();
  }

  // ---------- picking him up ----------
  buddy.addEventListener('pointerdown', e => {
    if (e.button) return; e.preventDefault();
    hold = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, far: false, turns: 0, dir: 0, since: 0 }; if (mode !== 'idle' && mode !== 'hop') lift();
    addEventListener('pointermove', move); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  });
  function lift() {
    if (!bag.length) bag = Object.keys(DRAG).sort(() => Math.random() - .5);
    const b = buddy.getBoundingClientRect(), u = unit(); act = bag.pop(); fuel = 1; mode = 'drag'; hold.far = true; way = null; chute = false; ground = null; quietTill = t + .9; vx = vy = 0; stars = 0; bits.length = 0; buddy.classList.add('held'); hop = 1;
    if (!buddy.classList.contains('loose')) { x = b.left; y = b.top; loose(true); Object.assign(buddy.style, { left: 0, top: 0, width: b.width + 'px', height: b.height + 'px' }); const z = (buddy.style.transform = 'none', buddy.getBoundingClientRect()); hold.ox = z.left; hold.oy = z.top; base = [z.left, z.top]; buddy.style.transform = `translate(${x - base[0]}px,${y - base[1]}px)`; }
    talk(pickFrom(DRAG[act][0], Math.floor(Math.random() * 9)), null, 60000); wake();
  }
  let base = [0, 0];
  function move(e) {
    if (!hold || e.pointerId !== hold.id) return; hold.x = e.clientX; hold.y = e.clientY;
    if (!hold.far && Math.hypot(e.clientX - hold.x0, e.clientY - hold.y0) > 6) lift();
  }
  function drop(e) {
    if (!hold || e.pointerId !== hold.id) return; const was = hold; hold = null;
    removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); buddy.classList.remove('held');
    if (!was.far) { if (e.type === 'pointerup') poke(); return; }
    // Let go above his spot and he lands on it. Let go below it and he falls to the bottom first, then finds a way up
    { const s = home(); ground = s.bottom <= innerHeight - 6 && s.bottom >= 60 && y <= s.top + 6 ? null : Math.max(lowest(), y); }
    mode = 'fly'; chute = way === 'down' && open > .4; way = null; wait = act === 'jetpack' && !chute ? 1 : 0; vx = Math.max(-900, Math.min(900, vx)); vy = Math.max(-900, Math.min(700, vy)); still = 0; stars = was.turns >= 4 ? 2.4 : 0;
    if (chute) { vx *= .4; vy = Math.min(vy, 200); } else if (act === 'jetpack') { fuel = .5; talk('Uh oh.', null, 4000); } wake();
  }
  buddy.addEventListener('click', e => { if (e.detail === 0) poke(); }); // Enter and Space
  buddy.addEventListener('keydown', e => { if (e.key === 'Escape' && !say.hidden) { e.stopPropagation(); e.preventDefault(); quiet(); } });

  // ---------- every frame ----------
  // The bottom of the screen, or the top of the menu where the menu is down there
  const lowest = () => { const m = $('.menu')?.getBoundingClientRect(), h = home().height; return (m && m.top > innerHeight / 2 ? m.top - 3 : innerHeight - 24) - h; };
  const floorY = () => { if (ground !== null) return ground; const s = home(); return s.bottom > innerHeight - 6 || s.bottom < 60 ? lowest() : s.top; };
  // The swing: he throws a rope, swings up to one side, throws the next one, and the last swing ends on his spot.
  // Every stop is kept as a distance from his spot, so scrolling in between doesn't make him miss it
  const rope = Object.assign(document.createElement('i'), { id: 'buddy-rope', hidden: true });
  function swing(d, s) {
    const u = unit(), wide = buddy.offsetWidth;
    if (!hops) {
      const X = x - s.left, Y = y - s.top, n = Y < 130 ? 1 : Y < 400 ? 2 : 3, reach = Math.min(150, innerWidth * .24), first = x + wide / 2 < innerWidth / 2 ? 1 : -1;
      hops = { at: [[X, Y]], i: 0, p: 0, done: false };
      for (let i = 1; i < n; i++) hops.at.push([Math.max(8, Math.min(innerWidth - wide - 8, s.left + X * (1 - i / n) + reach * (i % 2 ? first : -first))) - s.left, Y * (1 - i / n)]);
      hops.at.push([0, 0]);
    }
    const a = hops.at[hops.i], b = hops.at[hops.i + 1], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    hops.p = Math.min(1, hops.p + d / Math.max(.75, Math.min(1.15, long / 260))); const p = hops.p, go = Math.max(0, (p - .14) / .86), e = go * go * (3 - 2 * go);
    x = s.left + a[0] + (b[0] - a[0]) * e; y = s.top + a[1] + (b[1] - a[1]) * e + Math.sin(go * Math.PI) * Math.min(46, long * .2);
    // the hook sits above the middle of the swing, and he hangs in line with the rope
    const hx = s.left + (a[0] + b[0]) / 2 + wide / 2, hy = s.top + Math.min(a[1], b[1]) - 46 * u, px = x + wide / 2, py = y + 1.5 * u, want = Math.max(-62, Math.min(62, Math.atan2(hx - px, py - hy) * 57.3));
    turn += (want * Math.min(1, p / .2) * (hops.i === hops.at.length - 2 ? Math.min(1, (1 - p) / .2) : 1) - turn) * Math.min(1, d * 12);
    hook = [hx, hy, Math.min(1, p / .14)]; vx = vy = 0;
    if (p >= 1) { if (hops.i < hops.at.length - 2) { hops.i++; hops.p = 0; } else hops.done = true; }
  }
  function drawRope() {
    const on = mode === 'rise' && via === 'swing' && hook && hops; rope.hidden = !on; if (!on) return; if (rope.parentNode !== here.spot) here.spot.append(rope);
    const u = unit(), q = turn / 57.3, hx = x + buddy.offsetWidth / 2 + Math.cos(q) * 5 * u, hy = y + 1.5 * u + Math.sin(q) * 5 * u, dx = hook[0] - hx, dy = hook[1] - hy;
    rope.style.width = Math.hypot(dx, dy) * hook[2] + 'px'; rope.style.transform = `translate(${hx - base[0]}px,${hy - base[1]}px) rotate(${Math.atan2(dy, dx)}rad)`;
  }
  function step(d) {
    t += d; const u = unit(); for (let i = bits.length; i--;) { const b = bits[i]; b[0] += b[2] * d; b[1] += b[3] * d; if ((b[4] -= d) <= 0) bits.splice(i, 1); }
    squash += (0 - squash) * Math.min(1, d * 9); stars = Math.max(0, stars - (mode === 'drag' ? 0 : d));
    // the crown has its own gravity, so it always arrives late
    if (mode === 'fly' || crown < 0) { const fallV = mode === 'fly' ? vy / u : 0; crownV += (mode === 'fly' ? 150 : 320) * d; crown += (crownV - fallV) * d; if (crown < -16) { crown = -16; crownV = fallV; } if (crown >= 0) { crown = 0; crownV = mode === 'fly' ? fallV : Math.abs(crownV) > 60 ? -crownV * .35 : 0; if (crownV < 0) crown = -.5; } }
    const ease = (now, to, k) => Math.abs(to - now) < .01 ? to : now + (to - now) * Math.min(1, d * k), flying = mode === 'drag' && way && way !== 'down';
    open = ease(open, (mode === 'drag' && way === 'down') || chute ? 1 : 0, 11); balloons = ease(balloons, mode === 'rise' && via === 'balloons' ? 1 : 0, 9); cape = ease(cape, flying && act !== 'jetpack' && act !== 'wings' && act !== 'stretch' ? 1 : 0, 9); wind = calm.matches ? 0 : ease(wind, mode === 'drag' && way ? Math.min(1, Math.hypot(vx, vy) / 500) : chute ? .5 : 0, 8);
    const wantLong = way !== 'down' && mode === 'drag' && act === 'stretch' ? Math.min(20, 4 + Math.hypot(vx, vy) / 60) : 0; longV += ((wantLong - long) * 190 - longV * 11) * d; long = Math.max(0, long + longV * d);
    if (mode === 'drag') {
      const b = buddy.getBoundingClientRect(), nx = hold.x - b.width / 2, ny = Math.min(innerHeight - b.height * .6, hold.y - u * 5), ox = x, oy = y, ease = Math.min(1, d * 22); x += (nx - x) * ease; y += (ny - y) * ease;
      vx += ((x - ox) / d - vx) * .35; vy += ((y - oy) / d - vy) * .35; let lean = act === 'jetpack' || act === 'wings' ? vx * .035 : -vx * .05;
      // Which way he is being pulled: 0 is up, 90 is right. He keeps the pose for a moment after you slow down
      const speed = Math.hypot(vx, vy), aim = Math.atan2(vx, -vy) * 57.3;
      if (speed > 190) { slow = 0; const to = Math.abs(aim) > 125 ? 'down' : Math.abs(aim) < 40 ? 'up' : aim < 0 ? 'left' : 'right'; if (to !== way) { way = to; if (t > quietTill && hold.turns < 4) { quietTill = t + 1.6; talk(pickFrom(WAY[to], said[to] = (said[to] ?? -1) + 1), null, 60000); } } }
      else if (way && (slow += d) > (way === 'down' ? .6 : .28)) way = null;
      if (way === 'down') lean = -vx * .06; else if (way) lean = speed > 60 ? Math.max(-95, Math.min(95, aim)) : turn;
      turnV += (((way && way !== 'down' ? lean : Math.max(-60, Math.min(60, lean))) - turn) * 110 - turnV * 13) * d; turn += turnV * d;
      const dir = Math.abs(vx) > 350 ? Math.sign(vx) : 0; hold.since += d; if (dir && dir !== hold.dir) { hold.turns = hold.since < .6 ? hold.turns + 1 : 0; hold.dir = dir; hold.since = 0; if (hold.turns === 5) { stars = 3; talk('Okay okay okay. I\'m dizzy.', null, 60000); } }
      if (act === 'jetpack' && Math.random() < d * 22) puff(1, 8, 30, '#b9bdc9', -1.4); if (act === 'tickle' && !way && Math.random() < d * 14) bits.push([Math.random() < .5 ? 2 : 12, 5, (Math.random() - .5) * 50, -14, .5, '#58b7f2']);
    } else if (mode === 'fly') {
      const down = floorY(), wide = buddy.offsetWidth;
      if (wait > 0) { wait -= d; vx *= 1 - 3 * d; vy = Math.sin(t * 9) * 40; if (Math.random() < d * 16) puff(1, 8, 26, '#6b6f7d', -1); if (wait <= 0) { fuel = 0; vy = 0; } }
      else if (chute) { vy += (150 - vy) * Math.min(1, d * 5); vx += (Math.sin(t * 2.6) * 70 - vx) * d * 3; }
      else if (act === 'wings') { vy += (Math.min(130, vy + 500 * d) - vy); if (vy > 130) vy = 130; vx += (Math.sin(t * 5) * 130 - vx) * d * 4; } else vy += 1900 * d;
      x += vx * d; y += vy * d; turnV += (((chute ? -vx * .16 : act === 'wings' ? vx * .08 : vx * .03) - turn) * 60 - turnV * 7) * d; turn += turnV * d;
      if (x < 4 || x > innerWidth - wide - 4) { x = Math.max(4, Math.min(innerWidth - wide - 4, x)); vx *= -.6; }
      if (y < 4 && vy < 0) { y = 4; vy *= -.3; }
      if (y >= down && vy >= 0) { y = down; const hard = vy; squash = Math.min(.45, hard / 2200); puff(Math.min(10, 3 + hard / 110 | 0), 8, 23, '#b9bdc9'); if (hard > 520 && act !== 'wings') { vy = -hard * .32; vx *= .6; crownV = -40; } else { if (hard > 300 || stars) stars = Math.max(stars, 1.5); vx = vy = 0; turn = turnV = 0; mode = 'dizzy'; wait = stars ? 1.5 : .7; talk(pickFrom(chute ? SOFT : DRAG[act][1], Math.floor(Math.random() * 9)), null, 4200); chute = false; } }
    } else if (mode === 'dizzy') { y = floorY(); wait -= d; if (wait <= 0) { stars = 0; vx = vy = 0; if (y - home().top > 24) { mode = 'rise'; if (!ways.length) ways = ['balloons', 'swing', 'boots']; via = ways.pop(); up = 0; burn = .15; hops = null; talk(pickFrom(RISE[via], said[via] = (said[via] ?? -1) + 1), null, 60000); } else { mode = 'walk'; ground = null; } } }
    else if (mode === 'rise') {
      const s = home(), dx = s.left - x, dy = s.top - y, top = Math.max(170, Math.min(420, Math.abs(dy) * 1.1));
      up += d;
      if (via === 'swing') swing(d, s);
      else if (via === 'boots') { // he shakes while they warm up, then goes
        const go = up > .55, fast = Math.max(320, Math.min(760, Math.abs(dy) * 1.9));
        if (go) { vy += (Math.max(-fast, dy * 5) - vy) * Math.min(1, d * 5); vx += (Math.max(-420, Math.min(420, dx * 3.2)) - vx) * Math.min(1, d * 5); } else { vx = Math.sin(t * 70) * 40; vy = -14; }
        burn += ((go ? Math.min(1, .3 + Math.hypot(vx, vy) / 500) : .3) - burn) * Math.min(1, d * 10); if (Math.random() < d * (go ? 30 : 18)) puff(1, 8, 32, '#c4cad8', -1.6);
      } else if (balloons > .8) { vy += (Math.max(-top, dy * 4) - vy) * Math.min(1, d * 4); vx += (Math.max(-260, Math.min(260, dx * 2.2)) - vx) * Math.min(1, d * 4); }
      if (via !== 'swing') { x += vx * d; y += vy * d; turnV += ((via === 'boots' ? (up > .55 ? Math.max(-40, Math.min(40, vx * .12)) : 0) - turn : vx * .07 + Math.sin(t * 3) * 5 - turn) * 60 - turnV * 8) * d; turn += turnV * d; }
      if (s.bottom < -40 || s.top > innerHeight + 40 || (via === 'swing' ? hops.done : up > .6 && Math.abs(dx) < 3 && Math.abs(dy) < 3)) { ground = null; turn = turnV = vx = vy = 0; loose(false); mode = 'idle'; still = 0; squash = .16; quiet(); if (via === 'balloons') puff(8, 8, -18, '#e0405a'); else puff(6, 8, 23, '#b9bdc9'); follow(); }
    }
    else if (mode === 'walk') {
      const s = home(), far = s.left - x, pace = Math.max(150, Math.abs(far) * 1.6) * d; y += (floorY() - y) * Math.min(1, d * 12); flip = far < 0;
      if (s.bottom < -40 || s.top > innerHeight + 40 || Math.abs(far) <= pace) { flip = false; loose(false); mode = 'idle'; still = 0; quiet(); follow(true); } else x += Math.sign(far) * pace;
    } else if (mode === 'hop') { hop += d / .5; if (hop >= 1) { hop = 1; mode = 'idle'; squash = .16; if (here.fresh) { here.fresh = false; puff(5, 8, 23, '#b9bdc9'); } } }
    else still += d;
  }
  function show() {
    const s = { t, crown, long, light, flip, mode: null, stars: stars > 0, fuel, open, cape, wind, balloons, boots: mode === 'rise' && via === 'boots' ? burn : 0 };
    if (mode === 'drag' || mode === 'fly') { s.mode = act; s.legs = 'kick'; s.mouth = 'yell'; s.eyes = stars ? 'x' : act === 'tickle' ? 'laugh' : act === 'jetpack' && fuel === 1 ? 'open' : 'wide'; s.arms = { panic: 'flail', jetpack: 'fly', wings: 'side', tickle: 'hug', stretch: 'up' }[act]; if (act === 'jetpack' && fuel === 1) s.mouth = 'smile'; if (mode === 'fly' && act === 'tickle') s.mode = null;
      if (way === 'down' || chute) { s.mode = null; s.arms = 'up'; s.eyes = stars ? 'x' : 'wide'; s.mouth = chute ? 'smile' : 'oh'; s.legs = chute ? 'stand' : 'kick'; } else if (way && !stars) { if (act !== 'jetpack' && act !== 'wings') s.mode = null; s.arms = 'reach'; s.eyes = 'open'; s.mouth = way === 'left' ? 'yell' : 'smile'; } }
    else if (mode === 'dizzy') { s.eyes = stars ? 'x' : 'open'; s.mouth = 'oh'; } else if (mode === 'walk') { s.legs = 'walk'; } else if (mode === 'rise') { s.arms = via === 'balloons' ? 'up' : via === 'swing' ? 'reach' : 'jet'; s.legs = via === 'swing' || balloons > .8 ? 'kick' : 'stand'; if (via === 'swing') s.mouth = 'yell'; }
    else { s.prop = here.prop; s.arms = here.prop === 'shades' ? 'down' : here.prop === 'nails' ? 'up' : here.prop ? 'hold' : mode === 'hop' ? 'up' : !say.hidden && still < 1.6 ? 'wave' : 'down'; s.sleep = still > 25 && !here.prop; s.eyes = s.sleep || (t % 3.4 > 3.25) ? 'shut' : here.prop === 'nails' ? 'laugh' : 'open'; }
    paint(s);
    const wild = act === 'tickle' && mode === 'drag' && !way ? Math.sin(t * 60) * 3 : 0, u = unit(), lift = mode === 'hop' ? (hop < .55 && here.fresh ? (1 - hop / .55) * 33 : -Math.sin(Math.max(0, here.fresh ? (hop - .55) / .45 : (hop - .45) / .55) * Math.PI) * 7) * u : 0;
    if (buddy.classList.contains('loose')) buddy.style.transform = `translate(${x - base[0]}px,${y - base[1]}px)`;
    drawRope();
    cv.style.transform = `translateY(${lift}px) rotate(${turn + wild}deg)` + (squash > .01 ? ` translateY(${squash * 14 * u}px) scale(${1 + squash * .7},${1 - squash})` : '');
    buddy.style.clipPath = mode === 'hop' && here.fresh ? 'inset(-300px -300px 0)' : ''; if (say.classList.contains('loose')) placeSay();
  }
  const busy = () => mode !== 'idle' || crown < 0 || long > .3 || open > 0 || balloons > 0 || cape > 0 || wind > 0 || squash > .01 || bits.length || stars > 0 || (!say.hidden && still < 1.8);
  function frame(now) { raf = 0; const d = Math.min(.034, last ? (now - last) / 1000 : .016); last = now; if (mode === 'drag' && !hold) mode = 'fly'; step(d); show(); if (busy()) raf = requestAnimationFrame(frame); else last = 0; }
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  // When nothing is going on he only blinks, four small drawings a second
  setInterval(() => { if (raf || document.hidden || calm.matches || !here || !seen(here)) return; t += .25; still += .25; show(); }, 250);

  // ---------- following the visitor ----------
  const seen = s => { if (s.only && !matchMedia(s.only).matches) return false; const b = s.spot.getBoundingClientRect(); return b.height > 0 && b.bottom > 70 && b.top < innerHeight - 30 && getComputedStyle(s.spot).visibility !== 'hidden'; };
  function stand(s) { if (here === s && buddy.parentNode === s.spot) return; const had = document.activeElement === buddy; quiet(); here = s; s.spot.append(buddy); if (had) buddy.focus({ preventScroll: true }); light = dark(); still = 0; s.fresh = true; if (calm.matches) { mode = 'idle'; hop = 1; s.fresh = false; show(); } else { mode = 'hop'; hop = 0; wake(); }
    try { if (s.id === 'projects' && !sessionStorage.getItem('met')) { sessionStorage.setItem('met', 1); setTimeout(() => { if (here === s && mode === 'idle' && say.hidden) talk('Hi! I\'m Kirby, but portable. Tap me for a tour, or pick me up. I dare you.', null, 8000); wake(); }, 900); } } catch {} }
  function follow(force) {
    if (mode !== 'idle' && mode !== 'hop') return; const sheet = document.querySelector('dialog.sheet[open]'), mine = spots.filter(s => (s.sheet || null) === (sheet || null));
    if (here && mine.includes(here) && seen(here) && !force) return; const next = mine.filter(seen); if (next.length) stand(next.includes(here) ? here : next[0]); else if (sheet && !mine.length) quiet();
  }
  // Looking for his next spot means measuring, so ten times a second is plenty while the page scrolls
  let due = 0; const soon = () => { if (!due) due = setTimeout(() => { due = 0; requestAnimationFrame(() => follow()); }, 100); };
  addEventListener('scroll', soon, { passive: true, capture: true }); addEventListener('resize', () => { soon(); placeSay(); });
  for (const d of document.querySelectorAll('dialog.sheet')) new MutationObserver(() => { if (mode !== 'idle' && mode !== 'hop') { hold = null; loose(false); mode = 'idle'; crown = turn = open = cape = wind = balloons = 0; ground = null; way = null; chute = false; } soon(); }).observe(d, { attributes: true, attributeFilter: ['open'] });
  const st = $('#story'); if (st) new MutationObserver(() => { soon(); setTimeout(soon, 420); }).observe(st, { attributes: true, attributeFilter: ['data-stage'] });
  new MutationObserver(() => { if (here) { light = dark(); show(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('click', e => { if (!say.hidden && !e.target.closest('#buddy,#buddy-say')) quiet(); });
  spots[0].spot.append(buddy); here = null; follow();
  window.pixelMe = { get mode() { return mode; }, get act() { return act; }, get way() { return way; }, get chute() { return chute; }, get here() { return here?.id; }, next(a) { bag.push(a); }, rise(a) { ways.push(a); } }; // for testing: pixelMe.next('jetpack'), and pixelMe.rise('swing') for the way back up
})();
