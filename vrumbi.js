// Vrumbi, the character of the app: every face and every movement, drawn in SVG and moved in CSS.
const LARANJA = '#ff5b1f';
const ASFALTO = '#22252d';
const AREIA = '#f4d6cb';
const CARRO = 'M19 70 L19 55 Q14.5 55 14.5 51.5 L14.5 49.5 Q14.5 46 18.5 46 L25 46 L28 40 C30 36 33 34 38 34 L62 34 C67 34 70 36 72 40 L75 46 L81.5 46 Q85.5 46 85.5 49.5 L85.5 51.5 Q85.5 55 81 55 L81 70 Q81 76 75 76 L25 76 Q19 76 19 70 Z';
const RODAS = '<rect x="23" y="70" width="17" height="12.5" rx="3.5"/><rect x="60" y="70" width="17" height="12.5" rx="3.5"/>';
const CHAO = 82.5;
const CORPO_SEM_BRACOS = 'M19 70 L19 46 L25 46 L28 40 C30 36 33 34 38 34 L62 34 C67 34 70 36 72 40 L75 46 L81 46 L81 70 Q81 76 75 76 L25 76 Q19 76 19 70 Z';
const OMBRO_E = [19, 50.5], OMBRO_D = [81, 50.5];
const BRACO_E = '<path d="M19 46 L14.6 46 Q11 46 11 49.6 L11 51.4 Q11 55 14.6 55 L19 55 A4.5 4.5 0 0 0 19 46 Z"/>',
    BRACO_D = '<path d="M81 46 L85.4 46 Q89 46 89 49.6 L89 51.4 Q89 55 85.4 55 L81 55 A4.5 4.5 0 0 1 81 46 Z"/>';
