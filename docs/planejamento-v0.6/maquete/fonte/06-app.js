const ic = (k) => ICONES[k];
const st = { theme: matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark', season: 'spring', hour: 'entardecer', mood: 'peace', size: 3, mode: 'normal', motion: 'on', tab: 'feudo', hex: '1,-1', semente: 0 };
new URLSearchParams(location.hash.slice(1)).forEach((v, k) => { if (k in st) st[k] = k === 'size' ? +v : v; });
const NS = { spring: 'Primavera', summer: 'Verão', autumn: 'Outono', winter: 'Inverno' };
const NH = { amanhecer: 'ao amanhecer', dia: 'de dia', entardecer: 'ao entardecer', noite: 'à noite' };
const porte = () => ({ 1: { d: 1, s: 1, g: 5, h: 10 }, 2: { d: 1, s: 3, g: 18, h: 25 }, 3: { d: 6, s: 6, g: 46, h: 60 } })[st.size];

function feudo() {
  const p = porte(), f = st.mood === 'famine', c = st.mood === 'siege';
  const legenda = `Pedra Alta, ${NS[st.season].toLowerCase()}, ${NH[st.hour]}. ${c ? 'A Horda acampa diante dos portões.' : f ? 'As lavouras secaram e há fila no celeiro.' : 'O feudo está em paz.'}`;
  $('#p-feudo').innerHTML = `
  <div class="vista"><svg viewBox="0 10 1200 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${legenda}">${panorama({ season: st.season, hour: st.hour, mood: st.mood, size: st.size })}</svg></div>
  <header class="senhorio">${brasao()}<div>
    <div class="linha-nome"><h1>Pedra Alta</h1><p>Salão Nv${p.s}, ${NS[st.season].toLowerCase()}, dia ${p.d} <span class="muted">(próximo dia em 19:19)</span></p></div>
    <p>Aldeões ${p.g}. Habitação ${p.g}/${p.h}. ${f ? 'Moral 22 (Inquieto).' : c ? 'Moral 61 (Contente).' : 'Moral 58 (Contente).'}</p>
  </div></header>
  ${f || c ? `<p class="aviso">${ic(c ? 'shield' : 'package')}<span>${c ? '<b>Cerco: a primeira onda recuou.</b> A segunda ataca em 01:29:59 (exemplo).' : '<b>Falta comida.</b> O consumo passa da produção; ponha mais gente na Fazenda.'}</span></p>` : ''}
  <div class="colunas"><section><h2>Recursos</h2><table><thead><tr><th>Recurso</th><th>Estoque</th><th>Limite</th><th>Por hora</th></tr></thead><tbody>
    ${[['Comida', f ? 0 : 312, 500, f ? '−14,2' : '+52,7'], ['Madeira', 251, 500, '+73,7'], ['Pedra', 125, 500, '+30,7'], ['Ouro', 240, 'sem limite', '+4,0'], ['Ferro', 18, 500, '+1,5']].map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}
  </tbody></table></section>
  <section><h2>Construções</h2>
    <div class="obra">${mini('serraria')}<div><b>Serraria Nv2</b><p class="muted">Pronta em 01:00</p><div class="barra"><i></i></div></div><button class="bt sec">Cancelar</button></div>
    <div class="obra">${mini('fazenda')}<div><b>Fazenda Nv2</b><p class="muted">80 madeira, 40 ouro</p></div><button class="bt">Melhorar</button></div>
    <div class="obra">${mini('torre')}<div><b>Torre de Vigia Nv1</b><p class="muted">120 madeira, 60 pedra</p></div><button class="bt">Construir</button></div>
  </section></div>`;
}
const IMAPA = { home: 'home', fields: 'dash', forest: 'chevron-up', hills: 'triangle-up', lake: 'pulse', swamp: 'cloud', ruins: 'library', ironVein: 'ruby', sanctuary: 'sparkle', den: 'target', camp: 'target' };
function pMapa() {
  const d = MAPA[st.hex], T = TERR[st.theme];
  const texto = !d ? 'Ninguém do feudo chegou até aqui.' : d[1] === 'sighted' ? 'Visto de longe pelos vigias. Uma expedição confirma o que há aqui.' : d[1] === 'claimed' ? (d[3] ? 'Posto avançado ativo. Extrai ferro para o feudo.' : 'A sede do feudo.') : 'Explorado. O caminho é conhecido.';
  const am = (k, sk, v) => `${poly(hexPts(31), sk ? T.paper : k === 'camp' ? T.hills : k === 'den' ? T.ironVein : T[k])}${glyph(k, T, sk, v)}`;
  $('#p-mapa').innerHTML = `<h2>O reino em volta de Pedra Alta</h2><div class="mapa-grade"><div><div class="arte">${mapa(st.theme, st.hex)}</div><p class="so-discreto muted">No modo discreto o mapa volta à grade de hoje, com ícones simples e sem pintura. A lista de lugares fica na barra lateral.</p></div>
  <aside class="ficha">${d ? `<svg class="arte amostra" viewBox="-33 -34 66 68" aria-hidden="true">${am(d[0], d[1] === 'sighted', 4)}${d[3] ? post(T) : ''}</svg>` : ''}<h3>${d ? d[2] : 'Território desconhecido'}</h3>${d ? `<p class="muted">${NOME[d[0]]}</p>` : ''}<p>${texto}</p>${d && d[1] === 'explored' ? '<button class="bt">Enviar expedição</button>' : ''}
  <ul class="legenda arte"><li><svg viewBox="-33 -34 66 68">${am('forest', false, 3)}</svg>Pintado: explorado</li><li><svg viewBox="-33 -34 66 68">${am('forest', true, 3)}</svg>Só no traço: avistado</li><li><svg viewBox="-33 -34 66 68">${poly(hexPts(31), T.fog)}${L('M-15 -4q4 -6 9 -2q5 -6 10 0q6 -2 6 4M-11 9q4 -5 8 -1q5 -5 9 1', T.fogLine, 1.6)}</svg>Névoa: desconhecido</li></ul></aside></div>`;
}
const canto = (k) => `<svg class="canto ${k} arte" viewBox="0 0 58 58" aria-hidden="true">${L('M6 50C6 24 24 6 50 6', 'var(--filete)', 1.3)}${L('M6 34C12 34 16 30 15 24C14 19 8 20 9 24M34 6C34 12 30 16 24 15C19 14 20 8 24 9', 'var(--filete)', 1.3)}${P('M8 8Q20 8 22 22Q8 20 8 8Z', '#b8352a')}${P('M8 8Q20 8 22 22Z', '#8b211c')}${P('M30 14q6 -5 11 -1q-4 6 -11 1ZM14 30q-5 6 -1 11q6 -4 1 -11Z', '#5d8150')}${C(48, 11, 1.8, 'var(--filete)')}${C(11, 48, 1.8, 'var(--filete)')}</svg>`;
function conselho() {
  $('#p-conselho').innerHTML = `<article class="carta">${['a', 'b', 'c', 'd'].map(canto).join('')}<div class="carta-corpo"><div class="so-normal">${cenaPortao()}</div><div>
   <p class="prazo">${lacre()}<span>Carta de exemplo<br><b>O conselho decide sozinho em 1 h 12 min</b></span></p>
   <h2>Uma luz diante do portão</h2><p class="texto">Alguém atravessou a neve com uma lanterna e pede para entrar. Traz um embrulho às costas e não diz o que há dentro. A sentinela quer saber se levanta a grade ou se espera o amanhecer.</p>
   <div class="opcoes"><div><button class="bt">Abrir o portão</button><p>Custa 20 de comida (exemplo).</p><p class="muted"><em>Quem anda de noite costuma ter motivo.</em></p></div><div><button class="bt sec">Esperar o amanhecer</button><p>Não custa nada.</p><p class="muted"><em>A neve cobre as pegadas, e a pergunta fica.</em></p></div></div></div></div></article>`;
}
const EQUIPE = [
  { nome: 'Aldren', classe: 'warrior', cl: 'Guerreiro', tracos: ['Corajoso', 'Veterano'], semente: 12, nv: 6, xp: 70, estado: '', onde: 'No feudo, comanda a ala central' },
  { nome: 'Ysolt', classe: 'archer', cl: 'Arqueiro', fem: true, tracos: ['Rastreador'], semente: 3, nv: 4, xp: 35, onde: 'Em expedição, volta em 42 min' },
  { nome: 'Merion', classe: 'mage', cl: 'Mago', tracos: ['Prudente', 'Ganancioso'], semente: 21, nv: 3, xp: 55, onde: 'No feudo' },
  { nome: 'Catrin', classe: 'cleric', cl: 'Clérigo', fem: true, tracos: ['Devoto', 'Leal'], semente: 8, nv: 5, xp: 15, estado: 'ferido', onde: 'Em recuperação por 3 h' },
];
function guilda() {
  $('#p-guilda').innerHTML = `<div class="cab"><h2>Equipe</h2><button class="bt sec so-normal" id="outros">Sortear outros rostos</button></div><div class="herois">${EQUIPE.map((h, i) => `<article class="heroi">${retrato({ ...h, semente: h.semente + st.semente * 17 }, 'r' + i)}<div><h3>${h.nome}</h3><p>${h.cl} Nv${h.nv}. ${h.tracos.join(', ')}</p><p class="muted">${h.onde}</p><div class="xp"><i style="width:${h.xp}%"></i></div></div></article>`).join('')}</div>`;
  $('#outros').onclick = () => { st.semente++; guilda(); $('#outros').focus(); };
}
const LISTA = [['inverno', 'gelo', 1, 'Primeiro Inverno', 'Sobreviver ao Cerco do Inverno.'], ['muralha', 'prata', 1, 'Muralha Intacta', 'Conquistar uma Vitória Gloriosa.'], ['regicida', 'ouro', 1, 'Regicida da Horda', 'Derrotar o Senhor da Guerra.'], ['finta', 'prata', 0, 'A Finta', 'Mudar a formação depois do ensaio e vencer.'], ['sabotador', 'bronze', 1, 'Sabotador', 'Enviar três sabotagens no mesmo ano.'], ['resgate', 'bronze', 0, 'Resgate', 'Recuperar um herói capturado.']];
function cronica() {
  const Q = [['spring', 'amanhecer', 'peace', 1, 'Primavera', 'Três casas e um salão de madeira.'], ['summer', 'dia', 'peace', 2, 'Verão', 'A paliçada fechou o morro.'], ['autumn', 'entardecer', 'peace', 3, 'Outono', 'Colheita guardada, muralha de pé.'], ['winter', 'noite', 'siege', 3, 'Inverno', 'A Horda veio, e o portão aguentou.']];
  $('#p-cronica').innerHTML = `<h2>O ano em quatro quadros</h2><p class="muted">Exemplo: cada quadro é o feudo como ele estava no fim da estação.</p><div class="quadros">${Q.map(([s, h, m, z, t, x], i) => `<figure><svg class="arte" viewBox="436 78 328 ${i ? 330 : 330}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${t}: ${x}">${panorama({ season: s, hour: h, mood: m, size: z, id: 'q' + i })}</svg><figcaption><b>${t}</b><span class="muted">${x}</span></figcaption></figure>`).join('')}</div>
  <h2>Feitos do ano</h2><ul class="selos">${LISTA.map(([id, m, g, a, b]) => `<li>${selo(id, m, g)}<b>${a}</b><span class="muted">${g ? b : 'Por conquistar. ' + b}</span></li>`).join('')}</ul>`;
}
function arvore() {
  const p = porte();
  $('#arvore').innerHTML = [['home', 'Hoje em Pedra Alta', '1', 1], ['package', 'Recursos', ''], ['', 'Comida', st.mood === 'famine' ? '0/500' : '312/500', 2], ['', 'Madeira', '251/500', 2], ['', 'Pedra', '125/500', 2], ['organization', 'Trabalhadores', `${p.g} alocados`], ['tools', 'Construções', 'Serraria 01:00'], ['law', 'Conselho', '1 carta'], ['compass', 'Guilda', '4 heróis'], ['map', 'Mapa', `${Object.values(MAPA).filter((h) => h[1] !== 'sighted').length} explorados`], ['shield', 'Exército', st.mood === 'siege' ? 'em cerco' : 'de prontidão']].map(([i, a, b, k], x) => `<li class="${k === 2 ? 'n2' : ''}${x === 0 ? ' on' : ''}">${i ? ic(i) : ''}<span>${a}</span><span class="muted">${b}</span></li>`).join('');
}
function abrir(t, foco) { st.tab = t; $$('.painel').forEach((p) => { p.hidden = p.id !== 'p-' + t; }); $$('.abas button').forEach((b) => { const on = b.id === 't-' + t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && foco) b.focus(); }); ({ feudo, mapa: pMapa, conselho, guilda, cronica })[t](); }
function tudo() {
  document.documentElement.dataset.theme = st.theme;
  document.body.className = `${st.mode === 'discreto' ? 'discreto' : ''} ${st.motion === 'on' && st.mode !== 'discreto' ? 'movimento' : ''}`;
  $('#st').innerHTML = st.mode === 'discreto' ? `${ic('circle-filled')} 01:00` : st.mood === 'siege' ? `${ic('shield')} Segunda onda em 01:29:59` : st.mood === 'famine' ? `${ic('package')} Falta comida em Pedra Alta` : `${ic('tools')} Serraria Nv2, 01:00`;
  arvore(); abrir(st.tab);
}
['theme', 'season', 'hour', 'mood', 'size', 'mode', 'motion'].forEach((k) => { const e = $('#c-' + k); e.value = st[k]; e.onchange = () => { st[k] = k === 'size' ? +e.value : e.value; tudo(); }; });
$$('.abas button').forEach((b, i, all) => { b.onclick = () => abrir(b.id.slice(2)); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) abrir(all[(i + d + all.length) % all.length].id.slice(2), true); }; });
$('#p-mapa').addEventListener('click', (e) => { const g = e.target.closest('.hx'); if (g) { st.hex = g.dataset.k; pMapa(); $(`.hx[data-k="${st.hex}"]`).focus(); } });
$('#p-mapa').addEventListener('keydown', (e) => { const g = e.target.closest('.hx'); const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!g || !d) return; e.preventDefault(); const [q, r] = g.dataset.k.split(',').map(Number); const k = `${q + d[0]},${r + d[1]}`; if ($(`.hx[data-k="${k}"]`)) { st.hex = k; pMapa(); $(`.hx[data-k="${k}"]`).focus(); } });
tudo();
