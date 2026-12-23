/* Luca Villa Arcade — logica del sito.
   I progetti sono in assets/projects.js, l'avatar in assets/avatar.js. */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const P = window.PROJECTS || [];

  /* ---------- DATI: premi, carriera, skill (dal CV) ---------- */
  const AWARDS = window.AWARDS || [];
  // punteggio "arcade" per ordinare i premi: più alto = premio più prestigioso
  const pts = (a) => {
    const w = a.award;
    if (/Titanium/.test(w)) return 10000;
    if (/Grand Prix/.test(w)) return 9000;
    if (/Gold (Lion|Pencil)/.test(w)) return 6000;
    if (/^Gold|Best of/.test(w)) return 5000;
    if (/Silver (Lion|Pencil)/.test(w)) return 4000;
    if (/Silver/.test(w)) return 3000;
    if (/Second Prize|Bronze (Lion|Pencil)/.test(w)) return 2500;
    if (/Bronze|Wood/.test(w)) return 2000;
    return 1500;
  };
  const awardName = (a) => (/Lion|Pencil|Drum|IDEA/.test(a.award) ? a.award : `${a.festival} ${a.award}`);
  const awardsOf = (id) => AWARDS.filter((a) => a.project === id).sort((x, y) => pts(y) - pts(x));
  const MAP = [
    ['2006–11', 'I.I.S. M.K. Gandhi', 'High school · Graphic design'],
    ['2007', 'Brambilla Cost SRL', 'Internship · CAD drawer'],
    ['2009', 'Art Center SRL', 'Internship · Graphic designer & producer'],
    ['2012–13', 'Plastivar SRL', 'Work · Gravure printer'],
    ['2014–17', 'Polytechnic of Milan', 'BA · Communication design'],
    ['2017', 'British Study Centres', 'Certificate · English'],
    ['2017–18', 'Saatchi & Saatchi', 'Work · Junior Art director'],
    ['2018–21', 'Publicis Italy', 'Work · Art director'],
    ['2021–23', 'Alkemy', 'Work · Senior Art director'],
    ['2024', 'MIAT, Multiverse Institute for Arts and Technology', "Master's · Artificial Intelligence"],
    ['2023–now', 'Sky', 'Work · Senior Art director, creative lead']
  ];
  const STATS = [
    ['AI creative direction', 90],
    ['Photoshop', 95], ['Illustrator', 90], ['InDesign', 85], ['After Effects', 75], ['Premiere', 80], ['Adobe XD', 70],
    ['Creativity', 85], ['Problem solving', 85], ['Passionate', 100], ['Team working', 85], ['Communication', 85], ['Strategy', 70]
  ];
  const LINES = [
    'Hi! I\'m Luca.<br>Pick a project ↓',
    'Heart + brain<br>= advertising.',
    '+1 COIN!<br>Thanks for playing.',
    'Try the Konami<br>code ;)',
    'Currently at Sky<br>as sr. AD.',
    'Got a brief?<br>Go to CONTACT.',
    'New skill unlocked:<br>AI Creative Director!'
  ];

  /* ---------- SUONI 8-bit (WebAudio, nessun file) ---------- */
  let soundOn = store.get('lv-sound', true), ctx = null;
  function tone(f, t = 0, d = 0.08, type = 'square', v = 0.05) {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
      o.type = type; o.frequency.setValueAtTime(f, s);
      g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + d + 0.02);
    } catch (e) {}
  }
  const SFX = {
    hover: () => tone(880, 0, 0.03, 'square', 0.02),
    select: () => { tone(660, 0, 0.06); tone(990, 0.06, 0.08); },
    coin: () => { tone(988, 0, 0.08); tone(1319, 0.08, 0.3); },
    start: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.12)),
    back: () => { tone(440, 0, 0.06); tone(330, 0.06, 0.1); },
    jump: () => { tone(300, 0, 0.05, 'square'); tone(600, 0.04, 0.12, 'triangle', 0.06); },
    tick: () => tone(220, 0, 0.06, 'triangle', 0.08),
    power: () => [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.06, 0.1, 'square', 0.04))
  };

  const toast = (msg) => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400);
  };

  /* ---------- AVATAR ---------- */
  const avHero = Avatar.mount($('#heroAvatar'));
  Avatar.mount($('#bootAvatar'));
  Avatar.mount($('#cardAvatar'));
  const avEnd = Avatar.mount($('#endAvatar'));
  let lineIdx = 0, coins = 0;
  $('#heroAvatar').addEventListener('click', () => {
    const el = $('#heroAvatar');
    el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump');
    SFX.jump(); setTimeout(SFX.coin, 250);
    lineIdx = (lineIdx + 1) % LINES.length;
    $('#bubble').innerHTML = LINES[lineIdx];
    avHero.talk(900);
    coins++; addScore(100);
  });

  /* ---------- BOOT ---------- */
  const boot = $('#boot');
  function startGame(silent) {
    if (boot.classList.contains('out')) return;
    if (!silent) { SFX.coin(); setTimeout(SFX.start, 300); }
    boot.classList.add('out');
    setTimeout(() => boot.remove(), 600);
    try { sessionStorage.setItem('lv-booted', '1'); } catch (e) {}
    setTimeout(() => { avHero.talk(1200); }, 700);
  }
  let booted = false;
  try { booted = sessionStorage.getItem('lv-booted') === '1'; } catch (e) {}
  const PRO = document.body.classList.contains('pro');
  if (booted || location.hash.length > 1) startGame(true);
  // versione pro: intro breve che parte e si chiude da sola
  else if (PRO) { boot.addEventListener('click', () => startGame(true)); setTimeout(() => startGame(true), reduced ? 0 : 1900); }
  $('#startBtn').addEventListener('click', () => startGame());
  $('#skipBtn').addEventListener('click', () => startGame(true));
  addEventListener('keydown', (e) => { if (document.body.contains(boot) && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startGame(); } });

  /* ---------- HUD ---------- */
  const sndBtn = $('#soundBtn'), crtBtn = $('#crtBtn');
  const crtKey = PRO ? 'lv-crt-pro' : 'lv-crt';
  let crtOn = store.get(crtKey, !PRO);
  const paintHud = () => {
    sndBtn.textContent = soundOn ? 'SND ON' : 'SND OFF'; sndBtn.setAttribute('aria-pressed', soundOn);
    crtBtn.setAttribute('aria-pressed', crtOn); document.body.classList.toggle('no-crt', !crtOn);
  };
  sndBtn.addEventListener('click', () => { soundOn = !soundOn; store.set('lv-sound', soundOn); paintHud(); SFX.select(); });
  crtBtn.addEventListener('click', () => { crtOn = !crtOn; store.set(crtKey, crtOn); paintHud(); SFX.select(); });
  paintHud();

  let score = 0, shown = 0;
  function addScore(n) { score += n; }
  (function scoreLoop() {
    if (shown < score) { shown = Math.min(score, shown + Math.ceil((score - shown) / 12)); $('#hiScore').textContent = String(shown).padStart(6, '0'); }
    requestAnimationFrame(scoreLoop);
  })();
  addScore(AWARDS.reduce((s, a) => s + pts(a), 0));

  // sezione attiva nella nav
  const navLinks = $$('.hud-nav a');
  const secObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['projects', 'resume', 'awards', 'contact'].forEach((id) => secObs.observe($('#' + id)));

  /* ---------- HERO ---------- */
  const MAIN = P.filter((p) => !p.archive), ARCH = P.filter((p) => p.archive);
  $('#statAwards').textContent = AWARDS.length;
  $('#statYears').textContent = new Date().getFullYear() - 2017;
  $('#year').textContent = new Date().getFullYear();

  const ROLES = ['CREATIVE ART DIRECTOR', 'AI CREATIVE DIRECTOR', 'SENIOR ART DIRECTOR @ SKY', 'CAMPAIGNS · FILMS · FORMATS', 'JUST HEART AND BRAIN'];
  (function type(r = 0, i = 0, del = false) {
    const el = $('#typed'), word = ROLES[r];
    if (reduced) { el.textContent = ROLES[0]; return; }
    el.textContent = word.slice(0, i);
    if (!del && i === word.length) return setTimeout(() => type(r, i, true), 1800);
    if (del && i === 0) return setTimeout(() => type((r + 1) % ROLES.length, 0, false), 300);
    setTimeout(() => type(r, i + (del ? -1 : 1), del), del ? 30 : 65);
  })();

  // showreel in apertura (solo versione pro): si ferma quando non è visibile
  const reel = $('#heroReel');
  if (reel) {
    if (reduced) reel.removeAttribute('autoplay');
    new IntersectionObserver(([e]) => { if (reduced) return; e.isIntersecting ? reel.play().catch(() => {}) : reel.pause(); }).observe(reel);
    // una inquadratura per ogni progetto video, nell'ordine del portfolio (2 s l'una)
    const CUT = 2;
    const SHOTS = ['sky-ucl-unscripted', 'diesel-enjoy-before-returning', 'ai-productions', 'sky-uefa-cups-2026', 'sky-netflix-stranger-chef',
      'diesel-for-successful-living', 'sky-sky-brand', 'heineken-vaccinated', 'sky-sky-wifi-format', 'mulino-bianco-a-bite-of-happiness'];
    const prog = $('#reelProg'), np = $('#nowPlaying'), tc = $('#vfTc');
    prog.innerHTML = SHOTS.map(() => '<i><b></b></i>').join('');
    const segs = $$('i', prog);
    let lastShot = -1;
    const pad = (n) => String(n).padStart(2, '0');
    (function tick() {
      const t = reel.currentTime || 0, k = Math.min(SHOTS.length - 1, Math.floor(t / CUT));
      tc.textContent = `00:${pad(Math.floor(t / 60))}:${pad(Math.floor(t % 60))}:${pad(Math.floor((t % 1) * 25))}`;
      segs.forEach((s, i) => { s.firstChild.style.width = i < k ? '100%' : i > k ? '0%' : `${((t - k * CUT) / CUT) * 100}%`; });
      if (k !== lastShot) {
        lastShot = k;
        const p = P.find((x) => x.id === SHOTS[k]);
        if (p) {
          np.classList.remove('swap'); void np.offsetWidth; np.classList.add('swap');
          $('#npClient').textContent = p.client; $('#npTitle').textContent = p.title; np.href = '#lv-' + p.id;
        }
      }
      requestAnimationFrame(tick);
    })();
  }

  const glitch = $('.glitch');
  if (!reduced) setInterval(() => { glitch.classList.remove('go'); void glitch.offsetWidth; glitch.classList.add('go'); }, 9000);

  const clients = [...new Set(MAIN.map((p) => p.client).filter((c) => c !== 'Personal'))];
  const mq = clients.map((c) => `<span>${esc(c)}</span>`).join('');
  $('#marquee').innerHTML = mq + mq;

  // Griglia "synthwave" animata con sole e stelle
  if ($('#grid')) {
    const cv = $('#grid'), g = cv.getContext('2d');
    const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random() * 0.5, Math.random()]);
    let W, H, t = 0;
    const size = () => { const r = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
    const ro = new ResizeObserver(size); ro.observe(cv);
    function frame() {
      if (!W) { requestAnimationFrame(frame); return; }
      g.clearRect(0, 0, W, H);
      const hz = H * 0.62;
      stars.forEach(([x, y, b]) => { g.fillStyle = `rgba(246,232,210,${0.25 + 0.6 * Math.abs(Math.sin(t / 40 + b * 9))})`; g.fillRect(Math.round(x * W), Math.round(y * H), 2, 2); });
      // sole a strisce
      const sx = W * 0.74, sr = Math.min(W, H) * 0.2;
      const grd = g.createLinearGradient(0, hz - sr, 0, hz);
      grd.addColorStop(0, '#ffd23f'); grd.addColorStop(1, '#ff2a4f');
      g.save(); g.beginPath(); g.arc(sx, hz, sr, Math.PI, 0); g.clip();
      g.fillStyle = grd; g.fillRect(sx - sr, hz - sr, sr * 2, sr);
      g.fillStyle = '#1a1446';
      for (let i = 0; i < 6; i++) { const y = hz - sr * 0.08 - i * sr * 0.14; g.fillRect(sx - sr, y, sr * 2, 3 + (5 - i) * 1.2); }
      g.restore();
      // pavimento
      g.fillStyle = '#0c0b1a'; g.fillRect(0, hz, W, H - hz);
      g.strokeStyle = 'rgba(255,42,79,.75)'; g.lineWidth = 1.5;
      const vx = W / 2;
      for (let i = -24; i <= 24; i++) { g.beginPath(); g.moveTo(vx + i * 14, hz); g.lineTo(vx + i * W / 6, H); g.stroke(); }
      const off = (t % 40) / 40;
      for (let i = 0; i < 14; i++) {
        const k = (i + off) / 14, y = hz + (H - hz) * k * k;
        g.globalAlpha = 0.2 + 0.8 * k; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = '#ff2a4f'; g.fillRect(0, hz - 1, W, 2);
      t++;
      if (!reduced) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- LIVELLI ---------- */
  const isVid = (s) => /\.mp4$/i.test(s || '');
  const poster = (s) => s.replace(/\.mp4$/i, '.webp');
  const media = (src, cls = '', lazy = true) => isVid(src)
    ? `<video class="${cls}" src="${esc(src)}" poster="${esc(poster(src))}" muted loop playsinline preload="none"></video>`
    : `<img class="${cls}" src="${esc(src)}" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
  const lvNum = (i) => String(i + 1).padStart(2, '0');
  // numerazione separata per progetti principali e archivio
  const group = (i) => (P[i].archive ? ARCH : MAIN);
  const pos = (i) => group(i).indexOf(P[i]);
  const label = (i) => (P[i].archive ? 'ARCHIVE ' : 'LV ') + lvNum(pos(i));
  const visible = (p) => (filter === 'ARCHIVE' ? p.archive : !p.archive && (filter === 'ALL' || p.tags.includes(filter)));

  // mostra come filtro solo le categorie con almeno 2 progetti
  const TAGS = ['ALL', ...[...new Set(MAIN.flatMap((p) => p.tags))].filter((t) => MAIN.filter((p) => p.tags.includes(t)).length > 1), 'ARCHIVE'];
  let filter = 'ALL';
  $('#filters').innerHTML = TAGS.map((t) => {
    const n = t === 'ALL' ? MAIN.length : t === 'ARCHIVE' ? ARCH.length : MAIN.filter((p) => p.tags.includes(t)).length;
    return `<button data-tag="${esc(t)}" class="${t === filter ? 'on' : ''}${t === 'ARCHIVE' ? ' arch' : ''}">${esc(t)}<sup>${n}</sup></button>`;
  }).join('');
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.tag; SFX.select();
    $$('#filters button').forEach((x) => x.classList.toggle('on', x === b));
    $$('.card').forEach((c) => {
      const show = visible(P[c.dataset.i]);
      c.classList.toggle('hide', !show);
      if (show) { c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
    });
    markFeat();
  });

  $('#levelGrid').innerHTML = P.map((p, i) => `
    <button class="card${visible(p) ? '' : ' hide'}" data-i="${i}" aria-label="${label(i)}: ${esc(p.client)} ${esc(p.title)}">
      <div class="card-screen">
        <span class="card-lv">${label(i)}</span>
        ${(p.thumb || p.cover) ? media(p.thumb || p.cover) : ''}
        <div class="card-play"><span>▶ PLAY</span></div>
        ${awardsOf(p.id).length ? `<span class="card-award">★ ${esc(awardName(awardsOf(p.id)[0]))}${awardsOf(p.id).length > 1 ? ` +${awardsOf(p.id).length - 1}` : ''}</span>` : ''}
      </div>
      <div class="card-info">
        <span class="card-client">${esc(p.client)}</span>
        <span class="card-title">${esc(p.title)}</span>
        <span class="card-tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}${p.videos.length ? `<span class="tag">▶ ${p.videos.length}</span>` : ''}</span>
      </div>
    </button>`).join('');

  // versione pro: il primo progetto visibile va in grande
  function markFeat() {
    if (!PRO) return;
    const cs = $$('.card'); cs.forEach((c) => c.classList.remove('feat'));
    const f = cs.find((c) => !c.classList.contains('hide')); if (f) f.classList.add('feat');
  }
  markFeat();

  const cardObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const c = e.target, d = (+c.dataset.i % 4) * 80;
    setTimeout(() => c.classList.add('in'), reduced ? 0 : d);
    cardObs.unobserve(c);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.card').forEach((c) => {
    cardObs.observe(c);
    const v = $('video', c);
    c.addEventListener('mouseenter', () => { SFX.hover(); if (v) v.play().catch(() => {}); });
    c.addEventListener('mouseleave', () => { if (v) v.pause(); });
    c.addEventListener('click', () => openLevel(+c.dataset.i));
  });

  /* ---------- MODALE LIVELLO ---------- */
  const lv = $('#level');
  let cur = -1, lastFocus = null;
  // un video può essere 'yt:ID', 'vimeo:ID', 'file:percorso.mp4' oppure {v, label, poster, vert}
  const vobj = (v) => (typeof v === 'string' ? { v } : v);
  function embed(v) {
    const [kind, id] = vobj(v).v.split(':');
    if (kind === 'file') return vobj(v).v.slice(5);
    return kind === 'vimeo'
      ? `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0`
      : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  }
  // anteprima del video: solo immagini ospitate nel sito (privacy: nessuna richiesta a YouTube/Vimeo prima del clic)
  const thumb = (v) => { const o = vobj(v); return o.poster ? `url('${esc(o.poster)}'),` : ''; };
  // nome del servizio esterno che ospita il video (per l'avviso privacy), vuoto se il video è nel sito
  const host = (v) => ({ yt: 'YouTube', vimeo: 'Vimeo' })[vobj(v).v.split(':')[0]] || '';

  // Icone premio in pixel art: un trofeo colorato per livello, con il numero di premi
  const TIERS = [
    ['titanium', 'Titanium', /Titanium/, ['#e8f1ff', '#9fb3c8', '#5d6f86']],
    ['grandprix', 'Grand Prix', /Grand Prix/, ['#ffffff', '#c9a7ff', '#7a4fd6']],
    ['special', 'Special', /Best of/, ['#ffe9f0', '#ff6f91', '#c4163a']],
    ['gold', 'Gold', /Gold/, ['#fff3b0', '#ffd23f', '#c9971a']],
    ['silver', 'Silver', /Silver|Second/, ['#ffffff', '#cfd6e4', '#8a93a8']],
    ['bronze', 'Bronze', /Bronze/, ['#ffd2a8', '#e08a4a', '#9a5426']],
    ['wood', 'Wood Pencil', /Wood/, ['#e9c59a', '#b07a45', '#6e4826']],
    ['winner', 'Winner', /./, ['#d6f7ff', '#4be3ff', '#1f8aa6']]
  ];
  const CUP = ['..XXXXXXXX..', 'XXXXXXXXXXXX', 'X.XXXXXXXX.X', 'X.XXXXXXXX.X', '.XXXXXXXXXX.', '..XXXXXXXX..',
    '...XXXXXX...', '.....XX.....', '.....XX.....', '....XXXX....', '...XXXXXX...', '...XXXXXX...'];
  const cupSvg = ([light, mid, dark]) => `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${CUP.map((row, y) =>
    [...row].map((c, x) => c === 'X' ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${(x === 3 && y > 0 && y < 6) ? light : (x >= 8 && y > 0 && y < 7) ? dark : mid}"/>` : '').join('')).join('')}</svg>`;
  function trophyRow(id) {
    const list = awardsOf(id);
    if (!list.length) return '';
    const groups = TIERS.map((t) => [t, list.filter((a) => TIERS.find((x) => x[2].test(a.award)) === t)]).filter(([, l]) => l.length);
    return `<div class="trophies" aria-label="${list.length} awards">${groups.map(([t, l]) => `
      <div class="trophy" title="${esc(t[1] + ' ×' + l.length + '\n' + l.map((a) => `${a.award} · ${a.festival} ${a.y}`).join('\n'))}">
        <div class="trophy-ico">${cupSvg(t[3])}<span class="trophy-n">${l.length}</span></div>
        <span class="trophy-l">${esc(t[1])}</span>
      </div>`).join('')}</div>`;
  }
  function openLevel(i, fromHash) {
    const p = P[i]; if (!p) return;
    if (cur === -1) lastFocus = document.activeElement;
    cur = i;
    SFX.start();
    $('#wipeText').textContent = p.archive ? 'ARCHIVE' : 'LEVEL ' + lvNum(pos(i));
    $('#levelNum').textContent = `${p.archive ? 'ARCHIVE' : 'LEVEL'} ${lvNum(pos(i))} / ${lvNum(group(i).length - 1)} · ${p.client.toUpperCase()}`;
    $('#levelTitle').textContent = p.title;
    $('#levelTrophies').innerHTML = trophyRow(p.id);
    $('#levelTags').innerHTML = p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('');
    const vcard = (v, k) => { const o = vobj(v); return `
      <figure class="vid-wrap${o.vert ? ' vert' : ''}">
        <div class="vid" style="background-image:${thumb(v)}url('${esc(poster(p.cover || ''))}')">
          <button data-src="${esc(embed(v))}" aria-label="Play ${esc(o.label || 'video ' + (k + 1))}"><b>▶</b></button>
          ${host(v) ? `<small class="vid-note">Plays on ${host(v)}: by clicking, ${host(v)} may set cookies. <a href="privacy.html#embed">Privacy</a></small>` : ''}
        </div>
        ${o.label ? `<figcaption>${esc(o.label)}</figcaption>` : ''}
      </figure>`; };
    const hv = p.videos.filter((v) => !vobj(v).vert), vv = p.videos.filter((v) => vobj(v).vert);
    const vids = (hv.length ? `<div class="videos">${hv.map(vcard).join('')}</div>` : '') +
      (vv.length ? `<div class="videos verts">${vv.map((v, k) => vcard(v, hv.length + k)).join('')}</div>` : '');
    const gal = [p.cover, ...p.gallery].filter(Boolean).map((s) => s.startsWith('#') ? `<h3 class="gal-h">${esc(s.slice(1))}</h3>` : media(s, '', true)).join('');
    $('#levelBody').innerHTML = `
      <div class="lv-info">
        ${p.desc ? `<p class="lv-desc">${esc(p.desc)}</p>` : ''}
        <dl class="lv-meta">
          <div><dt>Client</dt><dd>${esc(p.client)}</dd></div>
          ${p.role ? `<div><dt>My role</dt><dd>${esc(p.role)}</dd></div>` : ''}
          ${(p.credits || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
      </div>
      ${vids}
      <div class="gallery">${gal}</div>
      <div class="level-foot"><span>◀ ▶ arrows to switch level · ESC to exit</span><span>${lvNum(pos(i))} / ${lvNum(group(i).length - 1)}</span></div>`;
    $$('#levelBody video').forEach((v) => { v.preload = 'metadata'; v.autoplay = true; v.play().catch(() => {}); });
    $$('#levelBody .vid button').forEach((b) => b.addEventListener('click', () => {
      SFX.select();
      b.parentElement.innerHTML = /^https?:/.test(b.dataset.src)
        ? `<iframe src="${b.dataset.src}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Video"></iframe>`
        : `<video src="${b.dataset.src}" controls autoplay playsinline></video>`;
    }));
    lv.hidden = false;
    lv.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('lv-open');
    lv.classList.remove('opening'); void lv.offsetWidth; lv.classList.add('opening');
    if (!fromHash) history.replaceState(null, '', '#lv-' + p.id);
    $('#closeBtn').focus({ preventScroll: true });
    addScore(50);
  }
  function closeLevel() {
    if (cur === -1) return;
    SFX.back();
    lv.hidden = true; cur = -1;
    $('#levelBody').innerHTML = '';
    document.body.style.overflow = '';
    document.body.classList.remove('lv-open');
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  const step = (d) => { const g = group(cur); openLevel(P.indexOf(g[(pos(cur) + d + g.length) % g.length])); };
  $('#closeBtn').addEventListener('click', closeLevel);
  $('#prevBtn').addEventListener('click', () => step(-1));
  $('#nextBtn').addEventListener('click', () => step(1));
  lv.addEventListener('click', (e) => { if (e.target === lv) closeLevel(); });
  addEventListener('keydown', (e) => {
    if (cur === -1) return;
    if (e.key === 'Escape') closeLevel();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  function fromHash() {
    const m = location.hash.match(/^#lv-([a-z0-9-]+)$/);
    if (m) { const i = P.findIndex((p) => p.id === m[1]); if (i > -1) openLevel(i, true); }
  }
  addEventListener('hashchange', fromHash);
  fromHash();

  /* ---------- PLAYER ---------- */
  $('#stats').innerHTML = STATS.map(([n, v]) => `
    <div class="stat"><span>${esc(n)}</span><div class="stat-bar"><i data-w="${v}"></i></div><b>${v}</b></div>`).join('');
  const statObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$('.stat-bar i').forEach((b, k) => setTimeout(() => { b.style.width = b.dataset.w + '%'; }, k * 60));
    statObs.disconnect();
  }), { threshold: 0.3 });
  statObs.observe($('#stats'));
  $('#worldMap').innerHTML = MAP.map(([y, p, r], i) => `
    <li class="${i === MAP.length - 1 ? 'now' : ''}"><span class="yr">${esc(y)}</span><span class="pl">${esc(p)}</span><span class="rl">${esc(r)}</span></li>`).join('');

  /* ---------- HI-SCORE ---------- */
  const ranked = [...AWARDS].sort((a, b) => pts(b) - pts(a) || b.y - a.y);
  const count = (f) => AWARDS.filter(f).length;
  const SUM = [
    [AWARDS.length, 'awards'],
    [count((a) => a.festival === 'Cannes Lions'), 'Cannes Lions'],
    [count((a) => /Titanium|Grand Prix/.test(a.award)), 'Titanium & Grand Prix'],
    [count((a) => a.named), 'named credits ★']
  ];
  $('#awardSum').innerHTML = SUM.map(([n, l]) => `<div><b>${n}</b><span>${esc(l)}</span></div>`).join('');
  const SHOW = 12;
  const medal = (i) => `<span class="medal">${i + 1}${['ST', 'ND', 'RD'][i] || 'TH'}</span>`;
  $('#scoreRows').innerHTML = ranked.map((a, i) => `
    <tr class="${i >= SHOW ? 'more' : ''}" ${i >= SHOW ? 'hidden' : ''}>
      <td>${medal(i)}</td><td>${a.y}</td>
      <td class="aw">${a.named ? '<span class="named" title="Named in the official award credits">★</span>' : ''}<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.award)}</a>${a.category ? `<small>${esc(a.category)}</small>` : ''}</td>
      <td>${esc(a.festival)}</td>
      <td class="camp">${a.project ? `<a href="#lv-${esc(a.project)}">${esc(a.brand)} · ${esc(a.campaign)}</a>` : `${esc(a.brand)} · ${esc(a.campaign)}`}</td>
      <td class="num">${pts(a).toLocaleString('en')}</td></tr>`).join('');
  const moreBtn = $('#moreAwards');
  moreBtn.textContent = `Show all ${AWARDS.length} ▼`;
  moreBtn.hidden = AWARDS.length <= SHOW;
  moreBtn.addEventListener('click', () => {
    const open = moreBtn.dataset.open !== '1';
    $$('#scoreRows tr.more').forEach((r) => { r.hidden = !open; });
    moreBtn.dataset.open = open ? '1' : '0';
    moreBtn.textContent = open ? 'Show top 12 ▲' : `Show all ${AWARDS.length} ▼`;
    SFX.select();
  });
  const rowObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$('#scoreRows tr').slice(0, SHOW).forEach((r, k) => { $$('td', r).forEach((td) => { td.style.animationDelay = k * 70 + 'ms'; }); r.classList.add('row-in'); });
    rowObs.disconnect();
  }), { threshold: 0.2 });
  rowObs.observe($('#scoreRows'));

  /* ---------- CONTINUE? ---------- */
  const cd = $('#countdown');
  let n = 9, cdTimer = null, cdDone = false;
  function runCountdown() {
    if (cdTimer || cdDone) return;
    cdTimer = setInterval(() => {
      n--;
      if (n >= 0) { cd.textContent = n; SFX.tick(); }
      if (n <= 0) {
        clearInterval(cdTimer); cdTimer = null; cdDone = true;
        setTimeout(() => { cd.classList.add('small'); cd.textContent = 'GAME OVER? NEVER. ↻'; avEnd.set('wink', 1500); }, 700);
      }
    }, 1000);
  }
  cd.addEventListener('click', () => { n = 9; cdDone = false; cd.classList.remove('small'); cd.textContent = '9'; SFX.coin(); clearInterval(cdTimer); cdTimer = null; runCountdown(); });
  const cdObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !reduced) runCountdown(); }), { threshold: 0.5 });
  cdObs.observe(cd);
  if (reduced) cd.textContent = '9';

  $('#copyBtn').addEventListener('click', async () => {
    SFX.coin();
    try { await navigator.clipboard.writeText('luca.villa@yahoo.it'); toast('EMAIL COPIED! +1 CREDIT'); }
    catch (e) { toast('luca.villa@yahoo.it'); }
    addScore(500);
  });
  $('#mailBtn').addEventListener('click', () => { addScore(1000); avEnd.talk(800); });

  /* suoni sui pulsanti principali */
  $$('[data-sfx]').forEach((el) => el.addEventListener('click', () => SFX[el.dataset.sfx] && SFX[el.dataset.sfx]()));
  $$('.hud-nav a, .btn-ghost, .socials a, .filters button').forEach((el) => el.addEventListener('mouseenter', SFX.hover));

  /* ---------- KONAMI CODE ---------- */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kpos = 0;
  addEventListener('keydown', (e) => {
    if (cur !== -1) return;
    kpos = (e.key.toLowerCase() === KONAMI[kpos].toLowerCase()) ? kpos + 1 : (e.key === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; party(); }
  });
  function party() {
    document.body.classList.add('party');
    SFX.power(); toast('★ SUPER MODE UNLOCKED ★'); addScore(99999);
    $('#bubble').innerHTML = 'SUPER MODE!<br>+99,999 PTS';
    if (!reduced) {
      const cols = ['#ff2a4f', '#ffd23f', '#4be3ff', '#f6e8d2', '#262463'];
      for (let i = 0; i < 90; i++) {
        const d = document.createElement('i');
        d.className = 'pixel';
        d.style.cssText = `left:${Math.random() * 100}vw;top:-20px;background:${cols[i % 5]};--dx:${(Math.random() - 0.5) * 200}px;animation-delay:${Math.random() * 0.6}s`;
        document.body.appendChild(d); setTimeout(() => d.remove(), 2400);
      }
    }
    setTimeout(() => document.body.classList.remove('party'), 8000);
  }
}