const PERNA_E = '<rect x="23" y="70" width="17" height="12.5" rx="3.5"/>', PERNA_D = '<rect x="60" y="70" width="17" height="12.5" rx="3.5"/>';
function silhueta(cor = LARANJA, borda = false, viva = false, dentro = '') {
    if (viva) {
        const parte = (cls, forma) => `<g class="${cls}">${borda ? `<g fill="#ffffff" stroke="#ffffff" stroke-width="7" stroke-linejoin="round">${forma}</g>` : ''}<g fill="${cor}">${forma}</g></g>`;
        const soBorda = (cls, forma) => (borda ? `<g class="${cls}"><g fill="#ffffff" stroke="#ffffff" stroke-width="7" stroke-linejoin="round">${forma}</g></g>` : '');
        const braco = (cls, forma) => `<g class="${cls}"><g fill="${cor}">${forma}</g></g>`;
        const corpo = `<path d="${CORPO_SEM_BRACOS}"/>`;
        return parte('vb-pe', PERNA_E) + parte('vb-pd', PERNA_D) + `<g class="vb-peso">${soBorda('vb-be', BRACO_E)}${soBorda('vb-bd', BRACO_D)}${borda ? `<g fill="#ffffff" stroke="#ffffff" stroke-width="7" stroke-linejoin="round">${corpo}</g>` : ''}<g fill="${cor}">${corpo}</g>${braco('vb-be', BRACO_E)}${braco('vb-bd', BRACO_D)}${dentro}</g>`;
    }
    const pecas = `${RODAS}<path d="${CARRO}"/>`;
    return (borda ? `<g fill="#ffffff" stroke="#ffffff" stroke-width="7" stroke-linejoin="round">${pecas}</g>` : '') + `<g fill="${cor}">${pecas}</g>${dentro}`;
}
const OLHO_Y = 42.5, OLHO_H = 13.5, OLHO_E = 35.5, OLHO_D = 55.5;
const olho = (x, y = OLHO_Y, h = OLHO_H) => `<rect x="${x}" y="${y}" width="9" height="${h}" rx="4.5"/>`;
const fechado = (x) => `<rect x="${x}" y="48" width="9" height="2.4" rx="1.2"/>`;
const traco = (d, w = 4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const BOCA = {
    v: traco('M43 59 L50 64.5 L57 59'),
    curva: traco('M42 58.5 Q50 67.5 58 58.5'),
    sorrisinho: traco('M46 60.5 Q50 63.5 54 60.5', 3.5),
    oh: '<ellipse cx="50" cy="62" rx="3.5" ry="4.2"/>',
    aberta: '<path d="M42 58 H58 Q58 67 50 67 Q42 67 42 58 Z"/>',
    riso: '<path d="M41 57.5 H59 Q59 69 50 69 Q41 69 41 57.5 Z"/><path d="M45 65.5 Q50 62 55 65.5 Q54 68.5 50 68.5 Q46 68.5 45 65.5 Z" fill="#ff9a6b"/>',
};
const OLHOS = {
    abertos: olho(OLHO_E) + olho(OLHO_D),
    cima: olho(OLHO_E, 40.5) + olho(OLHO_D, 40.5),
    fechados: fechado(OLHO_E) + fechado(OLHO_D),
    piscadinha: fechado(OLHO_E) + olho(OLHO_D),
    felizes: traco('M35.5 51 Q40 44.5 44.5 51', 3.6) + traco('M55.5 51 Q60 44.5 64.5 51', 3.6),
    sono: traco('M35.5 49 Q40 53 44.5 49', 3.6) + traco('M55.5 49 Q60 53 64.5 49', 3.6),
    tranquilos: `<path d="M35.5 48 h9 v3 a4.5 4.5 0 0 1 -9 0 z"/><path d="M55.5 48 h9 v3 a4.5 4.5 0 0 1 -9 0 z"/>`,
};
const CONFETE = '<rect x="6" y="10" width="5" height="9" rx="1.4" fill="#ffd23f" transform="rotate(-25 8.5 14.5)"/><rect x="88" y="6" width="5" height="9" rx="1.4" fill="#ffffff" transform="rotate(30 90.5 10.5)"/><rect x="91" y="56" width="5" height="9" rx="1.4" fill="#ffd23f" transform="rotate(-15 93.5 60.5)"/><circle cx="18" cy="3" r="2.6" fill="#f4d6cb"/><circle cx="80" cy="22" r="2.6" fill="#ffffff"/>';
const ENFEITE = {
    confete: CONFETE,
    pergunta: '<path d="M83 6 q0 -6 7 -6 q7 0 7 6 q0 4 -4.5 6 q-2.5 1 -2.5 4" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><circle cx="90" cy="22" r="2.3" fill="currentColor"/>',
    gota: '<path d="M88 4 C88 4 82 12 82 16 a6 6 0 0 0 12 0 C94 12 88 4 88 4 Z" fill="#8fd3ff"/>',
    zz: '<path d="M80 18 h7 l-7 8 h7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 2 h10 l-10 11 h10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    coracao: '<path d="M88 22 C80 16 78 10 82 6.5 C85 4 88 6 88 8.5 C88 6 91 4 94 6.5 C98 10 96 16 88 22 Z" fill="#ff5b1f" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>',
    brilho: '<path d="M89 1 L91.2 7.8 L98 10 L91.2 12.2 L89 19 L86.8 12.2 L80 10 L86.8 7.8 Z" fill="#ffd23f"/>',
    vento: '<g stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity=".8"><line x1="0" y1="50" x2="7" y2="50"/><line x1="1" y1="60" x2="7" y2="60"/><line x1="0" y1="70" x2="6" y2="70"/></g>',
    check: '<circle cx="88" cy="12" r="9" fill="#16a34a" stroke="#ffffff" stroke-width="2"/><path d="M83.5 12 l3 3 l6 -6" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
};
const EXPRESSOES = {
    feliz: ['abertos', 'v'],
    sorrisao: ['abertos', 'curva', null, [-3.5, 0]],
    oh: ['cima', 'oh'],
    piscadinha: ['piscadinha', 'aberta', 'brilho'],
    rindo: ['felizes', 'riso'],
    pisca: ['fechados', 'v'],
    chegou: ['felizes', 'riso', 'confete'],
    bora: ['abertos', 'v', 'vento', [3, 0]],
    recalculando: ['cima', 'oh', 'pergunta', [2, 0]],
    paciencia: ['tranquilos', 'sorrisinho', 'gota'],
    pausa: ['sono', 'sorrisinho', 'zz'],
    beijo: ['piscadinha', 'oh', 'coracao'],
    oba: ['abertos', 'aberta', 'brilho'],
    pronto: ['felizes', 'curva', 'check'],
};
const MOVIMENTO = { chegou: 'pulo', oba: 'mola', recalculando: 'curva', bora: 'vrum' };
function rosto(expr = 'feliz', cor = ASFALTO) {
    const [o, b, , d] = EXPRESSOES[expr] || EXPRESSOES.feliz;
    const g = `<g fill="${cor}" color="${cor}">${OLHOS[o]}${BOCA[b]}</g>`;
    return d ? `<g transform="translate(${d[0]} ${d[1]})">${g}</g>` : g;
}
const NO_EMOTICON = 'translate(50 50) scale(1.2) translate(-50 -58)';
function vrumbi(expr = 'feliz', { tamanho = 48, rotulo = '', classe = '', contorno = false, vivo = false, movimento } = {}) {
    garantirEstilo();
    const [, , enfeite] = EXPRESSOES[expr] || EXPRESSOES.feliz;
    const acess = rotulo ? `role="img" aria-label="${rotulo.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"';
    const cara = vivo ? rostoVivo() : rosto(expr);
    const mov = movimento ?? MOVIMENTO[expr] ?? (vivo ? 'balanco' : '');
    return `<svg class="vb ${classe}" width="${tamanho}" height="${tamanho}" viewBox="0 0 100 100" ${acess} style="color:var(--vb-tinta,${ASFALTO})">`
        + `${enfeite ? ENFEITE[enfeite] : ''}<g transform="${NO_EMOTICON}"><g${mov ? ` class="vb-${mov === 'balanco' ? 'balanco' : `mov-${mov}`}"` : ''}>`
        + `${silhueta(LARANJA, contorno, !!(vivo || mov), cara)}</g></g></svg>`;
}
const POSITIVAS = ['feliz', 'sorrisao', 'piscadinha', 'rindo', 'chegou', 'bora', 'beijo', 'oba', 'pronto'];
function vrumbiShow(el, { tamanho = 52, intervalo = 2400 } = {}) {
    garantirEstilo();
    const movs = ['pulo', 'mola', 'curva', 'vrum', 'balanco', 'giro'];
    const estados = [...POSITIVAS.map((e) => ({ e })), { e: 'feliz', vivo: true }];
    let baralho = [], ultimo = null, t = null, pendente = null;
    const proximo = () => {
        if (!baralho.length) {
            baralho = estados.map((x) => ({ ...x, mov: movs[Math.floor(Math.random() * movs.length)] }));
            for (let i = baralho.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [baralho[i], baralho[j]] = [baralho[j], baralho[i]]; }
            if (ultimo && baralho[baralho.length - 1].e === ultimo.e) baralho.unshift(baralho.pop());
        }
        return baralho.pop();
    };
    const cls = (m) => (m === 'balanco' ? 'vb-balanco' : `vb-mov-${m}`);
    const rostoDe = (s) => (s.vivo ? rostoVivo() : rosto(s.e));
    const enfDe = (s) => { const x = (EXPRESSOES[s.e] || [])[2]; return x ? ENFEITE[x] : ''; };
    const primeiro = ultimo = proximo();
    el.innerHTML = `<svg class="vb vb-show" width="${tamanho}" height="${tamanho}" viewBox="0 0 100 100" aria-hidden="true" style="color:var(--vb-tinta,${ASFALTO})">`
        + `<g class="vb-camada on">${enfDe(primeiro)}</g><g class="vb-camada"></g>`
        + `<g transform="${NO_EMOTICON}"><g class="${cls(primeiro.mov)}" data-mov>${silhueta(LARANJA, false, true, `<g class="vb-camada on">${rostoDe(primeiro)}</g><g class="vb-camada"></g>`)}</g></g></svg>`;
    const svg = el.querySelector('svg');
    const mov = svg.querySelector('[data-mov]');
    const enfs = [...svg.children].filter((x) => x.classList.contains('vb-camada'));
    const rostos = [...mov.querySelectorAll('.vb-camada')];
    const dissolver = (pares, html) => { const [a, b] = pares[0].classList.contains('on') ? pares : [pares[1], pares[0]]; b.innerHTML = html; b.classList.add('on'); a.classList.remove('on'); };
    mov.addEventListener('animationiteration', () => { if (!pendente) return; mov.setAttribute('class', cls(pendente)); pendente = null; });
    const passo = () => {
        if (!el.isConnected) return;
        const s = ultimo = proximo();
        dissolver(rostos, rostoDe(s));
        dissolver(enfs, enfDe(s));
        pendente = s.mov;
        const este = s.mov;
        setTimeout(() => { if (pendente === este) { mov.setAttribute('class', cls(este)); pendente = null; } }, 6000);
        t = setTimeout(passo, intervalo + Math.random() * 1400);
    };
    t = setTimeout(passo, intervalo);
    return () => clearTimeout(t);
}
function rostoVivo(p = 'vb', cor = ASFALTO) {
    return `<g class="${p}-f" fill="${cor}" color="${cor}"><g class="${p}-cap"><g class="${p}-ol">${olho(OLHO_E)}</g><g class="${p}-or">${olho(OLHO_D)}</g></g>`
        + `<g class="${p}-arc">${OLHOS.felizes}</g><g class="${p}-mv">${BOCA.v}</g><g class="${p}-mc">${BOCA.curva}</g><g class="${p}-mo">${BOCA.oh}</g>`
        + `<g class="${p}-md">${BOCA.aberta}</g><g class="${p}-mr">${BOCA.riso}</g></g>`;
}
const CICLO_10 = `
@keyframes vb-olhar{0%,8%{transform:translate(0,0)}11%,18%{transform:translate(4px,0)}21%,27%{transform:translate(-4px,0)}30%,35%{transform:translate(0,-3px)}38%,43%{transform:translate(0,3px)}46%,66%{transform:translate(0,0)}68%{transform:translate(0,-1px)}70%{transform:translate(0,1px)}72%{transform:translate(0,-1px)}74%{transform:translate(0,1px)}76%,80%{transform:translate(0,0)}84%,91%{transform:translate(6px,0) scaleX(.88)}95%,100%{transform:translate(0,0)}}
@keyframes vb-pisca-e{0%,46%{transform:scaleY(1)}47.5%{transform:scaleY(.1)}49%,53%{transform:scaleY(1)}55%,62%{transform:scaleY(.1)}64%,92%{transform:scaleY(1)}93.5%{transform:scaleY(.1)}95%,100%{transform:scaleY(1)}}
@keyframes vb-pisca-d{0%,46%{transform:scaleY(1)}47.5%{transform:scaleY(.1)}49%,92%{transform:scaleY(1)}93.5%{transform:scaleY(.1)}95%,100%{transform:scaleY(1)}}
@keyframes vb-olhos{0%,64.5%{opacity:1}66%,78.5%{opacity:0}80%,100%{opacity:1}}
@keyframes vb-arcos{0%,64.5%{opacity:0}66%,78.5%{opacity:1}80%,100%{opacity:0}}
@keyframes vb-bv{0%,19%{opacity:1}20.5%,36.5%{opacity:0}38%,53%{opacity:1}54.5%,79%{opacity:0}80.5%,100%{opacity:1}}
@keyframes vb-bc{0%,19%{opacity:0}20.5%,27.5%{opacity:1}29%,100%{opacity:0}}
@keyframes vb-bo{0%,27.5%{opacity:0}29%,35.5%{opacity:1}37%,100%{opacity:0}}
@keyframes vb-bd{0%,53%{opacity:0}54.5%,64.5%{opacity:1}66%,100%{opacity:0}}
@keyframes vb-br{0%,64.5%{opacity:0}66%,78.5%{opacity:1}80%,100%{opacity:0}}`;
const CICLO_11 = `
@keyframes vb2-olhar{0%,19%{transform:translate(0,0)}21%{transform:translate(0,-1px)}23%{transform:translate(0,1px)}25%{transform:translate(0,-1px)}27%{transform:translate(0,1px)}29%{transform:translate(0,0)}32%,40%{transform:translate(0,-3px)}44%,50%{transform:translate(-4px,0)}54%,60%{transform:translate(4px,0)}64%,72%{transform:translate(6px,0) scaleX(.88)}76%,79%{transform:translate(0,0)}82%,86%{transform:translate(0,3px)}90%,100%{transform:translate(0,0)}}
@keyframes vb2-pisca-e{0%,8%{transform:scaleY(1)}9.5%,15%{transform:scaleY(.1)}16.5%,75%{transform:scaleY(1)}76.5%{transform:scaleY(.1)}78%,94%{transform:scaleY(1)}95.5%{transform:scaleY(.1)}97%,100%{transform:scaleY(1)}}
@keyframes vb2-pisca-d{0%,75%{transform:scaleY(1)}76.5%{transform:scaleY(.1)}78%,94%{transform:scaleY(1)}95.5%{transform:scaleY(.1)}97%,100%{transform:scaleY(1)}}
@keyframes vb2-olhos{0%,18.5%{opacity:1}20%,29.5%{opacity:0}31%,100%{opacity:1}}
@keyframes vb2-arcos{0%,18.5%{opacity:0}20%,29.5%{opacity:1}31%,100%{opacity:0}}
@keyframes vb2-bv{0%,7%{opacity:1}8.5%,52.5%{opacity:0}54%,100%{opacity:1}}
@keyframes vb2-bd{0%,7%{opacity:0}8.5%,18.5%{opacity:1}20%,100%{opacity:0}}
@keyframes vb2-br{0%,18.5%{opacity:0}20%,29.5%{opacity:1}31%,100%{opacity:0}}
@keyframes vb2-bo{0%,29.5%{opacity:0}31%,40.5%{opacity:1}42%,100%{opacity:0}}
@keyframes vb2-bc{0%,40.5%{opacity:0}42%,52.5%{opacity:1}54%,100%{opacity:0}}`;
const classes = (p, s) => `
.${p}-f{transform-box:fill-box;transform-origin:center;animation:${p}-olhar ${s}s ease-in-out infinite}
.${p}-ol{transform-box:fill-box;transform-origin:center;animation:${p}-pisca-e ${s}s ease-in-out infinite}
.${p}-or{transform-box:fill-box;transform-origin:center;animation:${p}-pisca-d ${s}s ease-in-out infinite}
.${p}-cap{animation:${p}-olhos ${s}s ease-in-out infinite}
.${p}-arc{opacity:0;animation:${p}-arcos ${s}s ease-in-out infinite}
.${p}-mv{animation:${p}-bv ${s}s ease-in-out infinite}
.${p}-mc{opacity:0;animation:${p}-bc ${s}s ease-in-out infinite}
.${p}-mo{opacity:0;animation:${p}-bo ${s}s ease-in-out infinite}
.${p}-md{opacity:0;animation:${p}-bd ${s}s ease-in-out infinite}
.${p}-mr{opacity:0;animation:${p}-br ${s}s ease-in-out infinite}`;
const ESTILO = `${CICLO_10}${CICLO_11}${classes('vb', 10)}${classes('vb2', 11)}
@keyframes vb-balanco{0%,100%{transform:translateY(0) rotate(0deg)}25%{transform:translateY(-1.5px) rotate(-2deg)}75%{transform:translateY(-1.5px) rotate(2deg)}}
.vb-balanco{transform-box:fill-box;transform-origin:50% 100%;animation:vb-balanco 5s ease-in-out infinite}
@keyframes vb-pulo{0%,100%{transform:translateY(0) scale(1,1)}8%{transform:translateY(0) scale(1.07,.9)}14%{transform:translateY(-2px) scale(.96,1.05)}30%{transform:translateY(-10px) scale(.98,1.03)}46%{transform:translateY(0) scale(1,1)}51%{transform:translateY(0) scale(1.1,.86)}57%{transform:translateY(-1.5px) scale(.96,1.05)}63%{transform:translateY(0) scale(1.04,.95)}69%{transform:translateY(-.4px) scale(.99,1.01)}74%{transform:translateY(0) scale(1,1)}}
@keyframes vb-mola{0%,100%{transform:translateY(0) scaleY(1)}20%{transform:translateY(2px) scaleY(.93)}45%{transform:translateY(-6px) scaleY(1.04)}62%{transform:translateY(1.5px) scaleY(.91)}72%{transform:translateY(-1px) scaleY(1.03)}80%{transform:translateY(.4px) scaleY(.98)}88%{transform:translateY(0) scaleY(1)}}
@keyframes vb-curva{0%,100%{transform:rotate(0)}15%,40%{transform:rotate(-7deg)}55%,80%{transform:rotate(7deg)}}
@keyframes vb-vrum{0%,40%,100%{transform:translate(0,0) scale(1,1)}4%,12%,20%,28%,36%{transform:translate(-1px,.4px) scale(1,1)}8%,16%,24%,32%{transform:translate(1px,-.4px) scale(1,1)}50%{transform:translate(0,-5px) scale(1.05,1.05)}57%{transform:translate(0,0) scale(1.1,.88)}63%{transform:translate(0,-1px) scale(.97,1.04)}68%{transform:translate(0,0) scale(1.03,.97)}73%{transform:translate(0,0) scale(1,1)}}
[class*="vb-mov-"]{transform-box:fill-box;transform-origin:50% 100%}
.vb-mov-pulo{animation:vb-pulo 2.6s ease-in-out infinite}.vb-mov-mola{animation:vb-mola 1.8s ease-in-out infinite}
.vb-mov-curva{animation:vb-curva 4s ease-in-out infinite}.vb-mov-vrum{animation:vb-vrum 3s ease-in-out infinite}
.vb-mov-giro{transform-origin:50% 50%;animation:vb-giro 2.4s ease-in-out infinite}
@keyframes vb-giro{0%,30%{transform:translateY(0) rotate(0) scale(1,1)}45%{transform:translateY(-20px) rotate(180deg) scale(1,1)}60%{transform:translateY(0) rotate(360deg) scale(1,1)}65%{transform:translateY(0) rotate(360deg) scale(1.1,.86)}71%{transform:translateY(-1.5px) rotate(360deg) scale(.96,1.05)}77%{transform:translateY(0) rotate(360deg) scale(1.03,.97)}82%,100%{transform:translateY(0) rotate(360deg) scale(1,1)}}
.vb-show .vb-camada{opacity:0;transition:opacity .45s ease-in-out}.vb-show .vb-camada.on{opacity:1}
.vb{display:inline-block;vertical-align:middle;flex:none;overflow:visible}
.vb-parado .vb-f,.vb-parado .vb-ol,.vb-parado .vb-or,.vb-parado .vb-cap,.vb-parado .vb-arc,.vb-parado [class*="vb-m"],.vb-parado .vb-balanco,.vb-parado [class*="vb-mov-"],
.vb-parado .vb2-f,.vb-parado .vb2-ol,.vb-parado .vb2-or,.vb-parado .vb2-cap,.vb-parado .vb2-arc,.vb-parado [class*="vb2-m"]{animation-play-state:paused}
.vb-be,.vb-bd,.vb-pe,.vb-pd,.vb-peso{transform-box:fill-box}
.vb-bd{transform-origin:36% 50%;animation:vb-bd 9s ease-in-out infinite}
.vb-be{transform-origin:64% 50%;animation:vb-be 13s ease-in-out infinite}
.vb-pe{transform-origin:50% 0%;animation:vb-pe 11s ease-in-out infinite}
.vb-pd{transform-origin:50% 0%;animation:vb-pd 11s ease-in-out infinite}
.vb-peso{transform-origin:50% 100%;animation:vb-peso 11s ease-in-out infinite}
@keyframes vb-bd{0%,9%{transform:none}12%{transform:rotate(-112deg)}14%{transform:rotate(-86deg)}16%{transform:rotate(-114deg)}18%{transform:rotate(-88deg)}20%{transform:rotate(-114deg)}22%{transform:rotate(-90deg)}24%{transform:rotate(-108deg)}28%,62%{transform:none}66%{transform:rotate(-30deg)}70%,100%{transform:none}}
@keyframes vb-be{0%,52%{transform:none}55%{transform:rotate(112deg)}57%{transform:rotate(86deg)}59%{transform:rotate(114deg)}61%{transform:rotate(88deg)}63%{transform:rotate(112deg)}65%{transform:rotate(92deg)}69%,84%{transform:none}87%{transform:rotate(28deg)}91%,100%{transform:none}}
@keyframes vb-pe{0%,38%{transform:none}41%{transform:rotate(18deg)}44%,46%{transform:none}49%{transform:translateY(1.5px) scaleY(.88)}52%,54%{transform:none}57%{transform:rotate(18deg)}60%,62%{transform:none}65%{transform:translateY(1.5px) scaleY(.88)}68%,100%{transform:none}}
@keyframes vb-pd{0%,38%{transform:none}41%{transform:translateY(1.5px) scaleY(.88)}44%,46%{transform:none}49%{transform:rotate(-18deg)}52%,54%{transform:none}57%{transform:translateY(1.5px) scaleY(.88)}60%,62%{transform:none}65%{transform:rotate(-18deg)}68%,100%{transform:none}}
@keyframes vb-peso{0%,38%{transform:none}41%{transform:translateY(1.5px) rotate(4deg)}44%{transform:translateY(-.6px) rotate(-1deg)}46%{transform:none}49%{transform:translateY(1.5px) rotate(-4deg)}52%{transform:translateY(-.6px) rotate(1deg)}54%{transform:none}57%{transform:translateY(1.5px) rotate(4deg)}60%{transform:translateY(-.6px) rotate(-1deg)}62%{transform:none}65%{transform:translateY(1.5px) rotate(-4deg)}68%{transform:translateY(-.6px) rotate(1deg)}70%,100%{transform:none}}
.vb-parado .vb-be,.vb-parado .vb-bd,.vb-parado .vb-pe,.vb-parado .vb-pd,.vb-parado .vb-peso{animation-play-state:paused}
@media (prefers-reduced-motion: reduce){.vb *{animation:none !important}}`;
let estiloPosto = false;
function garantirEstilo() {
    if (estiloPosto || typeof document === 'undefined') return;
    estiloPosto = true;
    const s = document.createElement('style');
    s.id = 'vb-css';
    s.textContent = ESTILO;
    document.head.appendChild(s);
}
export { vrumbi, vrumbiShow }
