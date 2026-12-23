/* Avatar in pixel art di Luca: sprite 16x20 disegnato come griglia di caratteri.
   Per modificarlo basta cambiare le lettere: ogni lettera è un colore della PALETTE. */
(function () {
  const PALETTE = {
    K: '#160f1f', // contorno
    H: '#2a1912', // capelli
    h: '#5a3624', // riflesso capelli
    S: '#eab38c', // pelle
    s: '#c98663', // ombra pelle
    B: '#3b2418', // barba
    W: '#ffffff', // bianco occhi
    N: '#262463', // giacca navy
    R: '#ff2a4f', // maglia rossa
    r: '#c4163a', // ombra maglia
    Y: '#ffd23f'  // dettaglio giallo
  };

  const BASE = [
    '....KKKKKKKK....',
    '...KHHHhhHHHHK..',
    '..KHHhHHHHHhHHK.',
    '..KHHHHHHHHHHHK.',
    '..KHHSSSSSSSHHK.',
    '..KHSSSSSSSSSHK.',
    '..KSSKKSSSKKSSK.',
    '.KsSSWKSSSWKSSsK',
    '.KsSSSSSsSSSSSsK',
    '..KSSSSsssSSSSK.',
    '..KBSSSSSSSSSBK.',
    '..KBBSSKKKSSBBK.',
    '..KBBBBBBBBBBBK.',
    '...KBBBBBBBBBK..',
    '....KKKsssKKK...',
    '..KNNNKsssKNNNK.',
    '.KNNNNRRRRRNNNNK',
    'KNNNNRRRYRRRNNNK',
    'KNNNRRRRRRRRRNNK',
    'KNNNRrRRRRRrRNNK'
  ];

  // Varianti per le animazioni (sostituiscono singole righe)
  const FRAMES = {
    idle: {},
    blink: { 7: '.KsSSKKSSSKKSSsK' },
    talk: { 11: '..KBBSKWWWKSBBK.' },
    smile: { 11: '..KBBKSSSSSKBBK.', 12: '..KBBBKKKKKBBBK.' },
    wink: { 7: '.KsSSWKSSSKKSSsK', 11: '..KBBKSSSSSKBBK.', 12: '..KBBBKKKKKBBBK.' }
  };

  function rows(frame) {
    const patch = FRAMES[frame] || {};
    return BASE.map((r, i) => (patch[i] || r).padEnd(16, '.').slice(0, 16));
  }

  function svg(frame, palette) {
    const pal = Object.assign({}, PALETTE, palette || {});
    let rects = '';
    rows(frame).forEach((row, y) => {
      [...row].forEach((c, x) => {
        if (c !== '.') rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[c]}"/>`;
      });
    });
    return `<svg viewBox="0 0 16 20" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }

  // Crea un avatar animato dentro un elemento. Restituisce dei comandi.
  function mount(el, opts) {
    opts = opts || {};
    let frame = 'idle', palette = null, timer = null;
    const draw = () => { el.innerHTML = svg(frame, palette); };
    const set = (f, ms) => {
      frame = f; draw();
      clearTimeout(timer);
      if (ms) timer = setTimeout(() => { frame = 'idle'; draw(); }, ms);
    };
    draw();
    if (!opts.still) {
      (function loop() {
        setTimeout(() => { if (frame === 'idle') set('blink', 140); loop(); }, 2200 + Math.random() * 2600);
      })();
    }
    return {
      set,
      talk(ms) {
        const end = Date.now() + ms;
        (function flap(open) {
          if (Date.now() > end) return set('smile', 900);
          set(open ? 'talk' : 'idle'); setTimeout(() => flap(!open), 120);
        })(true);
      },
      recolor(p) { palette = p; draw(); }
    };
  }

  window.Avatar = { svg, mount, PALETTE };
})();
