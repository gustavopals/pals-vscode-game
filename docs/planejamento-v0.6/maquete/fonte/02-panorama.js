/* O panorama do feudo: uma função pura de (estação, hora, situação, porte) para SVG. */
const HORAS = {
  amanhecer: { sky: ['#5f7fb4', '#d9a9ae', '#ffe0b0'], light: [1.0, 0.87, 0.82], haze: '#f0c3b0', dir: -1, sun: [235, 178, '#fff0c4', 20], lit: 0.45 },
  dia: { sky: ['#5b93bd', '#a3c6d3', '#f1ead2'], light: [1, 0.985, 0.93], haze: '#c9d9da', dir: 1, sun: [905, 66, '#fffbe6', 21], lit: 0 },
  entardecer: { sky: ['#38446f', '#b9606b', '#ffb666'], light: [0.98, 0.76, 0.66], haze: '#dd8f6c', dir: 1, sun: [872, 186, '#ffe2a0', 25], lit: 0.75 },
  noite: { sky: ['#0a1530', '#17305a', '#41659a'], light: [0.36, 0.46, 0.7], haze: '#27406b', dir: 1, sun: [872, 72, '#eef2ff', 17], lit: 1 },
};
const ESTACOES = {
  spring: { far: '#9db57c', mid: '#8aa85a', near: '#769a49', dark: '#4a6d35', conifer: '#33604a', leaf: ['#87ad50', '#e6a9b8', '#a3bd5e', '#eebfc9'], hillLeaf: '#6f9550', rock: '#9b958c', road: '#c9ab7c', sky: null },
  summer: { far: '#adb268', mid: '#a3a84e', near: '#8c983e', dark: '#566a30', conifer: '#2f5f3f', leaf: ['#4d8a3c', '#5d983f', '#6ea548', '#4d8a3c'], hillLeaf: '#4e8540', rock: '#a39a8b', road: '#d6b780', sky: null },
  autumn: { far: '#b99556', mid: '#b0843f', near: '#96713a', dark: '#64452a', conifer: '#3d5b40', leaf: ['#d9782d', '#c6502a', '#e5a53a', '#b8432a'], hillLeaf: '#c06f2f', rock: '#97897b', road: '#c09a6a', sky: ['#c8a07c', 0.13] },
  winter: { far: '#d8e2ec', mid: '#e2eaf2', near: '#edf2f7', dark: '#a9bbcd', conifer: '#3e6062', leaf: ['#8a7768', '#8a7768', '#8a7768', '#8a7768'], hillLeaf: '#8fa1a8', rock: '#8e9199', road: '#c5cbd3', sky: ['#a7b4c4', 0.45] },
};
const SNOW = '#f4f8fc';

