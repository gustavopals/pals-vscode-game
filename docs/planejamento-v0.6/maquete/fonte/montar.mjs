import { readFileSync as r, writeFileSync } from 'node:fs';
const W = '/opt/pals-vscode-game/.claude/worktrees/v6-plano/packages/';
const I = '/opt/pals-vscode-game/node_modules/.pnpm/@vscode+codicons@0.0.45/node_modules/@vscode/codicons/src/icons/';
const nomes = ['shield','book','graph','account','map','law','compass','search','home','package','organization','tools','circle-filled','chevron-up','triangle-up','dash','pulse','cloud','library','ruby','sparkle','target'];
const ic = Object.fromEntries(nomes.map((k) => [k, r(I + k + '.svg', 'utf8').trim().replace(/<svg /, '<svg class="ic" aria-hidden="true" ')]));
const temas = r(W + 'web/src/theme/themes.css', 'utf8').replace(/:root\[data-theme='high-contrast'\][\s\S]*$/, '');
const css = r('estilo.css', 'utf8').replace('@@FONTE@@', r(W + 'landing/src/fonts/Fraunces-latin.woff2').toString('base64'));
const corpo = r('corpo.html', 'utf8').replace(/@([a-z-]+)@/g, (_, k) => ic[k]);
const js = ['01-base.js','02-panorama.js','03-mapa.js','04-herois.js','05-carta-selos.js','06-app.js'].map((f) => r(f, 'utf8')).join('\n');
writeFileSync('../prototipo-visual.html', `<!doctype html>
<html lang="pt-BR" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lords of the Guild: maquete visual</title>
<!-- Maquete. Arte em SVG escrita à mão. Ícones de interface: Codicons (CC BY 4.0). Letra: Fraunces (SIL OFL 1.1). -->
<style>${temas}\n${css}</style></head><body>${corpo}<script>const ICONES=${JSON.stringify(ic)};\n${js}</script></body></html>`);
