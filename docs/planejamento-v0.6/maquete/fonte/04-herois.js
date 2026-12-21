/* Retratos montados por peças: a classe veste, o traço marca, a semente do nome dá o rosto. */
const PELE = ['#f0cba6', '#e2b088', '#c98f64', '#a06a45', '#75492f'];
const CABELO = ['#2b2226', '#5b3a26', '#8a5a30', '#c28a3e', '#9c3f22', '#b9b3aa'];
const FUNDO = { warrior: ['#7a2f2a', '#a94a38'], archer: ['#2f4f3a', '#4f7a52'], mage: ['#2c3560', '#4c5b98'], cleric: ['#8a6426', '#c39a45'] };
function retrato({ nome, classe, tracos = [], fem = false, idade = 0, semente = 1, estado = '' }, id) {
  const q = rng(semente * 7919 + 13), pele = PELE[Math.floor(q() * PELE.length)], olho = ['#4a6b52', '#4d6f8f', '#5b3f2a', '#6f6a45'][Math.floor(q() * 4)];
  const vet = tracos.includes('Veterano'); const cab = vet ? '#aaa49c' : CABELO[Math.floor(q() * 5)];
  const largo = 0.94 + q() * 0.12 + (fem ? -0.05 : 0), barba = fem ? 0 : Math.floor(q() * 4), corte = Math.floor(q() * 3);
  const S = (c, t = 0.4) => mix(c, '#2a2348', t), H = (c, t = 0.3) => mix(c, '#fff1cf', t);
  const [f1, f2] = FUNDO[classe]; let o = '';
  o += `<defs><clipPath id="${id}-c"><path d="M60 32C80 32 81 48 80 60C79 76 69 87 60 87C51 87 41 76 40 60C39 48 40 32 60 32Z"/></clipPath><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient></defs>`;
  o += R(0, 0, 120, 150, `url(#${id}-g)`);
  /* fundo tecido, um motivo por classe */
  for (let y = 0; y < 7; y++) for (let x = 0; x < 6; x++) { const X = x * 24 + (y % 2 ? 12 : 0), Y = y * 20 + 6; const m = { warrior: `M${X} ${Y - 5}l4 5l-4 5l-4 -5Z`, archer: `M${X} ${Y - 5}q5 5 0 10q-5 -5 0 -10Z`, mage: `M${X} ${Y - 5}l1.4 3.6l3.6 1.4l-3.6 1.4l-1.4 3.6l-1.4 -3.6l-3.6 -1.4l3.6 -1.4Z`, cleric: `M${X} ${Y - 5}l1.5 3.4l3.5 1.6l-3.5 1.6l-1.5 3.4l-1.5 -3.4l-3.5 -1.6l3.5 -1.6Z` }[classe]; o += P(m, H(f2, 0.35), 'opacity=".26"'); }
  o += C(60, 58, 44, H(f2, 0.5), 'opacity=".2"');
  const face = (g) => `<g transform="translate(60 60) scale(${n(largo * 100) / 100} 1) translate(-60 -60)">${g}</g>`;
  /* escudo às costas */
  if (tracos.includes('Prudente')) o += `<g transform="rotate(14 96 104)">${P('M74 74Q94 66 114 74V104Q112 126 94 136Q76 126 74 104Z', '#6d5138')}${P('M78 78Q94 72 110 78V103Q108 121 94 130Q80 121 78 103Z', '#3c639b')}${P('M94 74.5Q103 74 110 78V103Q108 121 94 130Z', '#2f4f80')}${P('M78 96H110V104H78Z', '#e0bb58')}</g>`;
  if (classe === 'archer') o += L('M20 150Q6 104 30 58', '#6b4a2c', 4) + L('M20 150L30 58', '#e9dfc8', 0.8) + [0, 1, 2].map((i) => L(`M${92 + i * 6} 108L${96 + i * 7} 74`, '#8a6a48', 2) + P(`M${93 + i * 7} 82l3 -14l3.6 1l0 13Z`, ['#d9d2c2', '#b8493a', '#d9d2c2'][i])).join('');
  if (classe === 'mage') o += L('M100 150V42', '#6b4a35', 4.4) + L('M100 42q-10 -2 -9 -12q1 -9 11 -9q9 1 8 9q-1 6 -7 5', '#6b4a35', 3.8) + C(101, 30, 11, '#9fe0ee', 'opacity=".28"') + C(101, 30, 4.4, '#c9f4f4');
  /* cabelo de trás */
  const longo = fem || (classe === 'mage');
  if (longo && classe !== 'cleric' && classe !== 'archer') o += face(P('M60 26C88 26 88 50 87 70C88 92 92 102 86 112H34C28 102 32 92 33 70C32 50 32 26 60 26Z', S(cab, 0.45)));
  /* corpo */
  const ombro = 'M8 150C9 122 26 110 46 104L52 98H68L74 104C94 110 111 122 112 150Z';
  const roupa = { warrior: '#8f949e', archer: '#5b7a4c', mage: '#474f8c', cleric: '#e4dac4' }[classe];
  o += P(ombro, roupa) + P('M60 98H68L74 104C94 110 111 122 112 150H60Z', S(roupa, 0.36));
  o += P('M50 78H70V100Q60 110 50 100Z', S(pele, 0.32));
  if (classe === 'warrior') {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) { const X = 12 + x * 8 + (y % 2 ? 4 : 0), Y = 112 + y * 8; if (Math.abs(X - 60) * 0.42 > Y - 96) continue; o += L(`M${X - 3.6} ${Y}q3.6 4.4 7.2 0`, X > 60 ? '#555a68' : '#c3c7ce', 1.1, 'opacity=".75"'); }
    o += P('M36 150L40 112Q60 122 80 112L84 150Z', '#a33b2e') + P('M60 117Q71 116.6 80 112L84 150H60Z', '#7a2b2a') + P('M44 102Q60 114 76 102L80 112Q60 124 40 112Z', '#7d828d') + P('M60 109Q69 108 76 102L80 112Q70 118 60 118.6Z', '#565b69');
  } else if (classe === 'archer') { o += P('M38 107L60 124L82 107L88 112L60 138L32 112Z', '#8a5a34') + P('M60 124L82 107L88 112L60 138Z', '#65402a') + L('M30 150L74 106', '#6b4327', 5) + R(49, 124, 7, 6, '#d9b25f', 'transform="rotate(-45 52 127)"'); }
  else if (classe === 'mage') { o += P('M34 150L48 101L60 118L72 101L86 150Z', '#6a72b4') + P('M60 118L72 101L86 150H60Z', '#474f8c') + L('M48 101L60 118L72 101', '#e0bb58', 2.4) + [[28, 128], [22, 142], [94, 130], [99, 144]].map(([x, y]) => P(`M${x} ${y - 4}l1.2 2.8l2.8 1.2l-2.8 1.2l-1.2 2.8l-1.2 -2.8l-2.8 -1.2l2.8 -1.2Z`, '#e0bb58')).join(''); }
  else { o += P('M47 103L52 150H68L73 103L60 112Z', '#b98a34') + P('M60 112L73 103L68 150H60Z', '#8c6628') + C(60, 128, 4.4, '#fff1cf') + L('M60 119.5v3M60 133.5v3M51.5 128h3M65.5 128h3M54 122l2 2M66 122l-2 2M54 134l2 -2M66 134l-2 -2', '#fff1cf', 1.8); }
  /* cabeça */
  let f = E(39.6, 61, 3.4, 5.4, S(pele, 0.12)) + E(80.4, 61, 3.4, 5.4, S(pele, 0.4));
  f += P('M60 32C80 32 81 48 80 60C79 76 69 87 60 87C51 87 41 76 40 60C39 48 40 32 60 32Z', pele);
  let d = P('M62 30L62 50C66 54 67 60 67.5 66L63 69.5L64 74L61.5 78L63 90H84V30Z', S(pele, 0.42), 'opacity=".52"');
  d += E(48, 68, 5, 3.2, '#d9694f', 'opacity=".22"') + P('M44 46Q52 40 58 46L56 50Q50 46 45 51Z', H(pele, 0.4), 'opacity=".5"');
  if (barba) { const b = cab; d += P(barba === 1 ? 'M39 60Q42 72 50 72Q60 67 70 72Q78 72 81 60V92H39Z' : barba === 2 ? 'M49 75.6Q53 71 60 72.6Q67 71 71 75.6Q71.6 88 60 92Q48.4 88 49 75.6ZM53.4 77.6Q60 82.4 66.6 77.6Q60 75 53.4 77.6Z' : 'M39 62Q44 76 52 75Q60 71 68 75Q76 76 81 62V92H39Z', b, barba === 3 ? 'opacity=".55"' : 'fill-rule="evenodd"') + (barba === 2 ? '' : P('M61 69.6Q71 68 81 60V92H61Z', S(b, 0.5), 'opacity=".5"')); }
  f += `<g clip-path="url(#${id}-c)">${d}</g>`;
  if (barba === 1) f += P('M41 70Q44 92 60 101Q76 92 79 70Q74 84 60 85Q46 84 41 70Z', cab) + P('M60 85Q74 84 79 70Q76 92 60 101Z', S(cab, 0.45)) + L('M50 88q3 5 7 7M66 90q-2 4 -4 6', H(cab, 0.25), 1);
  /* olhos, sobrancelhas, nariz e boca */
  const bravo = tracos.includes('Corajoso') ? 1.8 : tracos.includes('Devoto') ? -1.4 : 0;
  const eye = (x, m) => P(`M${x - 5.4} 59.6Q${x} 54.6 ${x + 5.4} 59.4Q${x} 63 ${x - 5.4} 59.6Z`, m ? '#d8d0cc' : '#fbf6ee') + C(x + 0.4, 59.1, 2.5, olho) + C(x + 0.4, 59.1, 1.2, '#1c1620') + C(x - 0.5, 58.2, 0.7, '#ffffff') + L(`M${x - 5.8} 59.8Q${x} 54 ${x + 5.8} 59.4`, fem ? '#2a1c22' : S(pele, 0.72), fem ? 1.9 : 1.5);
  f += eye(50, 0) + eye(70, 1);
  const bc = S(cab, vet ? 0.18 : 0.35), bw = fem ? 1.9 : 3;
  f += L(`M43.6 ${53.4 - bravo * 0.6}Q49 ${50.4 - bravo * 0.2} 56 ${53 + bravo}`, bc, bw) + L(`M64 ${53 + bravo}Q71 ${50.4 - bravo * 0.2} 76.4 ${53.4 - bravo * 0.6}`, bc, bw);
  f += L('M58.4 58C57.6 63 56.4 66.6 56 68.6Q58.6 71 62.4 69.8', S(pele, 0.5), 1.4);
  const sorri = tracos.includes('Carismático') || tracos.includes('Leal') ? 1.6 : tracos.includes('Ganancioso') ? 1 : 0;
  f += fem ? P(`M53.6 ${76.4 - sorri * 0.4}Q57.4 74.2 60 75.4Q62.6 74.2 66.4 ${76.4 - sorri * 0.4}Q60 ${80.6 + sorri} 53.6 ${76.4 - sorri * 0.4}Z`, mix(pele, '#a8323a', 0.5)) + L(`M53.8 76.4Q60 ${77.6 + sorri} 66.2 76.4`, S(pele, 0.65), 0.9) : L(`M53.4 ${77 - sorri}Q60 ${77.6 + sorri} 66.8 ${76.8 - sorri}`, S(mix(pele, '#8f3a34', 0.4), 0.45), 1.8) + L('M57 80.4Q60 81.2 63 80.2', S(pele, 0.3), 1);
  if (barba === 1 || barba === 2) f += P('M50 74.6Q55 70.4 60 72.8Q65 70.4 70 74.6Q65 75.4 60 74.8Q55 75.4 50 74.6Z', cab);
  if (vet) f += L('M46.4 46L51.6 53M53 63L55 68', '#f3d3c4', 1.7) + L('M47.4 45.6L52.6 52.6', S(pele, 0.5), 0.8) + L('M42.6 63l3 1.4M42.8 65.4l2.6 .6', S(pele, 0.4), 0.8);
  /* cabelo da frente ou o que cobre a cabeça */
  if (classe === 'warrior') {
    if (tracos.includes('Corajoso')) f += P('M58 14Q50 2 32 6Q20 10 19 26Q27 18 37 20Q27 24 27 34Q41 22 58 22Z', '#c13c2d') + P('M58 18Q44 12 30 16Q41 17 58 22Z', '#8a2a2a');
    f += P('M36.6 54Q34 14 60 12Q86 14 83.4 54Q78 48 76 44H44Q42 48 36.6 54Z', '#a9aeb8') + P('M60 12Q86 14 83.4 54Q78 48 76 44H60Z', '#6c7180') + P('M41 24Q48 15 57 15Q47 22 44 38L39 40Q38 31 41 24Z', '#dfe3e8', 'opacity=".8"');
    f += P('M35.6 46Q60 36 84.4 46L83.6 52Q74 47.4 63.4 46.6L62.6 66Q60 69 57.4 66L56.6 46.6Q46 47.4 36.4 52Z', '#c39a45') + P('M60 41.4Q74 41.6 84.4 46L83.6 52Q74 47.4 63.4 46.6L62.6 66Q61.4 67.4 60 67.4Z', '#8c6628') + [42, 50, 70, 78].map((x) => C(x, 45.4 + Math.abs(x - 60) * -0.02 + (Math.abs(x - 60) > 14 ? 1 : 0), 1.1, '#fff1cf')).join('');
    f += P('M36.8 50L45 47.6Q43 64 46 78L40 74Q36 64 36.8 50Z', '#9399a4') + P('M83.2 50L75 47.6Q77 64 74 78L80 74Q84 64 83.2 50Z', '#5d6271');
  } else if (classe === 'archer') {
    f += P('M41 58Q41 38 60 36Q79 38 79 58Q74 48 68 44Q58 52 46 50Q42 53 41 58Z', cab) + P('M68 44Q74 48 79 58Q79 38 60 36Q64 40 68 44Z', S(cab, 0.4));
    f += P('M60 14C88 16 92 44 89 70Q88 92 74 104L70 96Q82 82 81 60Q80 38 60 36Q40 38 39 60Q38 82 50 96L46 104Q32 92 31 70C28 44 32 16 60 14Z', '#4f7046') + P('M60 14C88 16 92 44 89 70Q88 92 74 104L70 96Q82 82 81 60Q80 38 60 36Z', '#33503a') + P('M40 26Q48 18 58 18Q44 28 37 46Q34 58 35 68Q32 40 40 26Z', '#7a9a62', 'opacity=".8"') + L('M60 36Q40 38 39 60Q38 82 50 96M60 36Q80 38 81 60Q82 82 70 96', '#2a3a2c', 1.2);
    if (tracos.includes('Rastreador')) f += P('M80 34Q96 22 102 4Q86 8 78 20Q75 27 77 36Z', '#d9b25f') + L('M77 38Q86 22 101 5', '#6b4327', 1.2) + L('M84 26l-4 -3M89 20l-4 -3M88 24l4 1', '#8c6628', 1);
  } else if (classe === 'mage') {
    f += P('M38.6 62Q36 32 60 28Q84 32 81.4 62Q80 50 72 43Q64 39 60 39Q54 39 48 44Q40 50 38.6 62Z', cab) + P('M60 28Q84 32 81.4 62Q80 50 72 43Q64 39 60 39Z', S(cab, 0.42)) + L('M46 38Q52 32 58 31', H(cab, 0.45), 1.6);
    f += L('M39.4 48Q60 40 80.6 48', '#e0bb58', 2.4) + P('M60 39.4l3.6 5l-3.6 5l-3.6 -5Z', '#8fdce8') + P('M60 39.4l3.6 5l-3.6 5Z', '#4d9ab4');
  } else {
    f += P('M60 20C86 22 88 46 86 70Q86 90 76 102L68 96Q80 80 80 60Q79 42 60 41Q41 42 40 60Q40 80 52 96L44 102Q34 90 34 70C32 46 34 22 60 20Z', '#f1ead9') + P('M60 20C86 22 88 46 86 70Q86 90 76 102L68 96Q80 80 80 60Q79 42 60 41Z', '#b8ad9c') + L('M42 32Q50 25 58 24M37 46Q36 60 38 74', '#ffffff', 1.4) + P('M40 40Q60 30 80 40L81 47Q60 38 39 47Z', '#b98a34') + P('M60 34.8Q71 35 80 40L81 47Q71 42.6 60 42.4Z', '#8c6628');
  }
  if (tracos.includes('Ganancioso')) f += L('M44 98Q60 116 76 98', '#e6c25a', 3) + C(60, 108, 5.4, '#e6c25a') + C(60, 108, 3.2, '#b98a34') + C(79.6, 68, 2, '#e6c25a');
  o += face(f);
  if (tracos.includes('Leal')) o += `<g transform="translate(29 112) scale(.23)">${brasaoCorpo()}</g>`;
  if (tracos.includes('Devoto')) o += L('M46 104Q60 128 74 104', '#8c6628', 1.4) ;
  if (estado === 'ferido') o += face(P('M38 44L82 36L83 43L39 52Z', '#f4eee0') + P('M60 40L82 36L83 43L60 47.6Z', '#c6bcae') + E(50, 46.4, 3.4, 2.4, '#b23a30', 'opacity=".8"'));
  return `<svg viewBox="0 0 120 150" class="arte retrato" role="img" aria-label="Retrato de exemplo: ${nome}">${o}</svg>`;
}
/* Brasão do feudo: campo, peça e chefe saem do nome; aqui, Pedra Alta. */
function brasaoCorpo() {
  const d = 'M6 6Q50 -4 94 6V54Q92 92 50 114Q8 92 6 54Z';
  return P(d, '#e0bb58') + P('M12 11Q50 3 88 11V54Q86 87 50 107Q14 87 12 54Z', '#355c93') + P('M50 7Q70 7 88 11V54Q86 87 50 107Z', '#294a7a') + P('M12 11Q50 3 88 11V33Q50 25 12 33Z', '#e8c768') + P('M50 7Q70 7 88 11V33Q70 29 50 29Z', '#c49a40') + [28, 50, 72].map((x, i) => P(`M${x} ${i === 1 ? 11 : 13}l2.2 4.6l5 .6l-3.7 3.4l1 5l-4.5 -2.5l-4.5 2.5l1 -5l-3.7 -3.4l5 -.6Z`, '#a5382c')).join('') + P('M22 84Q50 62 78 84Q68 98 50 107Q32 98 22 84Z', '#7fa05a') + P('M50 73Q66 75 78 84Q68 98 50 107Z', '#5a7c45') + P('M36 80V52H33V42H39V46H45V42H55V46H61V42H67V52H64V80Q50 73 36 80Z', '#efe6d2') + P('M50 42H55V46H61V42H67V52H64V80Q57 76 50 75.6Z', '#b9ad98') + P('M44 77V67Q50 59 56 67V77Q50 74.6 44 77Z', '#2a2f48') + R(42, 54, 3.4, 7, '#2a2f48') + R(55, 54, 3.4, 7, '#2a2f48');
}
const brasao = () => `<svg viewBox="0 0 100 118" class="arte brasao" role="img" aria-label="Brasão do feudo, de exemplo">${brasaoCorpo()}</svg>`;