function panorama({ season, hour, mood, size, id = 'pan' }) {
  const S = ESTACOES[season], H = HORAS[hour], winter = season === 'winter';
  const siege = mood === 'siege', famine = mood === 'famine', dir = H.dir;
  const rnd = rng(20261221);
  const dull = (c) => (famine ? desat(mix(c, '#8b7a63', 0.22), 0.38) : siege ? desat(c, 0.12) : c);
  const light = H.light.map((v, i) => v * (hour === 'noite' && winter ? [1.5, 1.36, 1.14][i] : 1) * (siege ? [0.9, 0.85, 0.86][i] : famine ? 0.93 : 1));
  const hazeC = siege ? mix(H.haze, '#8a3b2c', 0.2) : famine ? desat(H.haze, 0.45) : winter ? mix(H.haze, mul('#c2cedb', hour === 'noite' ? [0.3, 0.38, 0.55] : [1, 1, 1]), 0.4) : H.haze;
  const c = (b, d = 0) => mix(mul(dull(b), light), hazeC, d);
  const sh = (b, d = 0) => c(mix(b, '#2b2f58', 0.42), d);
  const hi = (b, d = 0) => c(mix(b, '#fff3cf', 0.3), d);
  /* face esquerda e face direita de um volume, conforme o lado do sol */
  const lf = (b, d) => (dir < 0 ? hi(b, d) : sh(b, d));
  const rf = (b, d) => (dir < 0 ? sh(b, d) : hi(b, d));
  const skyMix = (k, i) => { let s = k; if (S.sky) s = mix(s, mul(S.sky[0], hour === 'noite' ? [0.16, 0.2, 0.32] : [1, 1, 1]), S.sky[1]); if (famine) s = desat(mix(s, mul('#b0a48f', light), 0.35), 0.4); if (siege) s = mix(s, i === 2 ? '#c4472a' : '#3a2c40', i === 2 ? 0.5 : 0.3); return s; };
  const sky = H.sky.map(skyMix);
  const glow = (v) => H.lit >= v;
  let o = '';
  const defs = `<defs>
   <linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".58" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
   <radialGradient id="${id}-g"><stop offset="0" stop-color="${H.sun[2]}" stop-opacity="${hour === 'noite' ? 0.35 : 0.8}"/><stop offset=".2" stop-color="${H.sun[2]}" stop-opacity="${hour === 'noite' ? 0.16 : 0.34}"/><stop offset=".5" stop-color="${H.sun[2]}" stop-opacity="${hour === 'noite' ? 0.05 : 0.1}"/><stop offset="1" stop-color="${H.sun[2]}" stop-opacity="0"/></radialGradient>
   <radialGradient id="${id}-f"><stop offset="0" stop-color="#ffc35c" stop-opacity=".85"/><stop offset=".35" stop-color="#ff8a3a" stop-opacity=".34"/><stop offset="1" stop-color="#ff6a2a" stop-opacity="0"/></radialGradient>
   <linearGradient id="${id}-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hazeC}" stop-opacity="0"/><stop offset="1" stop-color="${hazeC}" stop-opacity=".75"/></linearGradient>
   <linearGradient id="${id}-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(sky[2], '#ffffff', 0.12)}"/><stop offset="1" stop-color="${mix(sky[1], c('#3b6f8f'), 0.55)}"/></linearGradient>
   <linearGradient id="${id}-k" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c('#f1ece4')}" stop-opacity=".62"/><stop offset="1" stop-color="${c('#f1ece4')}" stop-opacity="0"/></linearGradient>
   <linearGradient id="${id}-b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2a1c1f" stop-opacity=".85"/><stop offset="1" stop-color="#2a1c1f" stop-opacity="0"/></linearGradient>
   <linearGradient id="${id}-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sh(S.dark)}" stop-opacity="0"/><stop offset="1" stop-color="${sh(S.dark)}" stop-opacity=".55"/></linearGradient>
  </defs>`;

  /* ---- céu ---- */
  o += R(0, 0, 1200, 420, `url(#${id}-s)`);
  if (hour === 'noite') for (let i = 0; i < 90; i++) o += C(rnd() * 1200, rnd() * 170, 0.4 + rnd() * 0.9, '#dfe8ff', `opacity="${n(0.25 + rnd() * 0.7)}"`);
  if (!(winter && hour === 'dia') && !famine) {
    const [sx, sy, col, r] = H.sun;
    o += C(sx, sy, r * 8, `url(#${id}-g)`) + C(sx, sy, r, siege ? mix(col, '#ff7a4a', 0.45) : col);
    if (hour === 'noite') o += C(sx - 5, sy - 3, 3, '#cfd8f2') + C(sx + 6, sy + 5, 2.2, '#cfd8f2') + C(sx + 4, sy - 7, 1.5, '#cfd8f2');
  } else o += C(760, 70, 150, `url(#${id}-g)`, 'opacity=".55"');
  /* nuvens em faixas, com barriga na sombra */
  const cloud = (x, y, s, op) => {
    const top = mix(sky[1], hour === 'noite' ? '#5b6d9a' : '#ffffff', hour === 'noite' ? 0.35 : 0.72), bot = mix(sky[1], siege ? '#2a1a22' : sky[2], 0.5);
    const d = `M${-90 * s} 0C${-78 * s} ${-9 * s} ${-60 * s} ${-9 * s} ${-52 * s} ${-12 * s}C${-46 * s} ${-28 * s} ${-20 * s} ${-31 * s} ${-9 * s} ${-19 * s}C${4 * s} ${-34 * s} ${34 * s} ${-28 * s} ${38 * s} ${-12 * s}C${56 * s} ${-15 * s} ${66 * s} ${-6 * s} ${92 * s} 0C${60 * s} ${7 * s} ${-56 * s} ${7 * s} ${-90 * s} 0Z`;
    const b = `M${-90 * s} 0C${-60 * s} ${-4 * s} ${-40 * s} ${-3 * s} ${-14 * s} ${-6 * s}C${14 * s} ${-2 * s} ${46 * s} ${-7 * s} ${92 * s} 0C${60 * s} ${7 * s} ${-56 * s} ${7 * s} ${-90 * s} 0Z`;
    return `<g transform="translate(${x} ${y})" opacity="${op}"><g class="vai">${P(d, top)}${P(b, bot, 'opacity=".55"')}</g></g>`;
  };
  const thick = winter || famine || siege;
  o += cloud(150, 82, 1.15, 0.8) + cloud(430, 48, 0.75, 0.65) + cloud(1050, 104, 1.05, 0.8) + cloud(720, 118, 0.6, 0.5);
  if (thick) o += cloud(290, 124, 1.35, 0.6) + cloud(640, 44, 1.5, 0.55) + cloud(930, 52, 1.3, 0.6);

  /* ---- serras ---- */
  const mountain = (x, py, w, base, col, d, cap) => {
    const h = base - py, L1 = [], R1 = [], Z = [];
    const k = 7;
    for (let i = 1; i <= k; i++) { const t = i / k; L1.push([x - w * t * (0.82 + rnd() * 0.22), py + h * t]); R1.push([x + w * t * (0.82 + rnd() * 0.22), py + h * t]); Z.push([x + w * t * (0.05 + (i % 2 ? 0.2 : -0.04)) , py + h * t]); }
    L1[k - 1][0] = x - w; R1[k - 1][0] = x + w;
    let g = poly([[x, py], ...L1, ...R1.slice().reverse()], lf(col, d)) + poly([[x, py], ...Z, ...R1.slice().reverse()], rf(col, d));
    if (cap > 0) {
      const m = Math.max(2, Math.round(k * cap));
      const zig = (a, b, t, up) => { const out = []; for (let i = 1; i < 5; i++) { const q = i / 5; out.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + (i % 2 ? h * 0.075 : -h * 0.045) * (up ? 1 : 1)]); } return out; };
      const lm = L1[m - 1], rm = R1[m - 1], zm = Z[m - 1];
      const s1 = mix(SNOW, '#8fa6cc', 0.38);
      g += poly([[x, py], ...L1.slice(0, m), ...zig(lm, zm), ...Z.slice(0, m).reverse()], dir < 0 ? c(SNOW, d * 0.6) : c(s1, d * 0.8));
      g += poly([[x, py], ...Z.slice(0, m), ...zig(zm, rm), ...R1.slice(0, m).reverse()], dir < 0 ? c(s1, d * 0.8) : c(SNOW, d * 0.6));
    }
    return g;
  };
  const cap = winter ? 0.62 : season === 'spring' ? 0.42 : season === 'autumn' ? 0.3 : 0.28;
  [[90, 118, 150], [330, 128, 140], [1130, 106, 170], [940, 126, 150], [215, 92, 165], [1040, 138, 120], [470, 142, 130], [780, 134, 140]].forEach(([x, y, w]) => { o += mountain(x, y, w, 236, '#7f8aa6', 0.5, cap); });
  o += R(0, 150, 1200, 90, `url(#${id}-h)`, 'opacity=".7"');
  [[-10, 176, 130], [150, 186, 120], [390, 188, 120], [860, 184, 130], [1080, 178, 140], [1220, 186, 110], [640, 192, 150]].forEach(([x, y, w]) => { o += mountain(x, y, w, 246, winter ? '#8d9bb0' : mix('#74808f', S.far, 0.35), 0.36, winter ? 0.5 : 0); });

  /* ---- linhas de terreno ---- */
  const bump = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
  const yC = (x) => 224 + 7 * Math.sin(x / 130 + 1) + 4 * Math.sin(x / 47) - 12 * bump(x, 250, 90) - 13 * bump(x, 985, 80);
  const yE = (x) => 268 - 32 * bump(x, 120, 170) - 24 * bump(x, 1090, 130) + 4 * Math.sin(x / 60);
  const yF = (x) => 332 - 112 / (1 + (Math.abs(x - 600) / 140) ** 4) + 2 * Math.sin(x / 14);
  const yG = (x) => 322 + 5 * Math.sin(x / 150) + 3 * Math.sin(x / 61);
  const land = (f, col, a = 0, b = 1200, floor = 420) => { let d = `M${a} ${floor}`; for (let x = a; x <= b; x += 12) d += `L${x} ${n(f(x))}`; return P(d + `L${b} ${floor}Z`, col); };
  const conifer = (x, y, s, d = 0, base = S.conifer) => {
    const w = 8.5 * s, h = 27 * s; let g = R(x - s, y - 3 * s, 2 * s, 4 * s, sh('#5b4232', d));
    for (let i = 0; i < 3; i++) {
      const t = y - 2.5 * s - i * h * 0.27, ww = w * (1 - i * 0.24), hh = h * 0.46;
      g += poly([[x - ww, t], [x, t - hh], [x + ww, t], [x, t + 1.8 * s]], dir < 0 ? c(base, d) : sh(base, d)) + poly([[x, t - hh], [x + ww, t], [x, t + 1.8 * s]], dir < 0 ? sh(base, d) : c(base, d));
      if (winter) g += poly([[x - ww * 0.8, t - hh * 0.18], [x, t - hh], [x + ww * 0.8, t - hh * 0.18], [x + ww * 0.3, t - hh * 0.3], [x, t - hh * 0.12], [x - ww * 0.35, t - hh * 0.32]], c(SNOW, d));
    }
    return g;
  };
  const leafy = (x, y, s, k = 0, d = 0) => {
    const b = S.leaf[k % 4], tr = sh('#6b4a35', d);
    if (winter || famine) {
      let g = L(`M${n(x)} ${n(y)}Q${n(x - 1 * s)} ${n(y - 9 * s)} ${n(x)} ${n(y - 16 * s)}M${n(x)} ${n(y - 8 * s)}Q${n(x - 5 * s)} ${n(y - 13 * s)} ${n(x - 9 * s)} ${n(y - 21 * s)}M${n(x)} ${n(y - 10 * s)}Q${n(x + 5 * s)} ${n(y - 15 * s)} ${n(x + 8 * s)} ${n(y - 23 * s)}M${n(x)} ${n(y - 15 * s)}L${n(x - 3 * s)} ${n(y - 27 * s)}M${n(x)} ${n(y - 15 * s)}L${n(x + 3 * s)} ${n(y - 26 * s)}`, tr, 1.5 * s);
      g += L(`M${n(x - 5.5 * s)} ${n(y - 15 * s)}l${n(-5.5 * s)} ${n(-2 * s)}M${n(x + 5 * s)} ${n(y - 16 * s)}l${n(6 * s)} ${n(-3 * s)}M${n(x - 1.5 * s)} ${n(y - 21 * s)}l${n(-4 * s)} ${n(-5 * s)}`, tr, 0.8 * s);
      if (winter) g += L(`M${n(x - 6 * s)} ${n(y - 16 * s)}L${n(x - 9 * s)} ${n(y - 22 * s)}M${n(x + 5 * s)} ${n(y - 17 * s)}L${n(x + 8 * s)} ${n(y - 24 * s)}`, c(SNOW, d), 0.9 * s);
      return g;
    }
    if (s > 1.6) {
      let g = P(`M${n(x - 2 * s)} ${n(y + s)}Q${n(x - 0.6 * s)} ${n(y - 6 * s)} ${n(x - 1.4 * s)} ${n(y - 13 * s)}L${n(x + 1.4 * s)} ${n(y - 13 * s)}Q${n(x + 0.8 * s)} ${n(y - 6 * s)} ${n(x + 2.4 * s)} ${n(y + s)}Z`, tr) + L(`M${n(x)} ${n(y - 9 * s)}L${n(x - 6 * s)} ${n(y - 17 * s)}M${n(x)} ${n(y - 10 * s)}L${n(x + 6 * s)} ${n(y - 18 * s)}`, tr, 1.1 * s);
      const q = rng(k * 91 + 7), clumps = [];
      for (let i = 0; i < 150; i++) { const a = q() * 6.283, m = Math.sqrt(q()); clumps.push([x + Math.cos(a) * m * 11.5 * s, y - 18.5 * s + Math.sin(a) * m * 7.8 * s * (1 + 0.12 * Math.sin(a * 5)), (0.9 + q() * 1.5) * s]); }
      clumps.sort((a, b2) => a[1] * 0.55 * -1 + b2[1] * 0.55);
      clumps.forEach(([a, b2, rr]) => { const t = ((x - a) * -dir) / (11 * s) * 0.5 + ((y - 18.5 * s) - b2) / (8 * s) * 0.75 + (q() - 0.5) * 0.5; g += E(a, b2, rr * 1.15, rr * 0.85, t > 0.42 ? hi(b, d) : t > -0.18 ? c(b, d) : t > -0.6 ? c(mix(b, '#2b2f58', 0.22), d) : sh(b, d)); });
      return g;
    }
    let g = P(`M${n(x - 1.6 * s)} ${n(y)}L${n(x - 0.9 * s)} ${n(y - 11 * s)}L${n(x + 0.9 * s)} ${n(y - 11 * s)}L${n(x + 1.8 * s)} ${n(y)}Z`, tr);
    const o1 = dir * 2 * s;
    [[-6, -13, 6.4], [6, -13, 6.4], [0, -19, 7.6], [0, -11, 6]].forEach(([a, bb, r]) => { g += C(x + a * s - o1 * 0.4, y + bb * s + 1.2 * s, r * s, sh(b, d)); });
    [[-5, -15, 5], [6, -15, 5], [1, -20, 6]].forEach(([a, bb, r]) => { g += C(x + a * s + o1 * 0.3, y + bb * s, r * s, c(b, d)); });
    [[-3, -17, 2.4], [5, -17, 2.4], [2, -23, 3]].forEach(([a, bb, r]) => { g += C(x + a * s + o1, y + bb * s, r * s, hi(b, d)); });
    return g;
  };

  /* ---- colinas ao longe, com mata miúda e postos ---- */
  o += land(yC, c(S.far, 0.3));
  for (let i = 0; i < 95; i++) { const x = rnd() * 1200; if (x > 470 && x < 730) continue; const y = yC(x) + 1 + rnd() * 14; o += i % 3 ? conifer(x, y, 0.28 + rnd() * 0.16, 0.34) : winter ? '' : C(x, y - 3, 3 + rnd() * 2, c(S.hillLeaf, 0.34)); }
  if (size > 1) {
    const post = (x) => { const y = yC(x) + 3; return poly([[x - 5, y], [x - 4, y - 20], [x + 4, y - 20], [x + 5, y]], sh('#b9ab93', 0.12)) + poly([[x, y], [x, y - 20], [x + 4, y - 20], [x + 5, y]], dir < 0 ? sh('#b9ab93', 0.1) : hi('#b9ab93', 0.1)) + R(x - 6, y - 24, 12, 5, c('#a99a84', 0.1)) + L(`M${x} ${y - 24}V${y - 38}`, sh('#5b4232'), 1.1) + P(`M${x} ${y - 38}l11 3l-11 4Z`, c('#c9952f')) + (glow(0.5) || siege ? C(x, y - 22, 13, `url(#${id}-f)`) + R(x - 1.2, y - 15, 2.4, 4, '#ffd27a') : ''); };
    o += post(250); if (size > 2) o += post(985);
  }
  /* ---- lago e rio ---- */
  o += P('M706 262C760 240 860 238 960 242C1050 245 1130 246 1200 240V276C1100 284 980 284 900 280C820 278 740 282 706 262Z', winter ? c('#b9cfe0') : `url(#${id}-w)`);
  for (let i = 0; i < 26; i++) { const x = 740 + rnd() * 430, y = 249 + rnd() * 24; o += L(`M${n(x)} ${n(y)}h${n(8 + rnd() * 22)}`, winter ? c(SNOW) : mix(sky[2], '#ffffff', 0.5), 0.8, `opacity="${n(0.25 + rnd() * 0.4)}" ${winter ? '' : 'class="brilha"'}`); }
  if (!winter && hour !== 'dia' && !famine) for (let i = 0; i < 9; i++) o += L(`M${n(H.sun[0] - 12 + i)} ${249 + i * 3}h${24 - i * 2}`, H.sun[2], 1.4, 'opacity=".55" class="brilha"');

  /* ---- colinas médias: a mata da serraria e o corte da pedreira ---- */
  o += land(yE, c(S.mid, 0.14), 0, 480) + land(yE, c(S.mid, 0.14), 912, 1200);
  o += P(`M912 420V${n(yE(912))}C890 285 884 300 860 330L820 420Z`, c(S.mid, 0.12));
  /* a pedreira: três bancadas cortadas na encosta, blocos e um guindaste */
  [[1030, 250, 70, 13], [1016, 264, 98, 14], [1000, 280, 118, 16]].forEach(([x, y, w, h], i) => {
    o += poly([[x + 8, y + 2], [x + w * 0.3, y - 2], [x + w * 0.62, y + 1], [x + w - 12, y - 3], [x + w + 2, y + h], [x + w * 0.5, y + h + 3], [x - 4, y + h + 1]], dir > 0 ? c(S.rock, 0.07) : sh(S.rock, 0.07));
    o += poly([[x + 8, y + 2], [x + w * 0.3, y - 2], [x + w * 0.62, y + 1], [x + w - 12, y - 3], [x + w - 16, y - 6], [x + 16, y - 4]], winter ? c(SNOW) : hi(S.rock, 0.05));
    for (let k = 1; k < 7; k++) { const xx = x + (w / 7) * k + ((k * 7 + i * 5) % 6) - 3; o += L(`M${n(xx)} ${n(y - 1)}l${k % 2 ? 2 : -2} ${h}`, sh(S.rock), 1, 'opacity=".5"') + (k % 2 ? poly([[xx, y], [xx + w / 8, y - 1], [xx + w / 8 + 1, y + h], [xx + 2, y + h]], dir > 0 ? hi(S.rock, 0.05) : sh(S.rock), 'opacity=".3"') : ''); }
  });
  [[994, 262, 1], [1122, 270, 1.1], [984, 292, 1.2], [1130, 292, 1.2], [1106, 250, 0.8], [1022, 250, 0.7]].forEach(([x, y, k]) => { o += E(x, y + 8, 17 * k, 13 * k, c(S.mid, 0.12)) + E(x - dir * -4, y + 4, 11 * k, 7 * k, hi(S.mid, 0.12), 'opacity=".5"'); o += conifer(x - 5 * k, y + 8, 0.6 * k, 0.08) + conifer(x + 7 * k, y + 11, 0.75 * k, 0.08); });
  [[1010, 303, 9, 7], [1022, 305, 7, 5], [1108, 304, 10, 7]].forEach(([x, y, w, h]) => { o += R(x, y - h, w, h, c(S.rock)) + poly([[x, y - h], [x + 3, y - h - 3], [x + w + 3, y - h - 3], [x + w, y - h]], winter ? c(SNOW) : hi(S.rock)) + poly([[x + w, y - h], [x + w + 3, y - h - 3], [x + w + 3, y - 3], [x + w, y]], sh(S.rock)); });
  o += L('M1076 300L1082 262L1092 300M1082 262L1050 254M1050 254V276', sh('#6b4a35'), 2) + R(1045, 276, 10, 7, hi(S.rock));
  for (let i = 0; i < 58; i++) { const x = rnd() * 440, y = yE(x) + 4 + (i / 58) * 44; if (x > 385 && y > 285) continue; o += i % 5 === 4 && !winter ? leafy(x, y, 0.62 + rnd() * 0.25, i, 0.1) : conifer(x, y, 0.62 + rnd() * 0.4, 0.12 - (i / 58) * 0.1); }
  for (let i = 0; i < 12; i++) { const x = 1140 + rnd() * 70; o += conifer(x, yE(x) + 6 + i * 3, 0.7 + rnd() * 0.3, 0.08); }

  /* ---- construções ---- */
  const winLit = '#ffd27a', winDark = sh('#3b3440');
  const windowAt = (x, y, w, h, on) => R(x, y, w, h, on && !siege ? winLit : on ? '#d98b3c' : winDark, `rx="${n(w * 0.3)}"`);
  const plume = (x, y, s, k = 'k') => `<g class="fumo">${P(`M${n(x - 1.5 * s)} ${n(y)}C${n(x - 5 * s)} ${n(y - 12 * s)} ${n(x + 6 * s)} ${n(y - 20 * s)} ${n(x + 1 * s)} ${n(y - 34 * s)}C${n(x - 3 * s)} ${n(y - 46 * s)} ${n(x + 9 * s)} ${n(y - 54 * s)} ${n(x + 12 * s)} ${n(y - 70 * s)}C${n(x + 20 * s)} ${n(y - 52 * s)} ${n(x + 13 * s)} ${n(y - 42 * s)} ${n(x + 11 * s)} ${n(y - 32 * s)}C${n(x + 14 * s)} ${n(y - 18 * s)} ${n(x + 3 * s)} ${n(y - 12 * s)} ${n(x + 1.5 * s)} ${n(y)}Z`, `url(#${id}-${k})`)}</g>`;
  /* casa em três quartos: empena à frente, água do telhado de lado */
  const house = (x, y, s, { roof = '#a8543c', wall = '#d9c6a4', w = 30, tall = 1, chim = true, fire = false, door = true, timber = true } = {}) => {
    const u = s, gw = 13 * u, W = w * u, h = 11 * u * tall, rh = 10 * u, r = roof;
    const X = x - W / 2, gx = X + gw; let g = E(x + 2 * u, y + 0.6 * u, W * 0.58, 2.6 * u, sh(S.dark), 'opacity=".4"');
    const roofC = winter ? mix(r, SNOW, 0.86) : r;
    if (chim) g += R(gx + (W - gw) * 0.55, y - h - rh - 3 * u, 3 * u, 8 * u, sh('#8e8378')) + (winter ? R(gx + (W - gw) * 0.55 - 0.4 * u, y - h - rh - 4 * u, 3.8 * u, 1.5 * u, c(SNOW)) : '');
    g += poly([[gx, y - h], [X + W, y - h], [X + W, y], [gx, y]], rf(wall));
    g += poly([[X, y - h], [X + gw / 2, y - h - rh], [gx, y - h], [gx, y], [X, y]], lf(wall));
    if (timber) g += L(`M${n(X + gw / 2)} ${n(y - h - rh + 2 * u)}V${n(y - h)}M${n(X)} ${n(y - h)}H${n(gx)}M${n(gx + (W - gw) / 2)} ${n(y - h)}V${n(y)}M${n(gx)} ${n(y - 0.5)}V${n(y - h)}M${n(gx + 1)} ${n(y - 1)}L${n(gx + (W - gw) / 2)} ${n(y - h)}`, sh('#6b4a35'), 0.9 * u);
    g += poly([[X + gw / 2, y - h - rh - 1 * u], [X + W - gw / 2 + 3 * u, y - h - rh - 1 * u], [X + W + 1.8 * u, y - h + 1.6 * u], [gx - 0.3 * u, y - h + 1.6 * u]], dir < 0 ? sh(roofC) : c(roofC));
    g += L(`M${n(X - 1.6 * u)} ${n(y - h + 1.8 * u)}L${n(X + gw / 2)} ${n(y - h - rh - 0.8 * u)}L${n(gx)} ${n(y - h + 1.6 * u)}`, c(winter ? SNOW : mix(r, '#3a2420', 0.35)), 2.1 * u);
    if (!winter) g += L(`M${n(X + gw * 0.72)} ${n(y - h - rh * 0.62)}H${n(X + W - gw * 0.18)}M${n(X + gw * 0.86)} ${n(y - h - rh * 0.28)}H${n(X + W + 0.2 * u)}`, sh(r), 0.7 * u, 'opacity=".55"');
    else g += L(`M${n(gx)} ${n(y - h + 1.8 * u)}H${n(X + W + 1.6 * u)}`, sh(r), 0.9 * u);
    if (door) g += P(`M${n(X + gw / 2 - 2 * u)} ${n(y)}v${n(-5 * u)}q${n(2 * u)} ${n(-3 * u)} ${n(4 * u)} 0v${n(5 * u)}Z`, sh('#4a3228'));
    const on = H.lit > 0.3 && (!famine || (Math.round(x) % 3 === 0));
    g += windowAt(gx + (W - gw) * 0.16, y - h * 0.72, 3 * u, 3.6 * u, on) + windowAt(gx + (W - gw) * 0.64, y - h * 0.72, 3 * u, 3.6 * u, on && rnd() > 0.25);
    if (on && !siege && hour === 'noite') g += E(x + 4 * u, y - 2 * u, W * 0.75, 10 * u, `url(#${id}-f)`, 'opacity=".45"');
    if (fire) g += C(x, y - 14 * u, 34 * u, `url(#${id}-f)`) + `<g class="chama">` + P(`M${n(x - 9 * u)} ${n(y - 13 * u)}q${n(-3 * u)} ${n(-9 * u)} ${n(3 * u)} ${n(-14 * u)}q0 ${n(5 * u)} ${n(4 * u)} ${n(6 * u)}q${n(-1 * u)} ${n(-10 * u)} ${n(5 * u)} ${n(-16 * u)}q0 ${n(9 * u)} ${n(5 * u)} ${n(12 * u)}q${n(2 * u)} ${n(-3 * u)} ${n(2 * u)} ${n(-6 * u)}q${n(5 * u)} ${n(9 * u)} ${n(-1 * u)} ${n(18 * u)}Z`, '#f2702c') + P(`M${n(x - 4 * u)} ${n(y - 13 * u)}q0 ${n(-8 * u)} ${n(5 * u)} ${n(-14 * u)}q${n(1 * u)} ${n(6 * u)} ${n(5 * u)} ${n(8 * u)}q${n(1 * u)} ${n(3 * u)} ${n(-1 * u)} ${n(6 * u)}Z`, '#ffd06a') + '</g>' + plume(x + 4 * u, y - 24 * u, 1.7 * u, 'b');
    else if (chim && mood === 'peace' && Math.round(x * 7) % 5 < 2) g += plume(gx + (W - gw) * 0.55 + 1.5 * u, y - h - rh - 4 * u, 0.72 * u);
    return g;
  };
  const STONE = '#cdbfa6';
  const crenel = (x, y, w, k, col) => { let g = ''; const u = w / (k * 2 - 1); for (let i = 0; i < k; i++) g += R(x + i * 2 * u, y - u * 1.1, u, u * 1.3, col) + (winter ? R(x + i * 2 * u, y - u * 1.1 - 0.8, u, 1.3, c(SNOW)) : ''); return g; };
  const tower = (x, y, w, h, { roof = null, flag = null, win = 2, col = STONE } = {}) => {
    const l = x - w / 2; let g = R(l, y - h, w * 0.5, h, lf(col)) + R(x - w * 0.02, y - h, w * 0.52, h, rf(col)) + R(x - w * 0.16, y - h, w * 0.3, h, c(col), 'opacity=".75"');
    for (let i = 0; i < h / 9; i++) { const yy = y - 5 - i * 9; g += L(`M${n(l + w * (0.12 + rnd() * 0.25))} ${n(yy)}h${n(w * 0.16)}M${n(x + w * (0.02 + rnd() * 0.25))} ${n(yy - 4)}h${n(w * 0.16)}`, sh(col), 0.7, 'opacity=".5"'); }
    for (let i = 0; i < win; i++) g += windowAt(x - 1.4 + (i % 2 ? w * 0.18 : -w * 0.12), y - h + 9 + i * h * 0.24, 2.8, 6, H.lit > 0.3 && !famine);
    g += R(l - 2.4, y - h - 5, w + 4.8, 6, c(col)) + R(l - 2.4, y - h + 0.6, w + 4.8, 1.6, sh(col));
    if (roof) {
      const rh = w * 1.05, t = y - h - 5; const rr = winter ? mix(roof, SNOW, 0.72) : roof;
      g += poly([[l - 4, t], [x, t - rh], [x + w / 2 + 4, t]], lf(rr)) + poly([[x + w * 0.04, t], [x, t - rh], [x + w / 2 + 4, t]], rf(rr));
      if (winter) g += L(`M${n(l - 3)} ${n(t)}H${n(x + w / 2 + 3)}`, sh(roof), 1.4);
      if (flag) g += banner(x, t - rh, flag, w > 24 ? 1.2 : 0.85);
    } else { g += crenel(l - 2.4, y - h - 5, w + 4.8, 4, c(col)); if (flag) g += banner(x, y - h - 5, flag, 1.2); }
    return g;
  };
  const banner = (x, y, col, s = 1) => { const f = famine ? 0.35 : 1; return L(`M${n(x)} ${n(y + 2)}V${n(y - 19 * s)}`, sh('#5b4232'), 1.3 * s) + `<g transform="translate(${n(x)} ${n(y - 19 * s)})"><g class="bandeira">` + (famine ? P(`M0 0q${3 * s} 6 ${1.5 * s} ${13 * s}l${2.5 * s} -1q2 -7 0 -11Z`, c(col)) : P(`M0 0C${6 * s} ${-3 * s} ${10 * s} ${3 * s} ${18 * s} 0L${15 * s} ${4.6 * s}L${18 * s} ${9 * s}C${10 * s} ${12 * s} ${6 * s} ${6 * s} 0 ${9.5 * s}Z`, c(col)) + P(`M0 ${3.4 * s}C${6 * s} ${0.6 * s} ${10 * s} ${6 * s} ${16 * s} ${3 * s}L${15 * s} ${4.6 * s}L${16 * s} ${6 * s}C${10 * s} ${9 * s} ${6 * s} ${3 * s} 0 ${6.2 * s}Z`, c('#e8c25a'))) + '</g></g>'; };
  const BLUE = '#3c639b';

  /* ---- o morro do Salão ---- */
  o += E(600, 330, 260, 18, sh(S.near), 'opacity=".3"');
  o += land(yF, c(S.mid, 0.02), 330, 870, 345);
  /* encosta na sombra e rochas aparentes */
  { let d = 'M600 218'; const side = dir > 0 ? -1 : 1; for (let i = 0; i <= 24; i++) { const x = 600 + side * (100 + i * 7); d += `L${n(x)} ${n(yF(x))}`; } d += side < 0 ? 'L380 345H470C500 310 520 270 548 244Z' : 'L820 345H730C700 310 680 270 652 244Z'; o += P(d, sh(S.mid), 'opacity=".42"'); }
  [[452, 300, 1], [492, 312, 0.8], [706, 306, 1], [752, 312, 0.9], [540, 318, 0.55], [668, 322, 0.6]].forEach(([x, y, s]) => { o += poly([[x - 17 * s, y + 10 * s], [x - 11 * s, y - 7 * s], [x + 1 * s, y - 13 * s], [x + 14 * s, y - 5 * s], [x + 19 * s, y + 10 * s]], lf(S.rock)) + poly([[x + 1 * s, y - 13 * s], [x + 14 * s, y - 5 * s], [x + 19 * s, y + 10 * s], [x + 4 * s, y + 10 * s], [x - 2 * s, y - 1 * s]], rf(S.rock)) + (winter ? poly([[x - 11 * s, y - 7 * s], [x + 1 * s, y - 13 * s], [x + 14 * s, y - 5 * s], [x + 3 * s, y - 7 * s]], c(SNOW)) : ''); });
  /* terreno de baixo */
  o += land(yG, c(S.near));
  for (let i = 0; i < 9; i++) { const x = i * 145, y = 350 + (i % 3) * 14; o += E(x, y, 120, 9, i % 2 ? hi(S.near) : sh(S.near), 'opacity=".16"'); }
  /* rio que desce do lago */
  o += P('M884 276C880 300 900 318 926 336C962 360 984 384 990 420H1086C1066 380 1034 352 990 332C948 314 920 298 922 276Z', winter ? c('#b4cbde') : `url(#${id}-w)`) + L('M884 276C880 300 900 318 926 336C962 360 984 384 990 420M922 276C920 298 948 314 990 332C1034 352 1066 380 1086 420', winter ? c(SNOW) : sh(S.dark), 2, 'opacity=".7"');
  for (let i = 0; i < 12; i++) { const t = i / 12; o += L(`M${n(905 + t * 100 + rnd() * 14)} ${n(290 + t * 124)}h${n(10 + t * 20)}`, mix(sky[2], '#ffffff', 0.5), 1, 'opacity=".45" class="brilha"'); }
  /* estrada */
  const road = P('M588 300C584 318 622 326 618 342C612 362 560 374 566 420H706C684 384 664 366 668 344C670 328 616 318 614 300Z', c(S.road)) + P('M588 300C584 318 622 326 618 342C612 362 560 374 566 420H590C590 380 632 364 634 344C636 328 596 316 600 300Z', sh(S.road), 'opacity=".28"') + P('M668 342C740 344 830 342 906 334L910 341C834 351 744 354 667 352Z', c(S.road), 'opacity=".9"');
  o += road;
  /* ponte de pedra sobre o rio */
  o += P('M888 336Q940 312 992 336V350Q982 350 976 346Q964 328 942 328Q918 328 908 346Q900 350 888 350Z', lf(STONE)) + P('M888 336Q940 312 992 336V340Q940 317 888 341Z', winter ? c(SNOW) : hi(STONE)) + L('M1000 340C1060 342 1130 338 1200 342', c(S.road), 8);

  /* ---- lavouras ---- */
  const field = (pts, kind) => {
    const [a, b, d, e] = pts; const soil = '#8a6644';
    const col = famine ? '#8f7a5a' : winter ? '#dfe7ef' : kind === 'x' ? soil : season === 'spring' ? mix(soil, '#8cc05a', 0.35) : season === 'summer' ? '#e6bb4c' : '#b58a4d';
    let g = poly(pts, c(col)) + ''; const rows = 9;
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let i = 0; i <= rows; i++) { const t = i / rows, p = lerp(a, b, t), q = lerp(e, d, t); const cc = famine ? '#6d5a44' : winter ? '#b3c2d1' : season === 'spring' ? '#79b24a' : season === 'summer' ? '#c08f2e' : '#8a6138'; g += L(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`, kind === 'x' ? sh(soil) : c(cc), season === 'spring' ? 2.6 : 1.7, 'opacity=".8"'); }
    if (season === 'summer' && !famine && kind !== 'x') for (let i = 0; i < 70; i++) { const p = lerp(lerp(a, b, rnd()), lerp(e, d, rnd()), rnd()); g += L(`M${n(p[0])} ${n(p[1])}v-4`, hi('#f0cf6c'), 1.3); }
    if (season === 'autumn' && !famine && kind !== 'x') for (const t of [0.22, 0.52, 0.8]) { const p = lerp(lerp(a, b, t), lerp(e, d, t), 0.55); g += P(`M${n(p[0] - 8)} ${n(p[1] + 3)}q1 -14 8 -15q7 1 8 15Z`, c('#d6a64c')) + P(`M${n(p[0])} ${n(p[1] - 12)}q7 1 8 15h-7Z`, sh('#d6a64c'), 'opacity=".55"'); }
    return g;
  };
  o += field([[228, 334], [392, 332], [372, 354], [186, 356]], 'g') + field([[178, 361], [368, 358], [340, 388], [120, 392]], season === 'summer' ? 'g' : 'x');
  if (size > 1) o += field([[392, 358], [530, 356], [534, 384], [372, 387]], 'g');
  if (famine) { o += L('M300 352v-26M290 336h20', sh('#5b4232'), 2.4) + C(300, 324, 4, c('#b59a68')) + P('M292 337l16 0l3 12h-22Z', sh('#7a5a48')); }

  /* ---- castelo, conforme o porte ---- */
  let castle = '';
  const wallArc = (x) => 266 + 24 * Math.sqrt(Math.max(0, 1 - ((x - 600) / 130) ** 2));
  if (size === 1) {
    castle += house(600, 262, 2.1, { roof: '#9a7a4a', wall: '#a37c55', w: 46, tall: 1.05 }) + banner(566, 226, BLUE, 1.1) + house(522, 280, 1.05, { roof: '#a58850', w: 26, chim: false }) + house(682, 280, 1.05, { roof: '#a58850', w: 26 });
    for (let x = 474; x < 730; x += 9) if (Math.abs(x - 600) > 15) { const y = wallArc(x) + 4; castle += L(`M${x} ${n(y)}v-9`, dir > 0 && x < 600 ? sh('#7a5a3e') : c('#8a6646'), 2); }
    castle += L(`M474 ${n(wallArc(474))}Q530 ${n(wallArc(540) + 1)} 584 ${n(wallArc(584))}M616 ${n(wallArc(616))}Q670 ${n(wallArc(660) + 1)} 728 ${n(wallArc(728))}`, sh('#7a5a3e'), 1.6);
  } else {
    const big = size > 2;
    castle += house(530, 262, 1.15, { roof: '#a8543c', w: 32 });
    if (big) { /* a capela */ castle += tower(676, 264, 15, 40, { roof: '#7a3f38', win: 1 }) + house(696, 268, 1.25, { roof: '#7a3f38', w: 34, tall: 1.2, chim: false, timber: false, wall: '#d8ccb6' }) + L('M676 200v-5', c('#e8c25a'), 1.4) + C(676, 192.5, 2.8, c('#e8c25a')); } else castle += house(680, 266, 1.25, { roof: '#7d6a4a', w: 34 });
    if (big) {
      castle += tower(566, 256, 24, 82, { roof: BLUE, flag: BLUE, win: 3 }) + tower(636, 256, 24, 74, { roof: BLUE, win: 3 }) + tower(601, 254, 42, 112, { flag: BLUE, win: 4 });
      castle += R(556, 214, 90, 46, c(STONE)) + R(dir > 0 ? 556 : 601, 214, 45, 46, sh(STONE), 'opacity=".45"') + crenel(556, 214, 90, 9, c(STONE));
      [574, 592, 610, 628].forEach((x) => { castle += windowAt(x - 2, 226, 4.4, 9, H.lit > 0.3); });
      castle += P('M590 236q11 -8 22 0v24h-22Z', c(BLUE)) + P('M601 240l5 7l-5 9l-5 -9Z', c('#e8c25a'));
    } else castle += tower(640, 258, 26, 74, { roof: BLUE, flag: BLUE, win: 3 }) + house(596, 262, 2, { roof: '#6d5148', wall: STONE, w: 44, tall: 1.35 });
    /* a cerca: paliçada de troncos ou muralha */
    const h = big ? 25 : 17; const pts = []; for (let x = 470; x <= 730; x += 10) pts.push([x, wallArc(x)]);
    if (big) {
      castle += poly([...pts.map(([x, y]) => [x, y - h]), ...pts.slice().reverse().map(([x, y]) => [x, y + 3])], c(STONE));
      castle += poly([...pts.filter(([x]) => (dir > 0 ? x <= 560 : x >= 640)).map(([x, y]) => [x, y - h]), ...pts.filter(([x]) => (dir > 0 ? x <= 560 : x >= 640)).reverse().map(([x, y]) => [x, y + 3])], sh(STONE), 'opacity=".6"');
      pts.forEach(([x, y], i) => { castle += R(x - 3, y - h - 5, 6, 6, i % 2 ? c(STONE) : hi(STONE)) + (winter ? R(x - 3, y - h - 6, 6, 1.8, c(SNOW)) : '') + L(`M${x - 4} ${n(y - 6 - (i % 3) * 6)}h6`, sh(STONE), 0.8, 'opacity=".55"'); });
      castle += tower(470, 272, 20, 40, { roof: BLUE, win: 1 }) + tower(730, 272, 20, 40, { roof: BLUE, win: 1 });
      castle += tower(581, 296, 17, 42, { win: 1 }) + tower(621, 296, 17, 42, { win: 1 }) + R(588, 262, 26, 34, sh(STONE)) + P('M592 297v-17q9 -10 18 0v17Z', siege ? sh('#3a2a24') : glow(0.7) ? '#e79a45' : sh('#241c20')) + (siege ? L('M596 297v-20M601 297v-23M606 297v-20M592 285h18M592 291h18', c('#8a7a6a'), 1) : '');
    } else {
      pts.forEach(([x, y], i) => { if (Math.abs(x - 600) < 14) return; for (let k = 0; k < 2; k++) { const xx = x + k * 5 - 2.5; castle += poly([[xx - 2.4, y + 3], [xx - 2.4, y - h], [xx, y - h - 4], [xx + 2.4, y - h], [xx + 2.4, y + 3]], (i + k) % 2 ? c('#8a6646') : (dir > 0) === (x < 600) ? sh('#8a6646') : hi('#8a6646')); } });
      castle += R(584, 262, 6, 32, sh('#6b4a35')) + R(610, 262, 6, 32, c('#7d5a40')) + R(582, 262, 36, 6, c('#7d5a40'));
      /* torre de vigia de madeira */
      castle += L('M478 276L484 228M502 276L496 228M480 262L500 246M500 262L482 246', c('#7d5a40'), 2.4) + R(478, 214, 24, 13, c('#8a6646')) + poly([[474, 214], [490, 202], [506, 214]], c(winter ? SNOW : '#6d5148'));
    }
    if (siege || glow(0.7)) [505, 545, 655, 695].forEach((x) => { const y = wallArc(x) - h - 6; castle += C(x, y - 3, 14, `url(#${id}-f)`) + `<g class="chama">${P(`M${x - 2} ${n(y)}q-1 -5 2 -8q3 4 2 8Z`, '#ffc862')}</g>`; });
    if (siege) for (let i = 0; i < 13; i++) { const x = 486 + i * 19; if (Math.abs(x - 600) < 24) continue; const y = wallArc(x) - h - 3; castle += C(x, y - 5, 2, c('#d9b48a')) + R(x - 2, y - 4, 4, 6, i % 3 ? c(BLUE) : sh('#8a6646')) + L(`M${x + 3} ${n(y + 1)}V${n(y - 13)}`, c('#c9c2b8'), 0.8); }
  }
  o += castle;

  /* ---- vila ---- */
  const T = '#b08d52', RR = '#a8543c';
  let vila = [[438, 326, 1, T, 28], [742, 326, 1, T, 28]];
  if (size > 1) vila = vila.concat([[482, 334, 1.12, RR, 30], [700, 336, 1.15, RR, 30], [788, 334, 1.05, T, 30], [404, 340, 1.12, RR, 28]]);
  if (size > 2) vila = vila.concat([[548, 338, 1.15, T, 28], [842, 332, 1, RR, 28], [456, 352, 1.32, RR, 32], [738, 356, 1.4, T, 32], [800, 362, 1.42, RR, 36], [364, 330, 0.9, T, 26]]);
  /* serraria e celeiro ficam onde se trabalha */
  o += house(330, 318, 1, { roof: '#7d6048', wall: '#94704e', w: 34 }); o += [0, 1, 2].map((i) => E(300 - i * 7, 319, 3.6, 3.6, c('#b98d5c')) + C(300 - i * 7, 319, 1.6, sh('#b98d5c'))).join('') + E(296.5, 313, 3.6, 3.6, c('#b98d5c'));
  if (size > 1) o += house(212, 326, 1.35, { roof: '#8c4a38', wall: '#b56a4c', w: 36, tall: 1.2, chim: false, timber: false });
  vila.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, r, w], i) => { o += house(x, y, s, { roof: r, w, fire: siege && size > 1 && (i === 3 || i === 8) }); });
  if (size > 2 && !siege) { /* a feira */ [[668, 372, '#b8432f'], [702, 378, '#3c639b'], [522, 374, '#c9952f']].forEach(([x, y, k]) => { o += R(x - 11, y - 9, 22, 9, sh('#6b4a35')) + L(`M${x - 11} ${y}v-17M${x + 11} ${y}v-17`, sh('#5b4232'), 1.4) + [0, 1, 2, 3].map((i) => poly([[x - 14 + i * 7, y - 14], [x - 11 + i * 5.6, y - 21], [x - 5.4 + i * 5.6, y - 21], [x - 7 + i * 7, y - 14]], i % 2 ? c('#efe3cb') : c(k))).join('') + (famine ? '' : C(x - 5, y - 10, 2, c('#d98a3a')) + C(x, y - 10, 2, c('#7aa04a')) + C(x + 5, y - 10, 2, c('#c9563c'))); }); }
  /* árvores da vila */
  [[420, 314, 0.8, 0], [764, 316, 0.8, 1], [866, 326, 1, 2], [350, 346, 1, 3], [1040, 334, 1, 0], [1108, 344, 1.25, 1], [820, 318, 0.7, 3]].forEach(([x, y, s, k]) => { o += leafy(x, y, s, k); });
  [[1160, 352, 1.3], [1132, 336, 1], [170, 340, 1.1], [146, 352, 1.35]].forEach(([x, y, s]) => { o += conifer(x, y, s); });

  /* ---- gente e bichos ---- */
  const folk = (x, y, s, col, tool) => E(x, y, 3 * s, 0.9 * s, sh(S.dark), 'opacity=".35"') + P(`M${n(x - 2.4 * s)} ${n(y)}L${n(x - 1.6 * s)} ${n(y - 7 * s)}Q${n(x)} ${n(y - 8.6 * s)} ${n(x + 1.6 * s)} ${n(y - 7 * s)}L${n(x + 2.4 * s)} ${n(y)}Z`, c(col)) + P(`M${n(x)} ${n(y - 8 * s)}Q${n(x + 1.2 * s)} ${n(y - 8 * s)} ${n(x + 1.6 * s)} ${n(y - 7 * s)}L${n(x + 2.4 * s)} ${n(y)}H${n(x + 0.4 * s)}Z`, dir < 0 ? sh(col) : hi(col), 'opacity=".6"') + C(x, y - 9.6 * s, 1.7 * s, c('#dcb18a')) + P(`M${n(x - 1.9 * s)} ${n(y - 9.8 * s)}q${n(1.9 * s)} ${n(-3.6 * s)} ${n(3.8 * s)} 0Z`, sh(col)) + (tool ? L(`M${n(x + 2.8 * s)} ${n(y)}L${n(x + 3.6 * s)} ${n(y - 13 * s)}`, sh('#6b4a35'), 0.8 * s) : '');
  const cart = (x, y, full) => E(x, y + 5, 20, 2.4, sh(S.dark), 'opacity=".35"') + P(`M${x - 16} ${y - 9}h30l-3 9h-24Z`, c('#8a6240')) + (full ? P(`M${x - 13} ${y - 9}q5 -9 12 -7q9 -4 12 7Z`, c(season === 'winter' ? '#8c6a4a' : '#d6ab52')) : '') + [x - 9, x + 7].map((k) => C(k, y + 1, 5, 'none', `stroke="${sh('#5b4232')}" stroke-width="1.7"`) + L(`M${k - 5} ${y + 1}h10M${k} ${y - 4}v10`, sh('#5b4232'), 0.8)).join('') + L(`M${x + 14} ${y - 6}L${x + 26} ${y - 4}`, sh('#5b4232'), 1.4);
  const ox = (x, y) => P(`M${x} ${y - 10}q8 -3 16 0q4 -2 6 1l-2 5l-4 1v7h-2.4v-5h-9v5h-2.4Z`, c('#7a5542')) + L(`M${x + 20} ${y - 10}q2 -3 4 -2`, c('#e6dcc8'), 1);
  const sheep = (x, y, s) => E(x, y - 4 * s, 5.6 * s, 3.6 * s, c('#f1ece0')) + E(x, y - 2.8 * s, 5 * s, 2.2 * s, sh('#e0d8ca'), 'opacity=".4"') + E(x + 5.4 * s, y - 5 * s, 1.9 * s, 1.5 * s, sh('#4a3f3c')) + L(`M${n(x - 3 * s)} ${n(y - 1.4 * s)}v${n(1.8 * s)}M${n(x + 2.6 * s)} ${n(y - 1.4 * s)}v${n(1.8 * s)}`, sh('#4a3f3c'), 0.9 * s);
  const FK = ['#a8483a', '#4f7a58', '#3c639b', '#b98a3c', '#7a5a7c'];
  if (mood === 'peace') {
    o += cart(690, 398, true) + ox(716, 404) + folk(662, 404, 1.35, FK[2], true);
    [[612, 336, 0.95, 0], [640, 352, 1.1, 3], [586, 372, 1.25, 1], [424, 372, 1.2, 0, 1], [462, 378, 1.25, 3, 1], [262, 346, 0.95, 1, 1], [760, 372, 1.2, 4], [628, 318, 0.8, 2]].slice(0, 3 + size * 2).forEach(([x, y, s, k, t]) => { o += folk(x, y, s, FK[k], t); });
    if (!winter) [[1110, 372, 1.15], [1136, 380, 1.3], [1090, 384, 1.3], [1160, 368, 1.1], [858, 374, 1.1], [880, 384, 1.25], [842, 388, 1.3]].forEach((a) => { o += sheep(...a); });
    o += L('M356 92q4 -4 8 0q4 -4 8 0M380 104q3 -3 6 0q3 -3 6 0M340 110q3 -3 6 0q3 -3 6 0', sh('#4a4a58'), 1.2);
  }
  if (famine) {
    o += `<g transform="rotate(-7 700 398)">${cart(700, 398, false)}</g>`;
    [[628, 334, 0.95, 4], [640, 337, 0.98, 1], [653, 341, 1, 0], [664, 346, 1.05, 3], [600, 390, 1.35, 4]].forEach(([x, y, s, k]) => { o += folk(x, y, s, mix(FK[k], '#6d6258', 0.55)); });
    [[330, 300, 1.3], [352, 316, 1], [282, 322, 1.1], [420, 300, 1], [560, 150, 1.1], [540, 164, 0.9], [250, 372, 1.5], [470, 366, 1.3], [494, 372, 1.3]].forEach(([x, y, s]) => { o += P(`M${x - 8 * s} ${y - 4 * s}Q${x - 3 * s} ${y - 5 * s} ${x} ${y}Q${x + 3 * s} ${y - 6 * s} ${x + 9 * s} ${y - 4 * s}Q${x + 4 * s} ${y - 1 * s} ${x + 1 * s} ${y + 3 * s}Q${x - 3 * s} ${y - 1 * s} ${x - 8 * s} ${y - 4 * s}Z`, sh('#2a2630')); });
  }
  if (siege) {
    const D = '#38303a'; const rim = '#ff9d55';
    const horde = (x, y, s, k) => {
      const m = k % 4; let g = L(`M${n(x + 5 * s)} ${n(y)}L${n(x + 6.5 * s)} ${n(y - 34 * s)}`, sh('#5b4232'), 1.1 * s) + poly([[x + 5.6 * s, y - 33 * s], [x + 6.8 * s, y - 40 * s], [x + 8 * s, y - 33 * s]], c('#aeb0b8'));
      g += P(`M${n(x - 6 * s)} ${n(y)}L${n(x - 5 * s)} ${n(y - 14 * s)}Q${n(x)} ${n(y - 20 * s)} ${n(x + 5 * s)} ${n(y - 14 * s)}L${n(x + 6 * s)} ${n(y)}Z`, sh(m === 1 ? '#5a2f2c' : m === 2 ? '#4a4030' : D));
      g += P(`M${n(x - 3.4 * s)} ${n(y - 17 * s)}Q${n(x - 3.6 * s)} ${n(y - 25 * s)} ${n(x)} ${n(y - 25.5 * s)}Q${n(x + 3.6 * s)} ${n(y - 25 * s)} ${n(x + 3.4 * s)} ${n(y - 17 * s)}Z`, sh('#4c4a55'));
      if (m === 0) g += L(`M${n(x - 3 * s)} ${n(y - 23 * s)}q${n(-4 * s)} ${n(-1 * s)} ${n(-4 * s)} ${n(-6 * s)}M${n(x + 3 * s)} ${n(y - 23 * s)}q${n(4 * s)} ${n(-1 * s)} ${n(4 * s)} ${n(-6 * s)}`, c('#cbbfa8'), 1.4 * s);
      if (m !== 2) g += C(x - 5 * s, y - 9 * s, 5.2 * s, sh(m === 3 ? '#7a3a30' : '#5a4a3a')) + C(x - 5 * s, y - 9 * s, 1.5 * s, c('#a5a0a0')) + C(x - 5 * s, y - 9 * s, 5.2 * s, 'none', `stroke="${sh('#241e24')}" stroke-width="${n(0.9 * s)}"`);
      g += L(`M${n(x + 4.6 * s)} ${n(y - 14.4 * s)}L${n(x + 5.8 * s)} ${n(y - 1 * s)}M${n(x + 3.2 * s)} ${n(y - 18 * s)}Q${n(x + 3.6 * s)} ${n(y - 23 * s)} ${n(x + 1.5 * s)} ${n(y - 25 * s)}`, rim, 1.3 * s, 'opacity=".95"');
      return g;
    };
    const fogo = (x, y, s) => C(x, y - 6 * s, 40 * s, `url(#${id}-f)`) + L(`M${x - 7 * s} ${y}L${x + 7 * s} ${y - 3 * s}M${x - 7 * s} ${y - 3 * s}L${x + 7 * s} ${y}`, sh('#4a3228'), 2.4 * s) + `<g class="chama">` + P(`M${x - 5 * s} ${y - 2 * s}q-2 ${-9 * s} ${4 * s} ${-15 * s}q0 ${5 * s} ${3 * s} ${6 * s}q${4 * s} ${4 * s} ${2 * s} ${9 * s}Z`, '#f4762e') + P(`M${x - 2 * s} ${y - 2 * s}q0 ${-5 * s} ${2.4 * s} ${-8 * s}q${3 * s} ${4 * s} ${1.6 * s} ${8 * s}Z`, '#ffd878') + '</g>';
    const std = (x, y, s) => L(`M${x} ${y}V${y - 58 * s}M${x - 9 * s} ${y - 56 * s}H${x + 9 * s}`, sh('#4a3228'), 1.8 * s) + `<g transform="translate(${x} ${n(y - 56 * s)})"><g class="bandeira">${P(`M${-9 * s} 0H${9 * s}V${24 * s}L${4.5 * s} ${19 * s}L0 ${27 * s}L${-4.5 * s} ${19 * s}L${-9 * s} ${24 * s}Z`, c('#a92c22'))}${P(`M${-5 * s} ${7 * s}L0 ${4 * s}L${5 * s} ${7 * s}L${3 * s} ${13 * s}L0 ${17 * s}L${-3 * s} ${13 * s}Z`, sh('#1f181c'))}${C(-2 * s, 9 * s, 0.9 * s, '#ffb25a')}${C(2 * s, 9 * s, 0.9 * s, '#ffb25a')}</g></g>`;
    /* catapulta e torre de assalto */
    const cata = (x, y, s) => L(`M${x - 22 * s} ${y}L${x + 20 * s} ${y - 4 * s}M${x - 12 * s} ${y - 2 * s}L${x} ${y - 24 * s}L${x + 11 * s} ${y - 3 * s}`, sh('#6b4a35'), 4 * s) + L(`M${x + 14 * s} ${y - 8 * s}L${x - 18 * s} ${y - 42 * s}`, c('#7a563c'), 3.2 * s) + P(`M${x - 24 * s} ${y - 42 * s}q${2 * s} ${8 * s} ${9 * s} ${4 * s}l${-2 * s} ${-6 * s}Z`, sh('#4a3228')) + [x - 16 * s, x + 14 * s].map((k) => C(k, y, 6 * s, sh('#5b4232')) + C(k, y, 2 * s, c('#8a6646'))).join('');
    o += [0.0].map(() => { let g = ''; for (let i = 0; i < 46; i++) { const x = 250 + i * 15.4 + (i % 3) * 3; if (x > 895 && x < 985) continue; g += horde(x, 366 + (i % 4) * 2.2, 0.56, i); } return g; }).join('');
    o += cata(300, 386, 1) + fogo(560, 384, 0.7) + std(430, 384, 0.7) + std(790, 386, 0.72);
    /* torre de assalto */
    o += poly([[838, 396], [844, 322], [872, 322], [878, 396]], sh('#6b4a35')) + poly([[858, 396], [858, 322], [872, 322], [878, 396]], c('#7a563c')) + L('M841 372h34M842 348h31M845 372l28 -24M873 372l-28 -24', sh('#3f2b22'), 1.6) + crenel(842, 322, 32, 4, c('#7a563c')) + C(846, 398, 6, sh('#3f2b22')) + C(870, 398, 6, sh('#3f2b22'));
    for (let i = 0; i < 27; i++) { const x = 214 + i * 27 + (i % 2) * 7; if (x > 822 && x < 890) continue; o += horde(x, 392 + (i % 3) * 3, 0.92, i + 1); }
    o += fogo(745, 402, 0.95) + fogo(386, 400, 0.85) + fogo(262, 396, 0.8);
    o += `<g class="voo">${L('M330 340Q430 170 560 214', '#ffb25a', 1.6, 'opacity=".5" stroke-dasharray="2 5"') + C(560, 214, 17, `url(#${id}-f)`) + C(560, 214, 4, '#ffd07a')}</g>`;
    for (let i = 0; i < 11; i++) { const x = 400 + i * 34, y = 226 + ((i * 37) % 60); o += L(`M${x} ${y}l${x < 600 ? 9 : -9} -6`, c('#d8cfc4'), 1); }
    o += R(0, 200, 1200, 220, '#7a2412', 'opacity=".07"');
  }

  /* ---- primeiro plano ---- */
  const yH = (x) => 404 + 6 * Math.sin(x / 120 + 2) - 26 * bump(x, 40, 120) - 20 * bump(x, 1180, 110);
  o += land(yH, sh(S.dark)) + land((x) => yH(x) + 4, c(S.dark));
  if (!winter) for (let i = 0; i < 130; i++) { const x = rnd() * 1200, y = yH(x) + 2 + rnd() * 5, hh = 5 + rnd() * 7; o += L(`M${n(x)} ${n(y)}q${n(-1 + rnd() * 2)} ${n(-hh * 0.6)} ${n(-3 + rnd() * 6)} ${n(-hh)}`, i % 3 ? c(S.dark) : hi(S.near), 1.3); }
  if (season === 'spring' && !famine) for (let i = 0; i < 46; i++) { const x = rnd() * 1200, y = yH(x) - 2 + rnd() * 10; o += C(x, y, 1.5 + rnd(), c(['#fbeef2', '#f4d35e', '#e79ab2'][i % 3])); }
  /* cerca */
  let cerca = ''; for (let x = 196; x < 560; x += 34) { const y = yH(x) + 5; cerca += R(x - 2, y - 19, 4.4, 21, c('#7a5a40')) + R(x - 2, y - 19, 1.8, 21, sh('#7a5a40')) + (winter ? R(x - 2.8, y - 21, 6, 2.6, c(SNOW)) : ''); if (x + 34 < 560) { const y2 = yH(x + 34) + 5; cerca += L(`M${x} ${n(y - 13)}L${x + 34} ${n(y2 - 13)}M${x} ${n(y - 6)}L${x + 34} ${n(y2 - 6)}`, c('#8a6a4c'), 2.4) + (winter ? L(`M${x + 3} ${n(y - 14.8)}L${x + 31} ${n(y2 - 14.8)}`, c(SNOW), 1.5) : ''); } }
  if (!siege) o += cerca;
  o += conifer(1176, 400, 3.3) + conifer(1128, 404, 2.3) + leafy(64, 398, 4.6, season === 'spring' ? 1 : 2) + leafy(150, 404, 2, 0);
  o += R(0, 330, 1200, 90, `url(#${id}-v)`);
  /* o que cai do céu */
  const fall = (k, r, col, cls, op) => { let g = ''; const q = rng(77 + k); for (let i = 0; i < k; i++) { const x = n(q() * 1200), y = n(q() * 420), s = r * (0.6 + q() * 0.8); const one = (yy) => (cls === 'neve' ? C(x, yy, s, col) : E(x, yy, s * 1.3, s * 0.7, col, `transform="rotate(${n(q() * 180)} ${x} ${yy})"`)); g += one(y) + one(y - 420); } return `<g class="${cls}" opacity="${op}">${g}</g>`; };
  if (winter) o += fall(110, 1.5, '#ffffff', 'neve', hour === 'dia' ? 0.95 : 0.75) + fall(40, 2.5, '#ffffff', 'neve lenta', 0.6);
  else if (season === 'spring' && !famine && !siege) o += fall(26, 2.2, c('#f3bfce'), 'petala', 0.85);
  else if (season === 'autumn' && !siege) o += fall(24, 2.6, c('#d9782d'), 'petala', 0.85);
  return defs + o;
}
