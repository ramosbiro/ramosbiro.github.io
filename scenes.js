import HISTORY from './historico.js?v=c9c57537'
import { vrumbi as character } from './vrumbi.js?v=e7edb25b'
// One small living drawing for each project. draw(t, pointer, lang): t in seconds, pointer {x, y} in 0..1 or null.
// The drawings are simulations: names and numbers in them are made up.
const { sin, cos, PI, min, max, floor, abs, hypot } = Math, TAU = PI * 2
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, p) => a + (b - a) * p, ease = p => { p = clamp(p); return p * p * (3 - 2 * p) }
const range = n => [...Array(n).keys()], txt = (x, y, size, text, rest = '') => `<text x="${x}" y="${y}" font-size="${size}" ${rest}>${text}</text>`
const line = points => 'M' + points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')
const box = (x, y, w, h, r, c = 'soft', rest = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}" ${rest}/>`
const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]) }, say = (e, s) => { if (e.textContent !== s) e.textContent = s }

/* TuxKeys: types a word with a mistake and the suggestion bar mends it. Its keys can be pressed. */
function tuxkeys(svg) {
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], K = 56, G = 6, keys = {}; let out = box(0, 8, 620, 76, 16) + txt(26, 58, 36, '', 'data-r="text" font-weight="600"') + '<rect data-r="caret" class="hl" width="4" height="40" y="26" rx="2"/>'
  range(3).forEach(i => { out += `<g data-chip="${i}">${box(i * 208.700, 100, 202.600, 46, 12, 'soft', `data-r="chip${i}"`)}${txt(i * 208.700 + 101, 131, 23, '', `data-r="word${i}" text-anchor="middle" font-weight="600"`)}</g>` })
  rows.forEach((row, y) => [...row].forEach((c, x) => { const px = x * (K + G) + [2, 33, 95][y], py = 164 + y * (K + G); keys[c] = [px + K / 2, py + K / 2]; out += `<g class="key" data-key="${c}"><rect x="${px}" y="${py}" width="${K}" height="${K}" rx="11"/>${txt(px + K / 2, py + 36, 23, c, 'text-anchor="middle" font-weight="600"')}</g>` }))
  out += `<g class="key" data-key=" "><rect x="157" y="350" width="304" height="${K}" rx="11"/></g><g class="key" data-key="back"><rect x="529" y="288" width="89" height="${K}" rx="11"/><path d="M588 316h-26m10-10l-10 10 10 10" class="stroke"/></g><circle data-r="finger" r="24" class="finger"/>`
  keys.back = [573, 316]; svg.innerHTML = out
  const r = refs(svg), el = Object.fromEntries([...svg.querySelectorAll('[data-key]')].map(e => [e.dataset.key, e]))
  const words = { pt: [['coracao', 'coração', 'corações'], ['amanha', 'amanhã', 'amanhãs'], ['voce', 'você', 'vocês']], en: [['keybord', 'keyboard', 'keyboards'], ['tomorow', 'tomorrow', 'tomorrows'], ['becuase', 'because', 'became']] }
  let own = null, last = 0, now = 0
  svg.addEventListener('pointerdown', e => { const k = e.target.closest('[data-key]')?.dataset.key; if (!k) return; own = ((own ?? '') + (k === 'back' ? '' : k)).slice(-22); if (k === 'back') own = own.slice(0, -1); last = now; Object.values(el).forEach(x => x.classList.remove('on')); el[k].classList.add('on'); setTimeout(() => el[k].classList.remove('on'), 160) })
  return (t, p, lang) => {
    now = t; if (own !== null && t - last > 4) own = null
    const list = words[lang], step = .3, length = 5.6, word = list[floor(t / length) % list.length], s = t % length, n = word[0].length, typed = clamp(floor(s / step), 0, n), fixed = s > n * step + .9, shown = own ?? (fixed ? word[1] : word[0].slice(0, typed)), ended = typed === n
    say(r.text, shown); const w = shown.trimEnd() ? r.text.getComputedTextLength() : 0; set(r.caret, { x: 28 + w + (shown.length - shown.trimEnd().length) * 9, opacity: t % 1 < .6 ? 1 : .15 })
    const offer = own !== null ? ['', '', ''] : typed < 3 && !fixed ? ['', '', ''] : [word[0].slice(0, typed), word[1], word[2]]; range(3).forEach(i => { say(r['word' + i], offer[i]); r['chip' + i].classList.toggle('hl', i === 1 && own === null && s > n * step + .75 && s < n * step + 1.2); r['word' + i].classList.toggle('onhl', r['chip' + i].classList.contains('hl')) })
    const letter = floor(s / step), part = s % step; if (own === null) for (const k in el) el[k].classList.toggle('on', k === word[0][letter] && part < .17)
    const at = i => keys[word[0][clamp(i, 0, n - 1)]], a = at(letter), b = letter + 1 < n ? at(letter + 1) : [310, 123], m = s < n * step ? ease((part - .12) / .18) : 1, away = ease((s - n * step - 1.3) / .6), from = ended ? at(n - 1) : a, q = s >= n * step ? ease((s - n * step) / .5) : m
    const to = ended ? [310, 123] : b; set(r.finger, { cx: mix(mix(from[0], to[0], q), 480, away), cy: mix(mix(from[1], to[1], q), 400, away), opacity: own !== null ? 0 : .55 * (1 - away) })
  }
}

/* Vrumbi: a road in perspective; the signal drops and the route goes on. */
function vrumbi(svg) {
  const pt = {}, W = 620, H = 420, HZ = 128, F = 330, cam = 3.4
  const houses = range(22).map(i => ({ side: i % 2 ? 1 : -1, z: floor(i / 2) * 9, w: 4 + (i * 7 % 5), h: 2.500 + (i * 13 % 7), far: 7.500 + (i * 5 % 3) }))
  svg.innerHTML = `<defs><clipPath id="vc"><rect width="${W}" height="${H}" rx="24"/></clipPath><linearGradient id="vf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--scene)"/><stop offset="1" stop-color="var(--scene)" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#vc)"><rect width="${W}" height="${H}" class="scene"/><path data-r="cross" class="road"/><path data-r="road" class="road"/><path data-r="route" class="hl"/><path data-r="dash" class="dash"/><g data-r="houses"></g><rect y="${HZ - 14}" width="${W}" height="70" fill="url(#vf)"/><rect width="${W}" height="${HZ - 12}" class="scene"/><ellipse cx="310" cy="386" rx="62" ry="13" class="shade"/><image data-r="car" href="icones/vrumbi-nav.svg" width="116" height="80" x="252" y="306"/></g>
    ${box(20, 20, 270, 84, 18, 'ac')}<path d="M52 82V60q0-14 14-14h18m-12-13l13 13-13 13" class="turn"/>${txt(112, 56, 29, '', 'data-r="far" class="on" font-weight="700"')}${txt(112, 83, 18, '', 'data-r="way" class="on"')}
    <g data-r="net">${box(404, 20, 196, 48, 24, 'plate')}${range(4).map(i => `<rect data-r="bar${i}" x="${424 + i * 9}" y="${50 - i * 5 - 6}" width="6" height="${i * 5 + 6}" rx="2" class="ink"/>`).join('')}${txt(470, 51, 19, '', 'data-r="state" font-weight="600"')}</g>`
  const r = refs(svg); r.houses.innerHTML = houses.map(() => '<path class="wall2"/><path class="wall"/><path class="roof"/>').join(''); const part = [...r.houses.children]
  const bend = (z, s) => 5 * sin((z + s) / 34) + 2.500 * sin((z + s) / 15), see = (x, y, z) => [W / 2 + x * F / z, HZ + (cam - y) * F / z]
  return (t, p, lang) => {
    const s = t * 11, base = bend(4, s), slope = (bend(9, s) - base) / 5, cx = z => bend(z, s) - base - slope * (z - 4) * .55, road = (a, b, z0 = 3.200, z1 = 95) => { const left = [], right = []; for (let z = z0; z <= z1; z *= 1.160) { left.push(see(cx(z) + a, 0, z)); right.unshift(see(cx(z) + b, 0, z)) } return line(left.concat(right)) + 'Z' }
    r.road.setAttribute('d', road(-4.200, 4.200)); r.route.setAttribute('d', road(-.75, .75))
    let cross = ''; for (let k = 0; k < 4; k++) { const z = (k + 1) * 30 - s % 30; if (z > 3.500) cross += line([see(cx(z) - 60, 0, z), see(cx(z) + 60, 0, z), see(cx(z) + 60, 0, z + 4), see(cx(z) - 60, 0, z + 4)]) + 'Z' } r.cross.setAttribute('d', cross)
    let dash = ''; for (let k = 0; k < 16; k++) { const z = k * 6 + 6 - s % 6; if (z > 3.400) for (const x of [-2.400, 2.400]) dash += line([see(cx(z) + x - .07, 0, z), see(cx(z) + x + .07, 0, z), see(cx(z + 2.500) + x + .07, 0, z + 2.500), see(cx(z + 2.500) + x - .07, 0, z + 2.500)]) + 'Z' } r.dash.setAttribute('d', dash)
    houses.map((h, i) => ({ h, z: ((h.z - s) % 99 + 99) % 99 })).sort((a, b) => b.z - a.z).forEach(({ h, z }, i) => { const g = part.slice(i * 3, i * 3 + 3), ok = z > 3.800 && s % 30 >= 0; if (!ok) return g.forEach(e => e.setAttribute('d', '')); const c = cx(z), c2 = cx(z + 5), n = h.side * h.far, f = h.side * (h.far + h.w), v = (x, y, d) => see(x, y, d)
      g[0].setAttribute('d', line([v(c + n, 0, z), v(c + n, h.h, z), v(c2 + n, h.h, z + 5), v(c2 + n, 0, z + 5)]) + 'Z'); g[1].setAttribute('d', line([v(c + n, 0, z), v(c + f, 0, z), v(c + f, h.h, z), v(c + n, h.h, z)]) + 'Z'); g[2].setAttribute('d', h.h < cam ? line([v(c + n, h.h, z), v(c + f, h.h, z), v(c2 + f, h.h, z + 5), v(c2 + n, h.h, z + 5)]) + 'Z' : '') })
    const tilt = clamp(-slope * 10, -9, 9); r.car.setAttribute('transform', `rotate(${tilt.toFixed(1)} 310 350) translate(0 ${(sin(t * 9) * 1.1).toFixed(1)})`)
    const off = t % 10 > 3, m = 400 - floor(t % 10 * 38 / 10) * 10; say(r.far, m + ' m'); say(r.way, lang === 'pt' ? 'Vire à direita' : 'Turn right'); say(r.state, off ? (lang === 'pt' ? 'Sem internet' : 'No internet') : 'Online'); range(4).forEach(i => r['bar' + i].setAttribute('opacity', off ? .22 : 1)); r.net.setAttribute('transform', off && t % 10 < 3.600 ? `translate(${(sin(t * 50) * 3).toFixed(1)} 0)` : '')
  }
}

/* TuxJoy: a handheld whose sticks follow the pointer. */
function tuxjoy(svg) {
  const stick = (x, y, n) => `<circle cx="${x}" cy="${y}" r="31" class="soft"/><circle cx="${x}" cy="${y}" r="31" class="ring" data-r="ring${n}"/><circle data-r="stick${n}" r="19" class="ink"/>`
  const face = [['Y', 545, 112], ['B', 572, 139], ['A', 545, 166], ['X', 518, 139]], dpad = [[75, 233], [102, 260], [75, 287], [48, 260]]
  svg.innerHTML = `<g data-r="body" style="fill:#f1f2f7;--ink:#f1f2f7;--soft:#2a2d39;--mid:#5b6074;--scene:#0e1017"><path d="M66 40h58v340H88q-58 0-62-74l-4-178q0-88 44-88z" class="shell"/><path d="M554 40h-58v340h36q58 0 62-74l4-178q0-88-44-88z" class="shell"/><rect x="130" y="52" width="360" height="316" rx="16" class="shell"/><rect x="146" y="68" width="328" height="284" rx="8" class="scene"/>
    <path d="M66 40q-30 0-38 34h60V40z" class="soft"/><path d="M554 40q30 0 38 34h-60V40z" class="soft"/><g clip-path="url(#gl)"><rect data-r="trigL" x="28" y="36" width="60" height="40" class="hl"/></g><g clip-path="url(#gr)"><rect data-r="trigR" x="532" y="36" width="60" height="40" class="hl"/></g><clipPath id="gl"><path d="M66 40q-30 0-38 34h60V40z"/></clipPath><clipPath id="gr"><path d="M554 40q30 0 38 34h-60V40z"/></clipPath>
    ${stick(75, 140, 0)}${stick(545, 258, 1)}${face.map((f, i) => `<circle data-r="face${i}" cx="${f[1]}" cy="${f[2]}" r="13" class="soft"/>${txt(f[1], f[2] + 6, 16, f[0], 'text-anchor="middle" font-weight="700"')}`).join('')}${dpad.map((d, i) => `<rect data-r="pad${i}" x="${d[0] - 13}" y="${d[1] - 13}" width="26" height="26" rx="6" class="soft"/>`).join('')}
    ${[228, 392].map((x, n) => `<circle cx="${x}" cy="164" r="62" class="ring2"/><path d="M${x - 62} 164h124M${x} 102v124" class="ring2"/><path data-r="trail${n}" class="trail"/><circle data-r="dot${n}" r="8" class="hl"/>${txt(x, 252, 17, '', `data-r="num${n}" text-anchor="middle" class="light"`)}`).join('')}
    <path d="M176 306h268" class="ring2"/><path data-r="gyro" class="trail"/></g>`
  const r = refs(svg), at = (t, n) => { const g = (sin(t * .5 + n * 2) + 1) / 2 * .5 + .5; return n ? [cos(t * 1.700) * g, sin(t * 2.300) * g] : [cos(t * 2) * g, sin(t * 2) * g] }
  let held = [[0, 0], [0, 0]]
  return (t, p, lang, still) => {
    range(2).forEach(n => { let v = at(t, n); if (p) { const bx = n ? .879 : .121, by = n ? .614 : .333, dx = p.x - bx, dy = (p.y - by) * .68, l = hypot(dx, dy) || 1, g = min(1, l * 4); v = [dx / l * g, dy / l * g] } held[n] = still ? v : [mix(held[n][0], v[0], .22), mix(held[n][1], v[1], .22)]; const [x, y] = held[n], c = n ? [545, 258] : [75, 140], d = n ? 392 : 228
      set(r['stick' + n], { cx: c[0] + x * 15, cy: c[1] + y * 15 }); set(r['dot' + n], { cx: d + x * 60, cy: 164 + y * 60 }); r['trail' + n].setAttribute('d', p ? `M${d} 164L${d + x * 60} ${164 + y * 60}` : line(range(26).map(i => { const q = at(t - i * .035, n); return [d + q[0] * 60, 164 + q[1] * 60] }))); say(r['num' + n], `${x.toFixed(2)}  ${(-y).toFixed(2)}`.replaceAll('-0.00', '0.00')) })
    const f = floor(t * 1.800) % 4, g = floor(t * 1.800 + 2) % 4; range(4).forEach(i => { r['face' + i].setAttribute('class', i === f && t * 1.800 % 1 < .6 ? 'hl' : 'soft'); r['pad' + i].setAttribute('class', i === g && t * 1.800 % 1 > .4 ? 'hl' : 'soft') })
    const L = max(0, sin(t * 1.300)), R = max(0, sin(t * 1.300 + 2.400)); r.trigL.setAttribute('transform', `translate(0 ${((1 - L) * 40).toFixed(1)})`); r.trigR.setAttribute('transform', `translate(0 ${((1 - R) * 40).toFixed(1)})`)
    r.gyro.setAttribute('d', line(range(54).map(i => [176 + i * 5.050, 306 - sin((t - (53 - i) * .05) * .8) * 22 - sin((t - (53 - i) * .05) * 5) * 3])))
  }
}

/* TuxStyle: each color that is touched spreads over the whole desktop. */
function tuxstyle(svg) {
  // wall, two shapes of it, paper, title, border, and the pair of colors of each drawing
  const one = (c, s) => range(8).map(() => [c, s, 0])
  const looks = [['#1296f0', '#ffd23f', '#ff6b57', '#ffffff', '#dcefff', '#ffffff', [['#0b6fb0', '#3daee9'], ['#1d4ed8', '#dbeafe'], ['#047857', '#6ee7b7'], ['#0f172a', '#334155', '#4ade80'], ['#be185d', '#f9a8d4'], ['#b45309', '#fcd34d'], ['#b91c1c', '#fca5a5'], ['#6d28d9', '#c4b5fd']]],
    ['#1a0836', '#c026d3', '#22d3ee', '#170a26', '#2a1047', '#22d3ee', one('#e879f9', '#4a1466')], ['#ff8a1f', '#f4600c', '#ffd9a0', '#fff8f0', '#ea580c', '#ea580c', one('#ea580c', '#fed7aa')],
    ['#4a0410', '#b80d2a', '#ef233c', '#1a0508', '#ef4444', '#ef4444', one('#ff6b62', '#5c1218')], ['#03363d', '#14b8a6', '#0b7f86', '#04191c', '#0a3338', '#5eead4', one('#5eead4', '#0c4a48')], ['#ffc9de', '#ff9dc2', '#f2588f', '#fff5f9', '#ffd9e7', '#e0508c', one('#e0508c', '#ffd0e1')], ['#0b0a07', '#8a6a05', '#eab308', '#100e08', '#eab308', '#eab308', one('#facc15', '#4d3c06')]]
  const line = 'stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"'
  const things = [(c, s) => `<path d="M4 18q0-9 9-9h12l8 8h18q9 0 9 9v24q0 9-9 9H13q-9 0-9-9z" fill="${s}" stroke="${c}" ${line}/><path d="M4 28h56" stroke="${c}" ${line}/>`,
    (c, s) => `<path d="M12 12q0-8 8-8h18l14 14v34q0 8-8 8H20q-8 0-8-8z" fill="${s}" stroke="${c}" ${line}/><path d="M22 28h20M22 38h20M22 48h12" stroke="${c}" ${line}/>`,
    (c, s) => `<rect x="4" y="8" width="56" height="48" rx="12" fill="${s}" stroke="${c}" ${line}/><circle cx="44" cy="22" r="5" fill="${c}"/><path d="M8 48l16-18 12 12 6-6 14 13" fill="none" stroke="${c}" ${line}/>`,
    (c, s, i) => `<rect x="4" y="8" width="56" height="48" rx="12" fill="${s}" stroke="${c}" ${line}/><path d="M16 24l9 8-9 8M32 42h14" fill="none" stroke="${i || c}" ${line}/>`,
    (c, s) => `<circle cx="32" cy="32" r="28" fill="${s}" stroke="${c}" ${line}/><circle cx="32" cy="32" r="8" fill="${c}"/><path d="M14 26a19 19 0 0 1 12-12" fill="none" stroke="${c}" ${line}/>`,
    (c, s) => `<path d="M14 22h36l5 30q1 8-8 8H17q-9 0-8-8z" fill="${s}" stroke="${c}" ${line}/><path d="M22 28v-10a10 10 0 0 1 20 0v10" fill="none" stroke="${c}" ${line}/>`,
    (c, s) => `<path d="M32 57C8 41 4 30 6 21 9 8 25 6 32 18 39 6 55 8 58 21c2 9-2 20-26 36z" fill="${s}" stroke="${c}" ${line}/>`,
    (c, s) => `<path d="M18 16h28q12 0 14 22 1 16-9 16-6 0-11-10H24q-5 10-11 10-10 0-9-16 2-22 14-22z" fill="${s}" stroke="${c}" ${line}/><path d="M22 24v12M16 30h12" stroke="${c}" ${line}/><circle cx="44" cy="30" r="4" fill="${c}"/>`]
  const W = 500, H = 312, X = 60, Y = 26, C = 5, R = 3
  const back = l => `<rect width="620" height="420" fill="${l[0]}"/><circle cx="540" cy="70" r="210" fill="${l[1]}"/><path d="M0 300q150-90 310-20t310-30v170H0z" fill="${l[2]}"/>`
  const pane = l => { const own = l[6]; return `<rect x="1.500" y="1.500" width="${W - 3}" height="${H - 3}" rx="20" fill="${l[3]}"/><path d="M1.500 50V21.500q0-20 20-20h${W - 43}q20 0 20 20V50z" fill="${l[4]}"/><rect x="1.500" y="1.500" width="${W - 3}" height="${H - 3}" rx="20" fill="none" stroke="${l[5]}" stroke-width="3"/>${['#febc2e', '#28c840', '#ff5f57'].map((c, i) => `<circle cx="${W - 88 + i * 29}" cy="26" r="9" fill="${l === looks[0] ? c : l[4] === l[5] ? l[3] : own[0][0]}"/>`).join('')}${things.map((d, i) => `<g transform="translate(${34 + i % 4 * 123} ${76 + floor(i / 4) * 116}) scale(1.150)">${d(...own[i])}</g>`).join('')}` }
  svg.innerHTML = `<defs><clipPath id="sty"><rect width="620" height="420" rx="24"/></clipPath><clipPath id="stw"><circle data-r="wave" r="0"/></clipPath><g id="stp" data-r="pane"></g>${range(C * R).map(i => `<clipPath id="stc${i}"><rect x="${i % C * W / C - .4}" y="${floor(i / C) * H / R - .4}" width="${W / C + .8}" height="${H / R + .8}"/></clipPath>`).join('')}</defs><g clip-path="url(#sty)"><g data-r="old"></g><g data-r="now" clip-path="url(#stw)"></g><g transform="translate(${X} ${Y})" data-r="bits">${range(C * R).map(i => `<g><g clip-path="url(#stc${i})"><use href="#stp"/></g></g>`).join('')}</g><use data-r="whole" href="#stp" x="${X}" y="${Y}"/><rect x="87" y="350" width="446" height="60" rx="18" fill="#07090b"/>${looks.map((l, i) => `<rect x="${108 + i * 61}" y="361" width="38" height="38" rx="12" fill="${['#3daee9', '#d946ef', '#f97316', '#ef4444', '#14b8a6', '#f472b6', '#eab308'][i]}"/>`).join('')}<rect data-r="pick" y="356" width="48" height="48" rx="16" fill="none" stroke="#fff" stroke-width="3"/></g>`
  const r = refs(svg), bits = [...r.bits.children]; let a = -1, b = -1
  return (t, p, lang, still) => {
    t += 1.400  // it starts with the window open
    const L = 3.200, n = floor(t / L), s = still ? 1.500 : t % L, to = n % looks.length, from = (n + looks.length - 1) % looks.length
    if (a !== from) { a = from; r.old.innerHTML = back(looks[from]) }
    if (b !== to) { b = to; r.now.innerHTML = back(looks[to]); r.pane.innerHTML = pane(looks[to]) }
    set(r.wave, { cx: 127 + to * 61, cy: 380, r: still ? 800 : ease(clamp(s / .7)) * 720 }); set(r.pick, { x: mix(103 + from * 61, 103 + to * 61, still ? 1 : ease(clamp(s / .3))) })
    const all = still || (s > 1.250 && s < 2.500); r.whole.setAttribute('opacity', all ? 1 : 0); r.bits.setAttribute('opacity', all ? 0 : 1)
    // the window comes in pieces and breaks in pieces, each look its own way
    bits.forEach((g, i) => {
      const c = i % C, w = floor(i / C), order = [c / C, (C - c) / C, w / R, (c + w) / (C + R), abs(c - 2) / 2.500][to % 5], come = ease(clamp((s - .25 - order * .4) / .5)), go = still ? 0 : clamp((s - 2.500 - order * .15) / .55), k = go ? go * go : 1 - come, cx = (c + .5) * W / C, cy = (w + .5) * H / R
      g.setAttribute('transform', `translate(${(cx + (go ? (c - 2) * 90 * k : 0)).toFixed(1)} ${(cy + (go ? 260 * k : -70 * k)).toFixed(1)}) rotate(${(k * ((i * 47) % 90 - 45)).toFixed(1)}) scale(${(1 - k * (go ? .5 : 1)).toFixed(3)}) translate(${-cx} ${-cy})`); g.setAttribute('opacity', go ? (1 - go * go * go).toFixed(2) : come > 0 ? 1 : 0)
    })
  }
}

/* Wakedrim: the night ends, the sun comes up and the alarm rings. */
function wakedrim(svg) {
  const stars = range(34).map(i => [(i * 137) % 600 + 10, (i * 59) % 190 + 14, 1 + i % 3 * .6])
  svg.innerHTML = `<defs><clipPath id="wc"><rect width="620" height="420" rx="24"/></clipPath><linearGradient id="wn" x2="0" y2="1"><stop stop-color="#080b24"/><stop offset="1" stop-color="#2c2560"/></linearGradient><linearGradient id="wd" x2="0" y2="1"><stop stop-color="#3b3a86"/><stop offset=".45" stop-color="#d8608a"/><stop offset=".8" stop-color="#ffb066"/></linearGradient></defs><g clip-path="url(#wc)"><rect width="620" height="420" fill="url(#wn)"/><rect data-r="dawn" width="620" height="420" fill="url(#wd)"/><g data-r="stars" fill="#fff">${stars.map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}"/>`).join('')}</g><g data-r="sun"><g data-r="rays" stroke="#ffe9b8" stroke-width="7" stroke-linecap="round">${range(12).map(i => `<path d="M0-88v-20" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="66" fill="#ffe9b8"/></g><path d="M0 330q110-50 230-18t230-12 160 4v116H0z" fill="#3a1f55"/><path d="M0 364q150-34 300-8t320-20v84H0z" fill="#1c1236"/></g>
    ${txt(36, 112, 92, '', 'data-r="time" fill="#fff" font-weight="800" letter-spacing="-4" style="font-variant-numeric:tabular-nums"')}<g data-r="card"><rect x="36" y="334" width="548" height="66" rx="20" fill="#fff" fill-opacity=".95"/>${txt(62, 375, 25, '', 'data-r="name" fill="#1c1236" font-weight="700"')}<rect data-r="track" x="504" y="350" width="58" height="34" rx="17"/><circle data-r="knob" cy="367" r="13" fill="#fff"/></g>`
  const r = refs(svg)
  return (t, p, lang) => {
    const s = t % 12, up = ease(s / 7) * (1 - ease((s - 11) / 1)), ring = s > 7 && s < 10.300, m = s < 11.500 ? 360 + floor(clamp(s / 7) * 30) : 360
    set(r.dawn, { opacity: up }); r.stars.setAttribute('opacity', (1 - up) * (.75 + .25 * sin(t * 3))); r.sun.setAttribute('transform', `translate(430 ${mix(440, 218, up).toFixed(1)})`); r.rays.setAttribute('transform', `rotate(${(t * 9).toFixed(1)}) scale(${ring ? 1 + abs(sin(t * 7)) * .1 : 1})`)
    say(r.time, `0${floor(m / 60)}:${String(m % 60).padStart(2, '0')}`); say(r.name, lang === 'pt' ? (ring ? 'Bom dia! Hora de acordar' : s >= 10.300 ? 'Desligado até amanhã' : 'Trabalho, 06:30') : ring ? 'Good morning! Time to wake up' : s >= 10.300 ? 'Off until tomorrow' : 'Work, 06:30')
    const on = s >= 10.300 && s < 11.500 ? 1 - ease((s - 10.300) * 5) : 1; r.knob.setAttribute('cx', mix(521, 545, on)); r.track.setAttribute('fill', on > .5 ? '#d8608a' : '#9a93a8'); r.card.setAttribute('transform', ring ? `translate(${(sin(t * 46) * 3.500).toFixed(1)} 0)` : '')
  }
}

/* Urnapad: the same note changes shape with the way each country votes. */
function urnapad(svg) {
  const row = (y, inner) => `<g transform="translate(0 ${y})">${inner}</g>`, bar = (x, y, w) => box(x, y, w, 12, 6, 'rule'), check = 'M8 24l11 12L42 6'
  const forms = [
    range(4).map(i => row(i * 70, bar(34, 12, 92) + bar(34, 34, 58) + range([4, 5, 3, 2][i]).map(k => `<rect x="${176 + k * 44}" y="0" width="38" height="52" rx="8" class="cell"/>${txt(195 + k * 44, 37, 30, '', `data-d="${i},${k}" text-anchor="middle" class="pen" font-weight="700"`)}`).join(''))).join(''),
    range(4).map(i => row(i * 70, `<rect x="34" y="0" width="50" height="50" rx="10" class="cell"/>` + (i === 1 ? '<path data-p="0" pathLength="1" d="M44 10l30 30" class="penline"/><path data-p="1" pathLength="1" d="M74 10L44 40" class="penline"/>' : '') + bar(108, 19, [190, 230, 160, 210][i]))).join(''),
    range(4).map(i => row(i * 70, `<circle cx="59" cy="25" r="25" class="cell"/>` + txt(59, 36, 30, '', `data-n="${i}" text-anchor="middle" class="pen" font-weight="700"`) + bar(108, 19, [210, 150, 240, 180][i]))).join(''),
    bar(34, 6, 330) + bar(34, 32, 250) + [0, 1].map(i => `<g transform="translate(${34 + i * 182} 92)"><rect width="162" height="104" rx="16" class="cell"/>${txt(81, 62, 34, '', `data-y="${i}" text-anchor="middle" class="pen" font-weight="700"`)}</g>`).join('') + `<path data-p="0" pathLength="1" d="${check}" transform="translate(88 214) scale(1.400)" class="penline"/>`]
  svg.innerHTML = `<g data-r="paper"><rect x="92" y="10" width="436" height="400" rx="20" class="paper"/><path d="M116 84h388" class="cut"/>${txt(126, 58, 28, '', 'data-r="title" class="pen" font-weight="700"')}<g data-r="steps">${range(4).map(i => `<circle cx="${436 + i * 20}" cy="49" r="5" class="rule"/>`).join('')}</g>${forms.map((f, i) => `<g data-r="form${i}" transform="translate(92 112)">${f}</g>`).join('')}</g><g data-r="pencil"><path d="M0 0l8-26 74-74 18 18-74 74z" class="hl"/><path d="M0 0l8-26 18 18z" class="tip"/></g>`
  const r = refs(svg), dots = [...r.steps.children], digits = ['9142', '92315', '934', '95'], rank = ['2', '1', '4', '3'], name = { pt: ['Um número', 'Um nome', 'Ordem de preferência', 'Sim ou não'], en: ['A number', 'One name', 'Ranked by preference', 'Yes or no'] }
  const q = (f, a) => [...r['form' + f].querySelectorAll(a)], D = q(0, '[data-d]'), X = q(1, '[data-p]'), N = q(2, '[data-n]'), Y = q(3, '[data-y]'), V = q(3, '[data-p]')[0]
  return (t, p, lang) => {
    const L = 4.800, f = floor(t / L) % 4, s = t % L, w = clamp((s - .5) / 2.700), turn = s < .35 ? 1 - ease(s / .35) : s > L - .3 ? -ease((s - L + .3) / .3) : 0; let tip = [360, 330]
    range(4).forEach(i => { r['form' + i].setAttribute('display', i === f ? '' : 'none'); dots[i].setAttribute('class', i === f ? 'hl' : 'rule') }); say(r.title, name[lang][f]); r.paper.setAttribute('transform', `translate(${(turn * 46).toFixed(1)} 0)`); r.paper.setAttribute('opacity', 1 - abs(turn))
    if (f === 0) { const n = w * 14; D.forEach((e, i) => { const [a, b] = e.dataset.d.split(','); say(e, i < n ? digits[a][b] : ''); if (i === min(13, floor(n))) tip = [292 + b * 44, 148 + a * 70] }) }
    if (f === 1) { const a = clamp(w * 4 - 1), b = clamp(w * 4 - 2.200); set(X[0], { 'stroke-dashoffset': 1 - a }); set(X[1], { 'stroke-dashoffset': 1 - b }); tip = b > 0 ? [mix(166, 136, b), mix(192, 222, b)] : [mix(136, 166, a), mix(192, 222, a)] }
    if (f === 2) { const order = [1, 0, 3, 2], n = w * 4.500; N.forEach((e, i) => say(e, order.indexOf(i) < n - .5 ? rank[i] : '')); tip = [158, 144 + order[min(3, floor(n))] * 70] }
    if (f === 3) { say(Y[0], lang === 'pt' ? 'Sim' : 'Yes'); say(Y[1], lang === 'pt' ? 'Não' : 'No'); const a = clamp(w * 2.500 - .6), b = clamp(a * 3), c = clamp(a * 1.500 - .5); set(V, { 'stroke-dashoffset': 1 - a }); tip = [180 + mix(mix(11, 27, b), 59, c), 326 + mix(mix(34, 50, b), 8, c)] }
    const out = ease((s - 3.400) / .5) + 1 - ease(s / .6); r.pencil.setAttribute('transform', `translate(${(tip[0] + out * 130).toFixed(1)} ${(tip[1] + out * 60 + sin(t * 24) * (w > 0 && w < 1 ? 2 : 0)).toFixed(1)})`); r.pencil.setAttribute('opacity', 1 - out)
  }
}

/* TuxVolt: the machine opens in layers; the pointer is its load, each core is a tower, and the color is the temperature. */
function tuxvolt(svg) {
  const stops = [[44, 37, 192], [160, 30, 166], [242, 72, 90], [255, 160, 46], [255, 242, 184]], heat = (v, a = 1) => { const u = clamp(v, 0, .999) * 4, i = floor(u), f = u - i; return `rgb(${stops[i].map((c, k) => Math.round(mix(c, stops[i + 1][k], f))).join(' ')} / ${a})` }
  const K = 62, at = (x, y, z) => [318 + (x - y) * .866 * K, 262 + (x + y) * .5 * K - z * K], face = pts => 'M' + pts.map(q => at(...q).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z', slab = (w, d, z) => face([[-w, -d, z], [w, -d, z], [w, d, z], [-w, d, z]])
  const cores = range(20).map(i => ({ x: -1.15 + i % 5 * .27, y: -.62 + floor(i / 5) * .27, p: i * 1.7, v: .2 })).sort((a, b) => a.x + a.y - b.x - b.y), cells = range(6), keys = range(48), flows = range(14)
  svg.innerHTML = `<g fill="none" stroke-width="1.6">${range(5).map(i => `<ellipse data-ring="${i}" cx="318" cy="352"/>`).join('')}</g><path data-r="base"/><path data-r="pcb"/><g data-r="traces" fill="none" stroke-width="1.5">${[[[-.6, -.2], [.2, .6], [1.6, .6]], [[-.4, -.5], [.5, -.5], [1, 0]], [[-1, .4], [-1.5, .9], [-1.5, 1]], [[0, 0], [.9, .9], [1.8, .9]], [[-1.2, -.7], [-1.7, -.7]]].map((l, i) => `<path data-line="${i}"/>`).join('')}</g><g data-r="cells">${cells.map(() => '<path/>').join('')}</g><g data-r="gpu"><path/><path/></g><g data-r="fans">${range(2).map(() => `<g><ellipse rx="34" ry="34" fill="none" stroke-width="3"/><g>${range(9).map(i => `<path d="M6-4Q18-18 31-10Q20-4 6 3z" transform="rotate(${i * 40})"/>`).join('')}</g></g>`).join('')}</g><path data-r="die"/><g data-r="cores">${cores.map(() => '<g><path/><path/><path/></g>').join('')}</g><g data-r="flow">${flows.map(() => '<circle r="3"/>').join('')}</g><path data-r="glass"/>
    ${txt(30, 84, 82, '', 'data-r="load" font-weight="800" letter-spacing="-3"')}${txt(32, 118, 24, '', 'data-r="temp" font-weight="600"')}${txt(32, 404, 19, '', 'data-r="cap"')}`
  const r = refs(svg), rings = [...svg.querySelectorAll('[data-ring]')], lines = [...svg.querySelectorAll('[data-line]')], routes = [[[-.6, -.2], [.2, .6], [1.6, .6]], [[-.4, -.5], [.5, -.5], [1, 0]], [[-1, .4], [-1.5, .9], [-1.5, 1]], [[0, 0], [.9, .9], [1.8, .9]], [[-1.2, -.7], [-1.7, -.7]]]
  let load = .4, warm = .4, turn = 0, before = 0
  return (t, p, lang, still) => {
    const want = p ? .12 + .88 * clamp((p.x - .05) / .9) : clamp(.48 + .4 * sin(t * .6) + .1 * sin(t * 2.3)), dt = clamp(t - before, 0, .1), soft = still ? 1 : .07; before = t; load = mix(load, want, soft); warm = mix(warm, load, still ? 1 : .025); turn += dt * (60 + 560 * warm)
    const open = .62 + .06 * sin(t * .8), z0 = -open, z1 = 0, z2 = 1 + open, paint = (e, d, fill, line, w = 1.8) => { set(e, { d, fill, stroke: line, 'stroke-width': w }) }
    paint(r.base, slab(2.15, 1.45, z0), heat(.1, .16), heat(.16, .9)); paint(r.pcb, slab(2, 1.3, z1), heat(.06, .2), heat(.2, .5), 1.2); paint(r.glass, slab(2.15, 1.45, z2), heat(.12, .10), heat(.22, .95)); paint(r.die, slab(0, 0, 0) && face([[-1.3, -.78, .03], [.1, -.78, .03], [.1, .36, .03], [-1.3, .36, .03]]), 'rgb(20 12 38 / .96)', heat(.25 + warm * .6, .95))
    lines.forEach((e, i) => set(e, { d: 'M' + routes[i].map(q => at(q[0], q[1], z1).map(v => v.toFixed(1)).join(' ')).join('L'), stroke: heat(.3 + warm * .4, .6) }))
    cells.forEach(i => paint(r.cells.children[i], face([[-1.7 + i * .58, .78, .02], [-1.2 + i * .58, .78, .02], [-1.2 + i * .58, 1.16, .02], [-1.7 + i * .58, 1.16, .02]]), heat(.14, i < 4 ? .9 : .14), heat(.2, .7), 1))
    paint(r.gpu.children[0], face([[.55, -.66, .03], [1.15, -.66, .03], [1.15, -.06, .03], [.55, -.06, .03]]), 'rgb(20 12 38 / .96)', heat(.2 + warm * .55)); paint(r.gpu.children[1], face([[.67, -.54, .09], [1.03, -.54, .09], [1.03, -.18, .09], [.67, -.18, .09]]), heat(.25 + warm * .6, .85), 'none')
    ;[[-1.66, -.1], [1.62, -.3]].forEach(([x, y], i) => { const g = r.fans.children[i], c = at(x, y, .05); g.setAttribute('transform', `matrix(.866 .5 -.866 .5 ${c[0].toFixed(1)} ${c[1].toFixed(1)}) scale(.72)`); set(g.children[0], { stroke: heat(.18 + warm * .4) }); g.children[1].setAttribute('transform', `rotate(${turn.toFixed(1)})`); g.children[1].setAttribute('fill', heat(.2 + warm * .4, .85)) })
    cores.forEach((c, i) => { c.v = mix(c.v, clamp(load * (1 + .55 * sin(t * 1.3 + c.p)), .04, 1), still ? 1 : .12); const h = .06 + c.v * .95, [x, y, w, z] = [c.x, c.y, .2, .04], g = r.cores.children[i].children, f = .26 + c.v * .62
      g[0].setAttribute('d', face([[x, y + w, z], [x + w, y + w, z], [x + w, y + w, z + h], [x, y + w, z + h]])); g[1].setAttribute('d', face([[x + w, y, z], [x + w, y + w, z], [x + w, y + w, z + h], [x + w, y, z + h]])); g[2].setAttribute('d', face([[x, y, z + h], [x + w, y, z + h], [x + w, y + w, z + h], [x, y + w, z + h]])); g[0].setAttribute('fill', heat(f - .2)); g[1].setAttribute('fill', heat(f - .12)); g[2].setAttribute('fill', heat(f + .06)) })
    flows.forEach(i => { const u = (i / flows.length + t * (.1 + .5 * load)) % 1, q = at(mix(.1, -.6, u), mix(.95, -.1, u), .05 + sin(u * 3.14) * .5); set(r.flow.children[i], { cx: q[0], cy: q[1], fill: heat(.5 + warm * .45, sin(u * 3.14)) }) })
    rings.forEach((e, i) => { const u = (i / 5 + t * .07) % 1; set(e, { rx: 40 + u * 250, ry: (40 + u * 250) * .34, stroke: heat(.9 - u * .8, (1 - u) * .55) }) })
    say(r.load, `${Math.round(load * 100)}%`); say(r.temp, `${Math.round(40 + warm * 48)} °C`); say(r.cap, lang === 'pt' ? 'O seu computador por dentro' : 'Inside your own computer')
  }
}

/* Vrumbi Clima: the character lives the weather of each hour: sunglasses, umbrella, leaves in the wind, a nightcap. */
function clima(svg) {
  // hour, temperature, sun, cloud, rain, night, name
  const day = [[9, 19, 1, 0, 0, 0, 0], [12, 24, 1, .4, 0, 0, 1], [15, 22, 0, 1, 1, 0, 2], [18, 20, 0, .9, 0, .4, 3], [21, 17, 0, 0, 0, 1, 4]], names = { pt: ['Sol', 'Sol com nuvens', 'Chuva', 'Nublado e ventando', 'Noite de céu limpo'], en: ['Sunny', 'Partly cloudy', 'Rain', 'Cloudy and windy', 'Clear night'] }
  const cloud = 'M28 60a28 28 0 0 1 4-55 44 44 0 0 1 82-6 34 34 0 0 1 22 61z', rays = (n, a, b, w) => range(n).map(i => `<path d="M0-${a}V-${b}" transform="rotate(${i * 360 / n})" stroke="#ffd25a" stroke-width="${w}" stroke-linecap="round"/>`).join(''), moon = r => `<path d="M${r * .35}-${r * .94}a${r} ${r} 0 1 0 ${r * .6} ${r * 1.3}a${r * .86} ${r * .86} 0 0 1-${r * .6}-${r * 1.3}z" fill="#f6efcf"/>`
  const small = [`<circle r="10" fill="#ffd25a"/>${rays(8, 15, 20, 3.500)}`, `<g transform="translate(8 -7)"><circle r="8" fill="#ffd25a"/>${rays(8, 12, 16, 3)}</g><path d="${cloud}" transform="translate(-23 -7) scale(.29)" fill="#fff"/>`, `<path d="${cloud}" transform="translate(-23 -16) scale(.31)" fill="#fff"/><path d="M-11 9l-4 10M1 9l-4 10M13 9l-4 10" stroke="#a9e2ff" stroke-width="3.500" stroke-linecap="round"/>`, `<path d="${cloud}" transform="translate(-24 -10) scale(.33)" fill="#fff"/>`, moon(16)]
  const town = [[0, 58, 80], [54, 44, 104], [102, 66, 66], [174, 40, 88], [220, 62, 108], [286, 48, 92], [338, 58, 116], [400, 44, 84], [448, 70, 118], [522, 46, 160], [572, 60, 100]], GY = 276
  const windows = town.flatMap(([x, w, h], k) => range(floor(h / 22) - 1).flatMap(r => range(floor(w / 16) - 1).map(c => [x + 9 + c * 16, GY - h + 12 + r * 22, (k * 7 + r * 5 + c * 3) % 4])))
  const tree = (x, s, n) => `<g transform="translate(${x} ${GY + 2}) scale(${s})"><path d="M-4 0h8l-1-34h-6z" fill="#6b4a35"/><g data-r="tree${n}"><circle cx="0" cy="-54" r="27" fill="#2f9a63"/><circle cx="-18" cy="-40" r="18" fill="#2a8a58"/><circle cx="18" cy="-42" r="19" fill="#37ab70"/></g></g>`
  const S = 1.720, CX = 372, CY = 157
  svg.innerHTML = `<defs><clipPath id="cc"><rect width="620" height="420" rx="24"/></clipPath><linearGradient id="cd" x2="0" y2="1"><stop stop-color="#1c74c8"/><stop offset=".72" stop-color="#8fd0f5"/></linearGradient><linearGradient id="cg" x2="0" y2="1"><stop stop-color="#3a5066"/><stop offset=".72" stop-color="#8399aa"/></linearGradient><linearGradient id="cn" x2="0" y2="1"><stop stop-color="#060f2b"/><stop offset=".72" stop-color="#33407f"/></linearGradient><radialGradient id="ch"><stop stop-color="#ffe9a3" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient><linearGradient id="cl" x2="0" y2="1"><stop stop-color="#ffe08a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></linearGradient></defs>
    <g clip-path="url(#cc)"><rect width="620" height="420" fill="url(#cd)"/><rect data-r="grey" width="620" height="420" fill="url(#cg)"/><rect data-r="night" width="620" height="420" fill="url(#cn)"/><g data-r="stars" fill="#fff">${range(26).map(i => `<circle data-star cx="${(i * 137) % 600 + 10}" cy="${(i * 67) % 150 + 12}" r="${1.400 + i % 3 * .8}"/>`).join('')}</g><path data-r="shot" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <g data-r="sun"><circle data-r="halo" r="130" fill="url(#ch)"/><g data-r="rays">${rays(12, 58, 76, 8)}</g><circle r="44" fill="#ffd25a"/></g><g data-r="moon"><circle r="110" fill="url(#ch)" opacity=".35"/>${moon(46)}</g>
    <g data-r="back" fill="#fff"><path d="${cloud}"/></g><g data-r="front" fill="#fff"><path d="${cloud}"/></g><g data-r="near" fill="#fff"><path d="${cloud}"/></g>
    <g data-r="town" fill="#123f70">${town.map(([x, w, h]) => `<rect x="${x}" y="${GY - h}" width="${w}" height="${h + 8}" rx="5"/>`).join('')}</g><g data-r="lights" fill="#ffdc7d">${windows.map(w => `<rect data-w="${w[2]}" x="${w[0]}" y="${w[1]}" width="8" height="11" rx="2"/>`).join('')}</g>
    ${tree(40, .95, 0)}${tree(318, .8, 1)}${tree(588, 1.050, 2)}<rect y="${GY}" width="620" height="150" fill="#22344f"/><rect y="${GY}" width="620" height="7" fill="#3c9d66"/><path d="M0 302H620" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-dasharray="34 26"/>
    <g data-r="puddle"><ellipse cx="${CX + 86}" cy="299" rx="104" ry="8" fill="#9fd4f5" opacity=".5"/>${range(5).map(i => `<ellipse data-ring="${i}" cy="${297 + i % 3 * 3}" fill="none" stroke="#d8f1ff" stroke-width="2.500"/>`).join('')}</g><path data-r="beam" d="M${CX + 46} 286l-70 24h-60l84-40zM${CX + 126} 286l70 24h60l-84-40z" fill="url(#cl)"/>
    <g data-r="hero"><ellipse cx="${CX + 86}" cy="294" rx="62" ry="7" fill="#000" opacity=".28"/>${character('feliz', { vivo: true, tamanho: 172 }).replace('<svg ', `<svg x="${CX}" y="${CY}" `)}<g transform="translate(${CX} ${CY}) scale(${S})">
      <g data-r="glasses"><path d="M31.500 40.500h17v7a8.500 8.500 0 0 1-17 0zM51.500 40.500h17v7a8.500 8.500 0 0 1-17 0z" fill="#10182b"/><path d="M30 42h40" stroke="#10182b" stroke-width="3.400" stroke-linecap="round"/><path d="M35.500 45l4.500 6M55.500 45l4.500 6" stroke="#fff" stroke-width="1.700" stroke-linecap="round" opacity=".75"/></g>
      <g data-wear><g data-r="brolly"><path d="M95 44L69-26" stroke="#f3ead6" stroke-width="3.200" stroke-linecap="round"/><g transform="translate(5 -24) rotate(-15 62 -4)"><path d="M0 2a60 46 0 0 1 120 0q-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0z" fill="#ffd25a"/><path d="M40 2a20 46 0 0 1 40 0q-10-8-20 0-10-8-20 0z" fill="#fff" opacity=".55"/><circle cx="60" cy="-46" r="3.500" fill="#f3ead6"/></g></g>
      <g data-r="cap"><path d="M29 22Q50-16 84 6q8 8 6 18-12-12-19 0z" fill="#5f7bf0"/><path d="M40 8l7 13M54 2l5 18" stroke="#fff" stroke-width="3" opacity=".6"/><rect x="26" y="18" width="48" height="8" rx="4" fill="#fff"/><circle data-r="pom" cx="90" cy="26" r="6" fill="#fff"/></g></g><g data-r="zz" fill="#fff">${range(3).map(i => `<text data-z="${i}" font-size="${11 + i * 4}" font-weight="800">z</text>`).join('')}</g></g></g>
    <g data-r="rain" stroke="#d3efff" stroke-width="4" stroke-linecap="round">${range(46).map(() => '<path d="M0 0l-6 20"/>').join('')}</g><g data-r="leaves">${range(9).map(i => `<path d="M0 0q8-10 18 0-10 8-18 0z" fill="${['#ffb44a', '#e9743b', '#ffd25a'][i % 3]}"/>`).join('')}</g><rect data-r="flash" width="620" height="420" fill="#fff" opacity="0"/></g>
    ${txt(34, 106, 104, '', 'data-r="value" fill="#fff" font-weight="800" letter-spacing="-4"')}${txt(38, 148, 28, '', 'data-r="name" fill="#fff" font-weight="700"')}
    <rect x="16" y="320" width="588" height="86" rx="20" fill="#0a1b38" fill-opacity=".58"/><rect data-r="on" y="327" width="110" height="72" rx="15" fill="#fff" fill-opacity=".24"/>${day.map((d, i) => `<g transform="translate(${77 + i * 116.500} 0)" fill="#fff"><g transform="translate(-29 364)">${small[i]}</g>${txt(24, 354, 20, d[0] + 'h', 'text-anchor="middle" font-weight="600"')}${txt(27, 385, 27, d[1] + '°', 'text-anchor="middle" font-weight="800"')}</g>`).join('')}`
  // put each thing on the part of the character that moves: the face looks around, the body sways
  const one = s => svg.querySelector(s), wear = one('[data-wear]'); wear.setAttribute('transform', 'translate(50 58) scale(.83333) translate(-50 -50)'); one('.vb-peso').append(wear); one('.vb-f').append(one('[data-r=glasses]'))
  const r = refs(svg), all = s => [...svg.querySelectorAll(s)], drops = [...r.rain.children], leaves = [...r.leaves.children], stars = all('[data-star]'), lit = all('[data-w]'), rings = all('[data-ring]'), zs = all('[data-z]'), hex = (a, b, u) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], u))).join()})`
  let at = null
  return (t, p, lang, still) => {
    const s = t / 4 % 5, want = p ? clamp(floor(p.x * 5), 0, 4) : null; let pos = floor(s) + ease((s % 1 - .8) / .2); if (want !== null) pos = at === null || still ? want : mix(at, want, .14); at = want === null ? null : pos
    const a = day[floor(pos) % 5], b = day[(floor(pos) + 1) % 5], u = pos % 1, m = k => mix(a[k], b[k], u), now = u < .5 ? a : b, [sun, sky, wet, dark] = [m(2), m(3), m(4), m(5)], dull = sky * (1 - sun), wind = dull * (1 - wet), full = clamp(dark * 2 - 1)
    r.grey.setAttribute('opacity', max(wet, dull * .9)); r.night.setAttribute('opacity', dark); r.stars.setAttribute('opacity', full); stars.forEach((e, i) => e.setAttribute('opacity', (.55 + .45 * sin(t * 2.600 + i * 2)).toFixed(2)))
    const f = t * .55 % 3; r.shot.setAttribute('d', f < .35 ? `M${330 + f * 520} ${20 + f * 190}l-46-17` : 'M0 0'); r.shot.setAttribute('opacity', f < .35 ? full * (1 - f / .35) : 0)
    r.sun.setAttribute('transform', `translate(510 ${mix(250, 84, sun).toFixed(1)})`); r.sun.setAttribute('opacity', sun); r.rays.setAttribute('transform', `rotate(${(t * 14).toFixed(1)}) scale(${(1 + .06 * sin(t * 2.500)).toFixed(3)})`); r.halo.setAttribute('r', 130 + 14 * sin(t * 1.800)); r.moon.setAttribute('transform', `translate(512 ${mix(260, 78, full).toFixed(1)})`); r.moon.setAttribute('opacity', full)
    const tint = hex([255, 255, 255], [176, 194, 208], max(wet, wind * .4)), put = (e, x, y, k, o) => { e.setAttribute('transform', `translate(${x.toFixed(1)} ${y}) scale(${k})`); e.setAttribute('opacity', o); e.setAttribute('fill', tint) }
    put(r.back, 250 + 26 * sin(t * .35) - (1 - clamp(sky * 2.500)) * 480, 44, 1, clamp(sky * 2) * .75); put(r.front, 448 + 12 * sin(t * .6) + (1 - clamp(sky * 2.500)) * 260, mix(96, 26, dull), mix(.82, 1.350, dull).toFixed(3), clamp(sky * 3)); put(r.near, 300 + 18 * sin(t * .45 + 2) + (1 - dull) * 420, 10, 1.150, dull)
    r.town.setAttribute('fill', hex([88, 150, 200], [16, 28, 66], max(dark, wet * .45))); r.lights.setAttribute('opacity', clamp(dark * 1.500 + wet * .35)); lit.forEach((e, i) => e.setAttribute('opacity', e.dataset.w === '0' ? .12 : e.dataset.w === '1' ? (sin(t * .7 + i) > -.3 ? 1 : .15) : .9))
    range(3).forEach(i => r['tree' + i].setAttribute('transform', `rotate(${(sin(t * (1.600 + wind * 2.500) + i) * (2 + wind * 8 + wet * 3) + wind * 6).toFixed(1)})`))
    r.glasses.setAttribute('transform', `translate(0 ${(-30 * (1 - ease(sun))).toFixed(1)})`); r.glasses.setAttribute('opacity', clamp(sun * 2 - .6)); r.brolly.setAttribute('transform', `rotate(${(sin(t * 2) * 2.500).toFixed(1)} 95 44) translate(95 44) scale(${max(.01, ease(wet)).toFixed(3)}) translate(-95 -44)`); r.brolly.setAttribute('opacity', clamp(wet * 3)); r.cap.setAttribute('transform', `translate(0 ${(-40 * (1 - ease(full))).toFixed(1)})`); r.cap.setAttribute('opacity', full); r.pom.setAttribute('cy', (26 + 2 * sin(t * 2.200)).toFixed(1))
    zs.forEach((e, i) => { const q = (t * .42 + i / 3) % 1; set(e, { x: (14 - q * 22 + 4 * sin(q * 7)).toFixed(1), y: (14 - q * 44).toFixed(1), opacity: full * sin(q * PI) }) }); r.hero.setAttribute('transform', `translate(${(wind * sin(t * 8) * 1.500).toFixed(1)} ${(abs(sin(t * 3)) * -5 * sun).toFixed(1)})`)
    r.beam.setAttribute('opacity', clamp(dark * 1.300) * .8); r.puddle.setAttribute('opacity', wet); rings.forEach((e, i) => { const q = (t * 1.300 + i * .23) % 1; set(e, { cx: 300 + (i * 83 + floor(t * 1.300 + i * .23) * 61) % 300, rx: 3 + q * 20, ry: 1 + q * 5, opacity: 1 - q }) })
    drops.forEach((d, i) => { const q = (t * 1.500 + i * .37) % 1, x = (i * 97) % 640, under = x > 385 && x < 615, y = mix(20, under ? 84 : 284, q); d.setAttribute('transform', `translate(${(x - q * 60).toFixed(1)} ${y.toFixed(1)})`); d.setAttribute('opacity', wet * .9) })
    leaves.forEach((e, i) => { const q = (t * .34 + i * .29) % 1; e.setAttribute('transform', `translate(${(q * 720 - 50).toFixed(1)} ${(150 + (i * 41) % 110 + 24 * sin(q * 9 + i)).toFixed(1)}) rotate(${(t * 190 + i * 70) % 360 | 0}) scale(1.150)`); e.setAttribute('opacity', wind) })
    const z = t % 4; r.flash.setAttribute('opacity', wet > .9 && z > 1.700 && z < 2 ? (2 - z) * .9 : 0)
    say(r.value, `${Math.round(m(1))}°`); say(r.name, names[lang][now[6]]); r.on.setAttribute('x', (22 + (pos >= 4 ? mix(4, 0, u) : pos) * 116.500).toFixed(1))
  }
}

/* Vrumbi Treino: laps on a track, with the heart beating below. */
function treino(svg) {
  const track = k => `M${170} ${40 + k * 22}H450a${108 - k * 22} ${108 - k * 22} 0 0 1 0 ${216 - k * 44}H170a${108 - k * 22} ${108 - k * 22} 0 0 1 0-${216 - k * 44}z`
  // one heartbeat: [moment, height] of each corner; the line is made of these corners, never of fixed steps of the screen
  const wave = (a, b, h, n) => range(n + 1).map(i => [mix(a, b, i / n), h * sin(i / n * PI)]), BEAT = [...wave(0, .12, 5, 8), [.17, 0], [.2, -9], [.26, 56], [.32, -18], [.36, 0], ...wave(.43, .62, 9, 10), [1, 0]]
  const height = v => { const x = (v % 1 + 1) % 1, i = BEAT.findIndex(q => q[0] > x), a = BEAT[i - 1], b = BEAT[i]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])) }
  const lane = 'M310 62H450a86 86 0 0 1 0 172H170a86 86 0 0 1 0-172H310'
  svg.innerHTML = `${range(3).map(k => `<path d="${track(k)}" class="lane"/>`).join('')}<path data-r="done" d="${lane}" class="ran"/><path data-r="run" d="${lane}" class="ran" pathLength="1"/><path d="M310 34v56" class="finish"/><circle data-r="halo" r="20" class="hl" opacity=".3"/><circle data-r="dot" r="11" class="hl dot"/>${txt(310, 152, 52, '', 'data-r="dist" text-anchor="middle" font-weight="800" letter-spacing="-1.500"')}${txt(310, 184, 23, '', 'data-r="pace" text-anchor="middle"')}<path data-r="ecg" class="ecg"/><circle data-r="lead" r="7" class="hl"/><g transform="translate(30 326)"><path data-r="heart" d="M0 14C-26-4-16-24-2-16L0-13 2-16C16-24 26-4 0 14z" class="hl"/></g>${txt(60, 336, 30, '', 'data-r="bpm" font-weight="700"')}`
  const r = refs(svg), total = r.run.getTotalLength()
  return (t, p, lang) => {
    const lap = t / 14 % 1, at = r.run.getPointAtLength(lap * total), km = 1 + (t / 14 % 12) * .4, sec = 322 + Math.round(6 * sin(t * .6)), rate = 148 + Math.round(5 * sin(t * .35)), k = t * 2.450, WIDE = 396, PACE = 124
    set(r.dot, { cx: at.x, cy: at.y }); set(r.halo, { cx: at.x, cy: at.y, r: 18 + 7 * abs(sin(t * 5)) }); r.run.setAttribute('stroke-dasharray', `${max(.0001, lap)} 2`); r.done.setAttribute('opacity', t > 14 ? .55 * (1 - ease(lap * 9)) : 0)
    const num = (v, d) => lang === 'pt' ? v.toFixed(d).replace('.', ',') : v.toFixed(d); say(r.dist, `${num(km, 2)} km`); say(r.pace, `${floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} /km`); say(r.bpm, `${rate} bpm`)
    const first = k - WIDE / PACE, at2 = v => [600 - (k - v) * PACE, 336 - height(v)], pts = [at2(first)]
    for (let b = floor(first); b <= k; b++) for (const q of BEAT) { const v = b + q[0]; if (q[0] < 1 && v > first && v < k) pts.push([600 - (k - v) * PACE, 336 - q[1]]) }
    pts.push(at2(k)); r.ecg.setAttribute('d', 'M' + pts.map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L')); set(r.lead, { cx: 600, cy: pts.at(-1)[1].toFixed(2) })
    // the heart swells when the peak comes in, and settles
    const since = ((k - .22) % 1 + 1) % 1, pulse = since < .1 ? ease(since / .1) : 1 - ease((since - .1) / .45); r.heart.setAttribute('transform', `scale(${(1.080 + .24 * max(0, pulse)).toFixed(3)})`)
  }
}

/* Software updates: a tower for each week of commits of each program, with the real numbers of the repositories; a version jumps out in the week it was released. */
function updates(svg) {
  const D = HISTORY.weeks, R = HISTORY.rows, TOP = max(...R.flatMap(row => row.c)), COL = [27.4, 4.1], ROW = [-9.6, 8.6], X = 116, Y = 112, at = (c, r) => [X + c * COL[0] + r * ROW[0], Y + c * COL[1] + r * ROW[1]], S = .8
  const quad = (c, r, h, s = S) => [[c, r], [c + s, r], [c + s, r + s], [c, r + s]].map(([a, b]) => { const [x, y] = at(a, b); return [x, y - h] })
  const towers = []; R.forEach((row, r) => row.c.forEach((n, c) => { if (n) towers.push({ r, c, h: 9 + 82 * Math.sqrt(n / TOP), n, v: row.v.find(x => x[0] === c)?.[1] || (Array.isArray(row.n) ? row.n : ''), k: row.k }) })); towers.sort((a, b) => a.r - b.r || a.c - b.c)
  svg.innerHTML = `${R.map((row, r) => range(D).map(c => `<path d="${line(quad(c, r, 0))}Z" class="soft"/>`).join('')).join('')}<path data-r="scan" class="hl" opacity=".22"/>${towers.map(q => `<g data-t style="--k:${q.k}"><path fill="color-mix(in srgb,var(--k) 62%,#000)"/><path fill="color-mix(in srgb,var(--k) 82%,#000)"/><path fill="var(--k)"/></g>`).join('')}
    ${txt(500, 42, 30, '', 'data-r="commits" text-anchor="end" font-weight="800" letter-spacing="-.6"')}${txt(500, 66, 18, 'commits', 'text-anchor="end"')}${txt(618, 42, 30, '', 'data-r="versions" text-anchor="end" font-weight="800" letter-spacing="-.6"')}${txt(618, 66, 18, '', 'data-r="word" text-anchor="end"')}${txt(0, 292, 19, '', 'data-r="day" font-weight="700"')}
    <g data-r="chip"><path data-r="stem" fill="none" stroke-width="2"/><rect data-r="plate" height="36" rx="10" y="-18"/>${txt(0, 7, 20, '', 'data-r="name" font-weight="700" text-anchor="middle" style="fill:#fff"')}</g>`
  const r = refs(svg), g = [...svg.querySelectorAll('[data-t]')].map(e => [...e.children]), first = new Date(HISTORY.first + 'T12:00'), out = towers.filter(q => q.v).sort((a, b) => a.c - b.c || a.r - b.r), size = towers.map(() => -1)
  // the days with more releases last longer: each version has its moment
  const step = range(D).map(c => .3 + out.filter(q => q.c === c).length * .34), start = step.map((_, c) => step.slice(0, c).reduce((a, b) => a + b, .3)), end = start[D - 1] + step[D - 1]
  return (t, p, lang) => {
    const s = (t + 2) % (end + 5), leave = 1 - ease((s - end - 3.8) / 1), day = max(0, start.findLastIndex(v => s >= v)), into = (s - start[day]) / step[day]
    let sum = 0, done = 0; for (const row of R) { row.c.forEach((n, c) => { if (c < day) sum += n; else if (c === day) sum += Math.round(n * clamp(into * 1.3)) }); for (const v of row.v) done += v[0] < day ? v[2] : v[0] === day ? Math.round(v[2] * clamp(into * 1.3)) : 0 }
    towers.forEach((q, i) => { const x = clamp((s - start[q.c] - q.r * .03) / .7), h = q.h * (1 - (1 - x) ** 3 * cos(x * 7)) * leave, near = p ? max(0, 1 - hypot(p.x * 620 - at(q.c, q.r)[0], p.y * 300 - at(q.c, q.r)[1]) / 70) * 16 * leave : 0, z = max(0, x > 0 ? h + near : 0); if (abs(z - size[i]) < .05) return; size[i] = z
      const a = quad(q.c, q.r, 0), b = quad(q.c, q.r, z); g[i][0].parentNode.setAttribute('visibility', z > .3 ? 'visible' : 'hidden'); g[i][0].setAttribute('d', line([a[1], a[2], b[2], b[1]]) + 'Z'); g[i][1].setAttribute('d', line([a[3], a[2], b[2], b[3]]) + 'Z'); g[i][2].setAttribute('d', line(b) + 'Z') })
    const c = min(D - S, day + clamp(into)); r.scan.setAttribute('d', line([at(c, -.2), at(c + S, -.2), at(c + S, R.length), at(c, R.length)]) + 'Z'); r.scan.setAttribute('visibility', s < end ? 'visible' : 'hidden')
    say(r.commits, String(sum)); say(r.versions, String(done)); say(r.word, lang === 'pt' ? 'versões' : 'releases'); const d = new Date(first); d.setDate(d.getDate() + day * 7); say(r.day, d.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }))
    // the version of the moment, tied to its tower; at rest, the last ones take turns
    const today = out.filter(q => q.c === day), q = s < end ? today[min(today.length - 1, floor((s - start[day]) / .34))] : null, w = s < end ? (s - start[day]) % .34 / .34 : 1
    const last = out.filter(q => q.c === out.at(-1).c), show = q || (s >= end ? last[floor((s - end) / 1.3) % last.length] : null); r.chip.setAttribute('visibility', show && leave > .9 ? 'visible' : 'hidden')
    if (show) { const [x, y] = at(show.c + S / 2, show.r + S / 2), top = y - show.h, label = Array.isArray(show.v) ? show.v[lang === 'pt' ? 0 : 1] : `${R[show.r].n} ${show.v}`, wide = label.length * 10.6 + 26, cx = clamp(x, wide / 2 + 2, 618 - wide / 2), cy = max(cx + wide / 2 > 420 ? 96 : 20, top - 46 - 8 * ease(w)); say(r.name, label); r.name.setAttribute('x', cx); r.name.setAttribute('y', cy + 7); set(r.plate, { x: cx - wide / 2, y: cy - 18, width: wide, fill: `color-mix(in srgb,${show.k} 78%,#000)` }); r.stem.setAttribute('d', line([[x, top], [x, cy + 18]])); r.stem.setAttribute('stroke', show.k) }
  }
}

/* At work, map: sheets of official data that rise over the base map. */
function layers(svg) {
  const at = (x, y, z) => [210 + (x - y) * 1.250, 150 + (x + y) * .5 - z], sheet = (z, s = 78) => line([at(-s, -s, z), at(s, -s, z), at(s, s, z), at(-s, s, z)]) + 'Z'
  svg.innerHTML = range(4).map(k => `<g data-r="g${k}"><path data-r="s${k}" class="sheet"/><path data-r="d${k}" class="${k === 3 ? 'hl' : 'trail'}"/></g>`).join('') + range(4).map(k => `<path data-r="lead${k}" class="ring2"/>` + txt(470, 0, 22, '', `data-r="t${k}" font-weight="600"`)).join('')
  const r = refs(svg), names = { pt: ['Mapa-base', 'Transporte', 'Clima', 'Áreas de risco'], en: ['Base map', 'Transport', 'Weather', 'Risk areas'] }
  const ring = (x, y, z, q) => line(range(25).map(i => at(x + cos(i / 24 * TAU) * q, y + sin(i / 24 * TAU) * q, z)))
  return (t, p, lang) => {
    const lift = p ? clamp(1.200 - p.y, .62, 1.080) : .85 + .2 * sin(t * .8), on = floor(t / 1.600) % 4
    range(4).forEach(k => {
      const z = -62 + k * 54 * lift + (k === on ? 5 : 0), c = at(78, -78, z); r['s' + k].setAttribute('d', sheet(z)); r['g' + k].setAttribute('class', k === on ? 'now' : '')
      const draw = [() => [-45, -8, 34].map(v => line([at(v, -78, z), at(v, 78, z)]) + line([at(-78, v, z), at(78, v, z)])).join(''), () => line([[-70, -50], [-20, -42], [0, 5], [42, 18], [66, 64]].map(q => at(...q, z))) + ring(0, 5, z, 7) + ring(42, 18, z, 7), () => [0, 1, 2].map(i => ring(-8, 6, z, (t * 14 + i * 20) % 60 + 4)).join(''), () => line([[-48, -30], [-8, -54], [22, -22], [4, 14], [-38, 10]].map(q => at(...q, z))) + 'Z' + line([[26, 30], [58, 24], [62, 54], [34, 60]].map(q => at(...q, z))) + 'Z'][k]
      r['d' + k].setAttribute('d', draw()); const y = c[1] + 2; r['lead' + k].setAttribute('d', `M${c[0] + 8} ${c[1]}H456`); r['t' + k].setAttribute('y', y + 5); say(r['t' + k], names[lang][k]); r['t' + k].setAttribute('opacity', k === on ? 1 : .62)
    })
  }
}

/* At work, network: traffic crosses the firewall; what should not come in stops there. */
function network(svg) {
  const wall = [196, 165], core = [330, 165], out = [52, 165], ends = [[520, 45], [520, 125], [520, 205], [520, 285]], rack = ([x, y]) => `${box(x, y - 28, 96, 56, 12, 'shell')}<path d="M${x + 16} ${y - 9}h36M${x + 16} ${y + 9}h36" class="ring"/><circle cx="${x + 76}" cy="${y - 9}" r="5" class="hl"/><circle cx="${x + 76}" cy="${y + 9}" r="5" class="mid"/>`
  svg.innerHTML = `<path d="M${out}L${core}${ends.map(e => `M${core}C430 ${core[1]} 420 ${e[1]} ${e}`).join('')}M${core}V${core[1]}" class="ring"/><g data-r="dots"></g><circle cx="${out[0]}" cy="${out[1]}" r="38" class="plate"/><path d="M14 165h76M52 127c-24 22-24 54 0 76M52 127c24 22 24 54 0 76" class="ring"/><circle cx="52" cy="165" r="38" class="ring"/>
    <g data-r="wall"><rect x="176" y="112" width="40" height="106" rx="9" class="hl"/><path d="M176 138h40M176 165h40M176 192h40M196 112v26M188 138v27M204 165v27M196 192v26" class="brick"/></g><rect x="286" y="137" width="88" height="56" rx="13" class="ink"/>${range(4).map(i => `<circle data-r="port${i}" cx="${303 + i * 18}" cy="165" r="5" class="hl"/>`).join('')}${ends.map(rack).join('')}${txt(196, 246, 20, 'Firewall', 'text-anchor="middle" font-weight="600"')}${txt(330, 222, 20, 'Switch', 'text-anchor="middle" font-weight="600"')}${txt(52, 232, 20, 'Internet', 'text-anchor="middle" font-weight="600"')}`
  const r = refs(svg), P = 9; r.dots.innerHTML = range(P).map(() => '<circle r="7"/>').join(''); const dots = [...r.dots.children], curve = (e, u) => { const a = 1 - u, b = [core, [430, core[1]], [420, e[1]], e]; return [0, 1].map(i => a ** 3 * b[0][i] + 3 * a * a * u * b[1][i] + 3 * a * u * u * b[2][i] + u ** 3 * b[3][i]) }
  return t => {
    let hit = 0
    dots.forEach((e, i) => { const bad = i % 4 === 3, u = (t * .23 + i / P) % 1; let x, y, o = 1; if (bad) { const q = u * 2.600; x = min(90 + q * 90, 168); y = 165; if (q > .87) { const b = clamp((q - .87) / .5); x = 168 - b * 34; y = 165 + (i > 4 ? -1 : 1) * b * 60; o = 1 - b; hit = max(hit, 1 - b) } } else if (u < .45) { x = mix(90, 330, u / .45); y = 165 } else { [x, y] = curve(ends[(i * 3 + floor(t * .23 + i / P)) % 4], (u - .45) / .55) } set(e, { cx: x, cy: y, opacity: o, class: bad ? 'bad' : 'hl' }) })
    r.wall.setAttribute('transform', `translate(${(hit * sin(t * 60) * 2.500).toFixed(1)} 0)`); range(4).forEach(i => r['port' + i].setAttribute('opacity', sin(t * 9 + i * 1.900) > 0 ? 1 : .3))
  }
}

/* Several small drawings taking turns in the same frame: [draw, seconds]. Each one keeps its own clock. */
const CHANGES = [(a, b) => `translate(0 ${(a * 22 - b * 22).toFixed(1)})`, (a, b) => `translate(${(a * 40 - b * 40).toFixed(1)} 0)`]
const series = parts => svg => {
  svg.innerHTML = parts.map(() => '<g></g>').join(''); const frames = [...svg.children], draws = parts.map(([make], i) => make(frames[i])), total = parts.reduce((a, [, s]) => a + s, 0)
  return (t, p, lang, still) => {
    let s = t % total, i = 0; while (s >= parts[i][1]) s -= parts[i++][1]
    const length = parts[i][1], out = ease((s - length + .4) / .4), come = 1 - ease(s / .45), first = t < length && i === 0
    frames.forEach((f, k) => f.setAttribute('display', k === i ? '' : 'none')); frames[i].setAttribute('opacity', still || first && s < length / 2 ? 1 : (1 - max(come, out)).toFixed(3)); frames[i].setAttribute('transform', still || first && s < length / 2 ? '' : CHANGES[i % CHANGES.length](come, out))
    draws[i](floor(t / total) * length + s, p, lang, still)
  }
}

/* TuxKeys, gamepad: the stick on the screen flies the ship and A shoots. */
function gamepad(svg) {
  const L = [98, 316], B = [522, 316], face = [['Y', 0, -42, '#ffd25a'], ['X', -42, 0, '#6aa8ff'], ['B', 42, 0, '#ff7d6b'], ['A', 0, 42, '#63d695']], stars = range(40).map(i => [(i * 137) % 620, (i * 71) % 420, 1 + i % 3 * .7]), glass = 'fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".45" stroke-width="2.5"'
  svg.innerHTML = `<defs><clipPath id="kg"><rect width="620" height="420" rx="24"/></clipPath><linearGradient id="ks" x2="0" y2="1"><stop stop-color="#0a1030"/><stop offset="1" stop-color="#2b2a6b"/></linearGradient></defs><g clip-path="url(#kg)"><rect width="620" height="420" fill="url(#ks)"/><g data-r="stars" fill="#fff">${stars.map(s => `<circle cx="${s[0]}" r="${s[2]}" opacity=".7"/>`).join('')}</g>
    <g data-r="rocks">${range(5).map(() => '<path d="M-24-6L-10-24 12-22 25-4 18 18-4 24-22 14z" fill="#8f86c9" stroke="#c9c2f2" stroke-width="3"/>').join('')}</g><g data-r="booms" fill="none" stroke="#ffcb57" stroke-width="5">${range(5).map(() => '<circle/>').join('')}</g><path data-r="shots" stroke="#ffcb57" stroke-width="5" stroke-linecap="round"/>
    <g data-r="ship"><path data-r="flame" d="M-9 20L0 48 9 20z" fill="#ff9a3d"/><path d="M0-34L12-4 34 18 12 16 8 24H-8L-12 16-34 18-12-4z" fill="#e8ecff"/><path d="M0-20l6 16H-6z" fill="#3f6bff"/></g>
    <g ${glass}><rect x="20" y="20" width="104" height="42" rx="14"/><rect x="496" y="20" width="104" height="42" rx="14"/><circle cx="${L[0]}" cy="${L[1]}" r="66"/></g>${txt(72, 48, 20, 'L1', 'fill="#fff" text-anchor="middle" font-weight="700"')}${txt(548, 48, 20, 'R1', 'fill="#fff" text-anchor="middle" font-weight="700"')}
    <circle data-r="knob" r="32" fill="#fff" fill-opacity=".82"/>${face.map((f, i) => `<circle data-r="b${i}" cx="${B[0] + f[1]}" cy="${B[1] + f[2]}" r="25" ${glass}/>${txt(B[0] + f[1], B[1] + f[2] + 8, 23, f[0], `fill="${f[3]}" text-anchor="middle" font-weight="800"`)}`).join('')}
    ${txt(310, 48, 26, '', 'data-r="score" fill="#fff" text-anchor="middle" font-weight="700" style="font-variant-numeric:tabular-nums"')}</g>`
  const r = refs(svg), rocks = [...r.rocks.children], booms = [...r.booms.children], dots = [...r.stars.children], way = t => .62 * sin(t * 1.150) + .3 * sin(t * 2.300 + 1), SH = .62
  return (t, p) => {
    const x = 310 + way(t) * 135, dx = clamp((way(t + .12) - way(t - .05)) * 4.200, -1, 1), y = 300
    r.ship.setAttribute('transform', `translate(${x.toFixed(1)} ${y}) rotate(${(dx * 16).toFixed(1)})`); r.flame.setAttribute('transform', `scale(1 ${(.8 + .35 * sin(t * 40)).toFixed(2)})`); set(r.knob, { cx: L[0] + dx * 34, cy: L[1] - 10 * abs(dx) })
    dots.forEach((e, i) => e.setAttribute('cy', (stars[i][1] + t * (30 + i % 3 * 34)) % 420))
    // a shot leaves every SH seconds from where the ship was; rock i is placed where shot i is going to pass
    const now = floor(t / SH); let shots = ''
    range(4).forEach(k => { const a = (now - k) * SH, age = t - a, sy = y - 40 - age * 330; if (a >= 0 && sy > (((now - k) % 2) ? -20 : 96)) shots += `M${(310 + way(a) * 135).toFixed(1)} ${sy.toFixed(1)}v-16` }); r.shots.setAttribute('d', shots || 'M0 0')
    range(5).forEach(k => { const n = 2 * (floor((now + 8) / 2) - k), a = n * SH, hit = a + (y - 40 - 96) / 330, q = t - hit, rx = 310 + way(a) * 135, alive = q < 0; rocks[k].setAttribute('transform', `translate(${rx.toFixed(1)} ${(80 + q * 62).toFixed(1)}) rotate(${(t * 40 + n * 50).toFixed(1)})`); rocks[k].setAttribute('opacity', alive ? 1 : 0); set(booms[k], { cx: rx, cy: 80, r: 12 + clamp(q / .4) * 40, opacity: alive ? 0 : 1 - clamp(q / .4) }) })
    const press = t % SH < .14; r.b3.setAttribute('fill-opacity', press ? .6 : .16); say(r.score, String(max(0, floor((now - 1) / 2)) * 50).padStart(4, '0'))
  }
}

/* TuxKeys, voice: the words appear as they are spoken. */
function voice(svg) {
  const says = { pt: 'Chego em dez minutos, pode pedir a pizza.', en: 'I will be there in ten minutes, order the pizza.' }
  svg.innerHTML = `${box(0, 24, 620, 150, 22)}${txt(30, 84, 30, '', 'data-r="one" font-weight="600"')}${txt(30, 130, 30, '', 'data-r="two" font-weight="600"')}<g data-r="bars">${range(31).map(() => '<rect width="9" rx="4.5" class="mid"/>').join('')}</g><circle data-r="halo" cx="310" cy="296" class="hl" opacity=".25"/><circle cx="310" cy="296" r="46" class="hl"/><path d="M310 268a11 11 0 0 1 11 11v16a11 11 0 0 1-22 0v-16a11 11 0 0 1 11-11zM290 292a20 20 0 0 0 40 0M310 313v11" class="turn" style="stroke:var(--bg)"/>${txt(310, 392, 20, '', 'data-r="note" text-anchor="middle"')}`
  const r = refs(svg), bars = [...r.bars.children]
  return (t, p, lang) => {
    const s = t % 5.600, words = says[lang].split(' '), n = clamp(floor((s - .5) / .36), 0, words.length), half = Math.ceil(words.length / 2), loud = n < words.length ? .35 + .65 * abs(sin(t * 5.300) * sin(t * 2.100 + 1)) : .06
    say(r.one, words.slice(0, min(n, half)).join(' ')); say(r.two, words.slice(half, max(half, n)).join(' ')); say(r.note, lang === 'pt' ? 'Sem internet: a voz não sai do computador' : 'No internet: the voice never leaves the computer')
    bars.forEach((e, i) => { const h = 8 + 74 * loud * abs(sin(t * 9 + i * 1.700)) * (1 - abs(i - 15) / 22), side = abs(i - 15) < 4; set(e, { x: 310 + (i - 15) * 19 - 4.500, y: 296 - h / 2, height: h, opacity: side ? 0 : 1 }) }); r.halo.setAttribute('r', 46 + loud * 26)
  }
}

/* Wakedrim, world clock: the bar moves the hour here and every city follows, with the sky of each place. */
function world(svg) {
  const cities = [['Nova York', 'New York', -2], ['Lisboa', 'Lisbon', 3], ['Tóquio', 'Tokyo', 12], ['Sydney', 'Sydney', 14]], skies = [[0, [43, 37, 102]], [5, [74, 60, 134]], [6.500, [232, 128, 106]], [9, [126, 190, 220]], [16, [126, 190, 220]], [18.300, [236, 138, 92]], [20, [88, 62, 140]], [24, [43, 37, 102]]]
  const sky = h => { const k = skies.findIndex((s, i) => h >= s[0] && h <= skies[i + 1]?.[0]), [a, b] = [skies[k], skies[k + 1]]; return `rgb(${a[1].map((v, i) => Math.round(mix(v, b[1][i], (h - a[0]) / (b[0] - a[0]))))})` }, clock = h => { const m = Math.round(h * 4) * 15; return `${String(floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
  svg.innerHTML = `<rect width="620" height="420" rx="24" fill="#0b0a12"/><rect data-r="here" x="22" y="20" width="576" height="138" rx="22" fill-opacity=".55"/>${txt(46, 54, 20, 'São Paulo', 'fill="#fff" opacity=".8"')}${txt(44, 112, 62, '', 'data-r="time" fill="#fff" font-weight="700" letter-spacing="-2" style="font-variant-numeric:tabular-nums"')}<path d="M272 98h296" stroke="#fff" stroke-opacity=".25" stroke-width="10" stroke-linecap="round"/><path data-r="fill" stroke="#ffa552" stroke-width="10" stroke-linecap="round"/><circle data-r="thumb" cy="98" r="17" fill="#fff"/>${txt(568, 136, 18, '', 'data-r="shift" fill="#fff" opacity=".8" text-anchor="end"')}
    ${cities.map((c, i) => `<g transform="translate(22 ${172 + i * 59})"><rect width="576" height="51" rx="15" fill="#1a1824"/><rect data-r="sky${i}" width="13" height="51" rx="6"/>${txt(34, 33, 22, '', `data-r="city${i}" fill="#fff" font-weight="600"`)}${txt(552, 36, 31, '', `data-r="hour${i}" fill="#fff" text-anchor="end" font-weight="600" style="font-variant-numeric:tabular-nums"`)}</g>`).join('')}`
  const r = refs(svg)
  return (t, p, lang) => {
    const move = p ? clamp((p.x - .44) / .48) * 24 - 12 : 9.500 * sin(t * .95), q = Math.round(move * 4) / 4, day = h => ((h % 24) + 24) % 24, base = day(9 + q), x = 420 + move / 12 * 148
    say(r.time, clock(base)); r.here.setAttribute('fill', sky(base)); r.thumb.setAttribute('cx', x); r.fill.setAttribute('d', `M272 98H${x.toFixed(1)}`); say(r.shift, `${q < 0 ? '−' : '+'}${floor(abs(q))}:${String(abs(q) % 1 * 60).padStart(2, '0')}`)
    cities.forEach((c, i) => { const h = day(base + c[2]); say(r['city' + i], lang === 'pt' ? c[0] : c[1]); say(r['hour' + i], clock(h)); r['sky' + i].setAttribute('fill', sky(h)) })
  }
}

/* Wakedrim, stopwatch and timers: the sun goes around once a minute (faster here) and three timers run at once. */
function timers(svg) {
  const C = [164, 210], R = 126, list = [['Macarrão', 'Pasta', 540], ['Chá', 'Tea', 180], ['Estudar', 'Study', 1500]], arc = (x, y, r, f) => { const a = clamp(f, .001, .999) * TAU; return `M${x} ${y - r}A${r} ${r} 0 ${a > PI ? 1 : 0} 1 ${(x + r * sin(a)).toFixed(2)} ${(y - r * cos(a)).toFixed(2)}` }, mmss = s => `${floor(s / 60)}:${String(floor(s % 60)).padStart(2, '0')}`
  svg.innerHTML = `<rect width="620" height="420" rx="24" fill="#0b0a12"/><circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="10"/><path data-r="ring" fill="none" stroke="#ffa552" stroke-width="10" stroke-linecap="round"/><circle data-r="halo" r="21" fill="#ffa552" opacity=".3"/><circle data-r="sun" r="13" fill="#ffa552"/>${txt(C[0], 216, 50, '', 'data-r="time" fill="#fff" text-anchor="middle" font-weight="600" letter-spacing="-1" style="font-variant-numeric:tabular-nums"')}${txt(C[0], 250, 19, '', 'data-r="lap" fill="#fff" opacity=".65" text-anchor="middle" style="font-variant-numeric:tabular-nums"')}
    ${list.map((l, i) => `<g transform="translate(330 ${48 + i * 112})"><rect width="268" height="100" rx="20" fill="#1a1824"/><circle cx="52" cy="50" r="30" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="7"/><path data-r="r${i}" fill="none" stroke="#ffa552" stroke-width="7" stroke-linecap="round"/><path d="M46 40v20M58 40v20" stroke="#ffa552" stroke-width="5" stroke-linecap="round"/>${txt(102, 53, 33, '', `data-r="t${i}" fill="#fff" font-weight="600" style="font-variant-numeric:tabular-nums"`)}${txt(102, 78, 18, '', `data-r="n${i}" fill="#fff" opacity=".65"`)}</g>`).join('')}`
  const r = refs(svg)
  return (t, p, lang) => {
    const v = t % 6.500 * 13, f = v % 60 / 60, a = f * TAU, at = { cx: C[0] + R * sin(a), cy: C[1] - R * cos(a) }, lap = floor(v / 24)
    r.ring.setAttribute('d', arc(C[0], C[1], R, f)); set(r.sun, at); set(r.halo, at); say(r.time, `${mmss(v)}${lang === 'pt' ? ',' : '.'}${String(floor(v * 100) % 100).padStart(2, '0')}`); say(r.lap, `${lang === 'pt' ? 'Volta' : 'Lap'} ${lap + 1}  ${mmss(v - lap * 24)}`)
    list.forEach((l, i) => { const left = l[2] * .7 - v; r['r' + i].setAttribute('d', arc(52, 50, 30, left / l[2])); say(r['t' + i], mmss(left)); say(r['n' + i], lang === 'pt' ? l[0] : l[1]) })
  }
}

/* Vrumbi Clima, radar: the last two hours of rain cross the map. */
function radar(svg) {
  const cells = range(9).map(i => [(i * 211) % 560 - 150, 50 + (i * 97) % 270, 40 + i * 37 % 46, i % 3]), colors = [['#2a8fd0', 1], ['#f3c533', .46], ['#e2542f', .25]]
  svg.innerHTML = `<defs><clipPath id="cr"><rect width="620" height="420" rx="24"/></clipPath><filter id="cf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs><g clip-path="url(#cr)"><rect width="620" height="420" fill="#16283c"/><path d="M-10 372q90-12 150-44t130-16 120 34 110-44 130-20v148H-10z" fill="#0c1826"/><g fill="none" stroke="#3b556f" stroke-width="3"><path d="M-10 250q120-60 300-50T630 90M290 200q-20-90 30-210M290 200q60 70 170 120M290 200Q160 190 110-10"/></g><g fill="none" stroke="#2c4359" stroke-width="2"><path d="M-10 130q160 30 300 70M290 200q150 20 340 10M200 -10q10 120 90 210"/></g>
    <g filter="url(#cf)" opacity=".86">${colors.map((c, k) => `<g data-r="c${k}" fill="${c[0]}">${cells.map(() => '<ellipse/>').join('')}</g>`).join('')}</g><circle data-r="pulse" cx="290" cy="200" fill="#ff5b1f"/><circle cx="290" cy="200" r="13" fill="#ff5b1f" stroke="#fff" stroke-width="5"/>
    <rect x="22" y="336" width="576" height="62" rx="20" fill="#0b1420" fill-opacity=".92"/><circle cx="56" cy="367" r="19" fill="none" stroke="#ff5b1f" stroke-width="2.5"/><path d="M50 358v18M62 358v18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M96 367h376" stroke="#fff" stroke-opacity=".25" stroke-width="8" stroke-linecap="round"/><path data-r="fill" stroke="#ff5b1f" stroke-width="8" stroke-linecap="round"/><circle data-r="thumb" cy="367" r="12" fill="#ff5b1f"/>${txt(576, 375, 25, '', 'data-r="time" fill="#fff" text-anchor="end" font-weight="700" style="font-variant-numeric:tabular-nums"')}${txt(24, 48, 25, '', 'data-r="say" fill="#fff" font-weight="700"')}</g>`
  const r = refs(svg), groups = colors.map((_, k) => [...r['c' + k].children])
  return (t, p, lang) => {
    const u = p ? clamp((p.x - .15) / .61) : clamp((t % 6.500 - .3) / 5.200), q = floor(u * 12) / 12 + ease(u * 12 % 1) / 12
    groups.forEach((g, k) => g.forEach((e, i) => { const c = cells[i], size = c[2] * colors[k][1] * (1 + .25 * sin(q * 5 + i)) * (k && c[3] >= 3 - k ? 0 : 1); set(e, { cx: c[0] + q * 330 + k * 5, cy: c[1] + sin(q * 4 + i) * 12 - q * 24, rx: size * 1.350, ry: size }) }))
    const wet = cells.some((c, i) => hypot((c[0] + q * 330 - 290) / 1.350, c[1] + sin(q * 4 + i) * 12 - q * 24 - 200) < c[2] * 1.050), x = 96 + q * 376, m = 1000 + Math.round(u * 12) * 10
    r.fill.setAttribute('d', `M96 367H${x.toFixed(1)}`); r.thumb.setAttribute('cx', x); say(r.time, `${floor(m / 60)}:${String(m % 60).padStart(2, '0')}`); say(r.say, lang === 'pt' ? (wet ? 'Chovendo onde você está' : 'Chuva por perto') : wet ? 'Raining where you are' : 'Rain nearby'); const z = t * .8 % 1; set(r.pulse, { r: 13 + z * 34, opacity: .5 * (1 - z) })
  }
}

/* TuxGrid: a window goes to the top, the panel of layouts comes down, a place lights up and the window snaps into it. */
function tuxgrid(svg) {
  const lay = [[[0, 0, .5, 1], [.5, 0, .5, 1]], [[0, 0, .5, 1], [.5, 0, .5, .5], [.5, .5, .5, .5]], [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]], [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]], [[0, 0, .25, 1], [.25, 0, .5, 1], [.75, 0, .25, 1]]]
  const D = [20, 20, 580, 360], P = [150, 34, 320, 56], cellAt = (d, c) => { const r = lay[d][c], w = 56, x0 = P[0] + 8 + d * 62, y0 = P[1] + 8; return [x0 + r[0] * w + 1.5, y0 + r[1] * 40 + 1.5, r[2] * w - 3, r[3] * 40 - 3] }
  const plan = [[1, 0], [2, 3], [4, 1], [0, 1], [3, 2]]
  let cells = ''; lay.forEach((l, d) => l.forEach((_, c) => { const [x, y, w, h] = cellAt(d, c); cells += `<rect data-c="${d}-${c}" x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3"/>` }))
  svg.innerHTML = box(...D, 16, 'scene') + box(30, 354, 560, 18, 4, 'soft', 'opacity=".18"') + `<rect data-r="ghost" rx="10" class="hl" opacity="0"/><rect data-r="mark" x="250" y="26" width="120" height="5" rx="2.5" class="soft"/><g data-r="panel"><rect x="${P[0]}" y="${P[1]}" width="${P[2]}" height="${P[3]}" rx="10" class="soft" opacity=".95"/><g class="mid">${cells}</g></g><g data-r="win"><rect data-r="wbox" rx="9" class="paper" stroke-width="2" style="stroke:var(--mid)"/><rect data-r="wbar" height="22" rx="9" class="soft"/>${range(4).map(i => `<rect data-line="${i}" height="6" rx="3" class="soft" opacity=".5"/>`).join('')}</g><circle data-r="tip" r="9" class="ac"/>` + txt(310, 410, 19, '', 'data-r="cap" text-anchor="middle" class="ink"')
  const r = refs(svg), lines = [...svg.querySelectorAll('[data-line]')], all = [...svg.querySelectorAll('[data-c]')]
  const free = [250, 170, 220, 150]
  return (t, p, lang) => {
    const L = 5.2, k = floor(t / L) % plan.length, s = t % L, [d, c] = plan[k], cell = cellAt(d, c)
    const area = lay[d][c], goal = [D[0] + 10 + area[0] * (D[2] - 20) + 4, D[1] + 10 + area[1] * (D[3] - 36) + 4, area[2] * (D[2] - 20) - 8, area[3] * (D[3] - 36) - 8]
    const go = ease((s - .3) / 1.1), open = ease((s - 1.1) / .35), aim = ease((s - 1.5) / .6), drop = ease((s - 2.5) / .35), back = ease((s - 4.5) / .5)
    const tip = [mix(mix(free[0] + free[2] / 2, 310, go), cell[0] + cell[2] / 2, aim), mix(mix(free[1] + 11, 96, go), cell[1] + cell[3] / 2, aim)]
    const mini = open * (1 - drop), sc = mix(1, .26, mini)
    let w = [tip[0] - free[2] / 2 * sc, tip[1] - 11 * sc, free[2] * sc, free[3] * sc]
    if (drop > 0) w = w.map((v, i) => mix(v, goal[i], drop))
    if (back > 0) w = w.map((v, i) => mix(v, free[i], back))
    set(r.wbox, { x: w[0], y: w[1], width: w[2], height: w[3] }); set(r.wbar, { x: w[0], y: w[1], width: w[2], height: min(22, w[3]) })
    lines.forEach((e, i) => set(e, { x: w[0] + 14, y: w[1] + 34 + i * 16, width: max(0, w[2] * [.6, .45, .7, .3][i] - 14), opacity: w[3] > 34 + i * 16 + 8 ? .5 : 0 }))
    set(r.panel, { transform: `translate(0 ${(-70 * (1 - open * (1 - drop))).toFixed(1)})`, opacity: open * (1 - drop) })
    set(r.mark, { opacity: (go > 0 && drop < 1 ? .9 : 0) * (1 - open) })
    const lit = aim > .9 && drop < 1; all.forEach(e => e.setAttribute('class', lit && e.dataset.c === `${d}-${c}` ? 'hl' : ''))
    set(r.ghost, { x: goal[0], y: goal[1], width: goal[2], height: goal[3], opacity: lit ? .3 : 0 })
    set(r.tip, { cx: tip[0], cy: tip[1], opacity: .7 * (go > 0 ? 1 : 0) * (1 - drop) })
    say(r.cap, lang === 'pt' ? 'Arraste ao topo, escolha o lugar, solte' : 'Drag to the top, pick a place, let go')
  }
}

/* TuxFiles, a whole visit: the window opens, the files change from a grid to a list, a search gathers what matches, a second
   panel opens and the files are copied to it, a picture is seen with the space bar, one goes to the bin and is brought back. */
function filesVisit(svg) {
  const KIND = { folder: ['#3daee9', '<path d="M-26-16q0-8 8-8h12l7 7h17q8 0 8 8v22q0 8-8 8h-36q-8 0-8-8z" fill="currentColor"/><path d="M-26-4h52" stroke="#fff" stroke-width="3" opacity=".5"/>'], photo: ['#e0508c', '<circle cx="9" cy="-9" r="5" fill="#fff"/><path d="M-20 16l13-17 9 10 6-6 12 13z" fill="#fff"/>'], music: ['#8b5cf6', '<path d="M-7 12v-26l17-5v26" stroke="#fff" stroke-width="4" fill="none"/><circle cx="-11" cy="13" r="5" fill="#fff"/><circle cx="6" cy="8" r="5" fill="#fff"/>'], pdf: ['#e5402e', '<path d="M-12-12h24M-12-2h24M-12 8h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'], video: ['#f59e0b', '<path d="M-7-12l19 12-19 12z" fill="#fff"/>'], sheet: ['#16a34a', '<path d="M-14-12h28v24h-28zM-14-2h28M-14 6h28M-3-12v24" stroke="#fff" stroke-width="3" fill="none"/>'], code: ['#0f766e', '<path d="M-6-10l-10 10 10 10M6-10l10 10-10 10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'] }
  const list = [['folder', 'Projetos', 'Projects'], ['photo', 'praia.jpg', 'beach.jpg'], ['pdf', 'contrato.pdf', 'contract.pdf'], ['music', 'trilha.mp3', 'track.mp3'], ['photo', 'montanha.jpg', 'mountain.jpg'], ['sheet', 'gastos.xlsx', 'budget.xlsx'], ['folder', 'Viagem', 'Trip'], ['video', 'clipe.mp4', 'clip.mp4'], ['photo', 'cidade.jpg', 'city.jpg'], ['code', 'app.qml', 'app.qml'], ['pdf', 'manual.pdf', 'manual.pdf'], ['photo', 'trilha.jpg', 'trail.jpg']]
  const n = list.length, hits = [1, 4, 8, 11], star = 4, gone = 5, X = 24, Y = 14, W = 572, H = 364, TOP = 104, BITS = 26
  const label = (i, rest) => `<g ${rest}><g data-s>${list[i][0] === 'folder' ? `<g style="color:${KIND.folder[0]}">${KIND.folder[1]}</g>` : `<rect x="-26" y="-26" width="52" height="52" rx="13" fill="${KIND[list[i][0]][0]}"/>${KIND[list[i][0]][1]}`}</g>${txt(0, 0, 15, '', 'data-t font-weight="600"')}<rect data-m height="7" rx="3.500" class="mid"/></g>`
  svg.innerHTML = `<defs><clipPath id="fvc"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="18"/></clipPath><clipPath id="fvp"><rect x="-110" y="-74" width="220" height="148" rx="12"/></clipPath></defs><ellipse cx="310" cy="392" rx="230" ry="9" class="soft"/><g data-r="win"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="18" class="paper"/><g clip-path="url(#fvc)"><rect x="${X}" y="${Y}" width="${W}" height="42" class="soft"/>
    <g data-r="tab">${box(X + 12, Y + 8, 128, 34, 10, 'paper')}${txt(X + 28, Y + 30, 16, '', 'data-r="t1" font-weight="700"')}</g><g data-r="tab2">${box(X + 148, Y + 8, 128, 34, 10, 'paper', 'opacity=".55"')}${txt(X + 164, Y + 30, 16, '', 'data-r="t2" font-weight="600"')}</g>${['#febc2e', '#28c840', '#ff5f57'].map((c, i) => `<circle cx="${X + W - 74 + i * 25}" cy="${Y + 21}" r="7" fill="${c}"/>`).join('')}
    <g data-r="find">${box(X + W - 246, Y + 51, 232, 32, 16, 'soft')}<circle cx="${X + W - 226}" cy="${Y + 65}" r="6" class="ring"/><path d="M${X + W - 221} ${Y + 70}l5 5" class="ring"/>${txt(X + W - 206, Y + 73, 17, '', 'data-r="word" font-weight="600"')}</g>${txt(X + 18, Y + 73, 18, '', 'data-r="path" font-weight="700"')}
    <g data-r="side"><rect x="0" y="${TOP}" width="300" height="290" class="soft"/>${txt(18, TOP + 26, 16, '', 'data-r="server" font-weight="700"')}<circle cx="262" cy="${TOP + 21}" r="13" class="ring" style="stroke:var(--mid);stroke-width:5"/><circle data-r="ring" cx="262" cy="${TOP + 21}" r="13" pathLength="1" stroke-dasharray="1" class="ring" style="stroke:var(--hl);stroke-width:5" transform="rotate(-90 262 ${TOP + 21})"/></g></g></g>
    <g data-r="bin"><path d="M-17-14h34l-4 34q-1 5-6 5h-14q-5 0-6-5z" class="hl"/><path data-r="lid" d="M-22-18h44M-7-18v-6h14v6" class="ring" style="stroke:var(--hl);stroke-width:5;stroke-linecap:round"/></g>
    ${range(n).map(i => label(i, `data-f="${i}"`)).join('')}${hits.map(i => label(i, `data-c="${i}"`)).join('')}${range(BITS).map(i => `<rect data-b width="9" height="9" rx="2" fill="${i % 4 ? '#16a34a' : '#fff'}"/>`).join('')}
    <g data-r="view"><rect data-r="dim" x="${X - 310}" y="${Y - 210}" width="${W}" height="${H}" rx="18" fill="#000" opacity=".55"/><g data-r="shot"><g clip-path="url(#fvp)"><rect x="-110" y="-74" width="220" height="148" fill="#ff9a5a"/><rect x="-110" y="-20" width="220" height="60" fill="#ffc48a"/><circle data-r="sun" r="17" fill="#fff3cf"/><path data-r="far" d="M-170 40l60-66 44 42 52-74 62 78 40-34 60 54v40H-170z" fill="#7a3b78"/><path data-r="near" d="M-190 58l80-44 70 34 60-40 90 44 60-20v60H-190z" fill="#3a1b52"/></g></g></g>${txt(310, 412, 19, '', 'text-anchor="middle" data-r="cap" font-weight="600"')}`
  const r = refs(svg), F = [...svg.querySelectorAll('[data-f]')], C = [...svg.querySelectorAll('[data-c]')], B = [...svg.querySelectorAll('[data-b]')].map((e, i) => ({ e, a: i * 2.4, v: 40 + (i * 37) % 90, x: i % 5 * 11 - 22, y: floor(i / 5) * 11 - 26 })), near = F.map(() => 0)
  const spring = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.exp(-6 * q) * cos(q * 9)
  // each arrangement: where file i goes, [x, y, size, seen, how much of a line of a list it is]
  const grid = i => [X + 62 + i % 6 * 90, TOP + 46 + floor(i / 6) * 118, 1, 1, 0], rows = i => [X + 34, TOP + 12 + i * 21.4, .34, 1, 1], half = i => [X + 48 + i % 4 * 66, TOP + 40 + floor(i / 4) * 82, .72, 1, 0], pack = i => [140 + hits.indexOf(i) * 114, 236, 1.5, 1, 0]
  const T = [0, 2.5, 4.9, 8, 11.700, 14.300, 17.600, 18.900], put = (g, x, y, z, rot, seen, row, i, lang, text = 1) => {
    set(g, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, opacity: seen.toFixed(3) }); const [s, t, m] = g.children
    set(s, { transform: `rotate(${rot.toFixed(1)}) scale(${z.toFixed(3)})` }); say(t, list[i][lang === 'pt' ? 1 : 2]); set(t, { x: mix(0, 24, row).toFixed(1), y: mix(z * 26 + 20, 5, row).toFixed(1), 'font-size': z < .8 && row < .5 ? 11.500 : 15, 'text-anchor': row > .5 ? 'start' : 'middle', opacity: text * (abs(row - .5) * 2) }); set(m, { x: 330, y: -3, width: row > .5 ? (40 + (i * 53) % 130) * (row - .5) * 2 : 0 })
  }
  return (t, p, lang) => {
    const s = t % T[7], pt = lang === 'pt', since = k => s - T[k], open = spring(s / 1.1), shut = ease(since(6) / .7), word = (pt ? 'fotos' : 'photos').slice(0, clamp(floor((since(2) - .3) / .13), 0, 6)), found = since(2) > 1.1 && s < T[3], split = ease(since(3) / .6) * (1 - ease((since(4) + .35) / .4))
    r.win.setAttribute('transform', `translate(310 ${mix(400, 210, open)}) scale(${(open * (1 - shut)).toFixed(3)} ${(open * (1 - shut * .98)).toFixed(3)}) rotate(${((1 - open) * -16).toFixed(1)}) translate(-310 -210)`)
    say(r.t1, pt ? 'Documentos' : 'Documents'); say(r.t2, pt ? 'Imagens' : 'Pictures'); say(r.path, pt ? 'Início / Documentos' : 'Home / Documents'); say(r.server, pt ? 'Servidor' : 'Server'); say(r.word, s > T[2] && s < T[3] + .2 ? word + (floor(t * 2.4) % 2 ? '' : '|') : pt ? 'Pesquisar' : 'Search')
    r.tab.setAttribute('transform', `translate(0 ${((1 - spring((s - .5) / .7)) * -50).toFixed(1)})`); r.tab2.setAttribute('transform', `translate(0 ${((1 - spring((s - .7) / .7)) * -50).toFixed(1)})`)
    r.side.setAttribute('transform', `translate(${mix(X + W + 10, 310, split).toFixed(1)} 0)`)
    F.forEach((g, i) => {
      const hit = hits.includes(i), from = [grid, rows, i => hit && found ? pack(i) : rows(i), half, grid, grid, grid], k = max(0, T.findIndex((_, j) => s < T[j + 1])), before = k === 0 ? grid : k === 3 ? (hit ? pack : rows) : k === 4 ? half : k === 2 ? rows : from[k - 1], after = from[k]
      const start = k === 2 ? 1.1 : 0, q = clamp((since(k) - start - i * .032) / .8), e = spring(q), a = before(i), b = after(i), arc = -sin(PI * q) * (k === 3 ? 60 : 34) * (i % 2 ? 1 : .5)
      let [x, y, z, , row] = a.map((v, j) => mix(v, b[j], j === 4 ? ease(q) : e)), seen = 1, rot = sin(PI * q) * (i % 2 ? 24 : -24) * (k === 1 || k === 3 ? 1 : .4); y += k ? arc : 0
      if (k === 0) { const o = spring((s - .55 - i * .06) / .9); z *= max(0, o); y += (1 - o) * 60; seen = clamp(o * 3); rot = (1 - o) * 40 }
      if (!hit && s > T[2] + 1 && s < T[3] + 1.2) { const f = ease((since(2) - 1.1 - i * .03) / .5), back = ease((since(3) - .1 - i * .02) / .6); seen = max(1 - f, back); y += (1 - seen) * 50; z *= .4 + .6 * seen; if (back > 0 && back < 1) [x, y] = [half(i)[0], half(i)[1] + (1 - back) * 50] }
      if (hit && found) y += sin(t * 3 + i) * 5
      if (i === gone && s > T[5]) { const f = ease((since(5) - .4) / .55), back = spring((since(5) - 2.1) / .8); if (since(5) < 2.1) { z *= 1 + sin(PI * f) * .3; seen = f < .5 ? 1 : 0 } else { z *= back; seen = clamp(back * 3) } }
      const close = p && !shut && hypot(p.x * 620 - x, p.y * 420 - y) < 34 ? 1 : 0; near[i] += (close - near[i]) * .2; z *= 1 + near[i] * .24
      if (shut > 0) { const f = ease((since(6) - i * .02) / .55); x = mix(x, 310, f); y = mix(y, 210, f); z *= 1 - f; rot += f * 200; seen = 1 - f }
      put(g, x, y, z, rot, seen, row, i, lang, k === 0 ? clamp((s - 1.4) * 3) : 1 - shut * 3)
    })
    // the copies: each one flies to the other panel, and the ring of the queue closes with the last
    let sent = 0
    C.forEach((g, j) => { const i = hits[j], q = clamp((since(3) - 1.1 - j * .3) / .9), e = ease(q), a = half(i), b = [364 + j % 2 * 108, TOP + 92 + floor(j / 2) * 98]; sent += e / 4; put(g, mix(a[0], b[0], e), mix(a[1], b[1], e) - sin(PI * q) * 90, mix(.72, 1, e) + sin(PI * q) * .35, e * 360, q > 0 ? split : 0, 0, i, lang, q >= 1 ? 1 : 0) })
    set(r.ring, { 'stroke-dashoffset': (1 - sent).toFixed(3) })
    // the space bar: the picture grows out of its icon, seen in depth, and goes back
    const v = spring((since(4) - .7) / .8) * (1 - ease((since(4) - 2.150) / .4)), g = grid(star), vx = mix(g[0], 310, clamp(v)), vy = mix(g[1], 214, clamp(v)), look = p ? p.x - .5 : sin(t * .9) * .5
    set(r.view, { display: v > .01 ? '' : 'none' }); set(r.dim, { opacity: .5 * clamp(v), transform: 'translate(310 210)' }); set(r.shot, { transform: `translate(${vx.toFixed(1)} ${vy.toFixed(1)}) scale(${(v * 1.750).toFixed(3)})` }); set(r.sun, { cx: 44 - look * 10, cy: -26 - look * 12 }); set(r.far, { transform: `translate(${(look * -22).toFixed(1)} 0)` }); set(r.near, { transform: `translate(${(look * -48).toFixed(1)} 0)` })
    // to the bin in pieces, and back whole
    const d = since(5), here = d > 0 ? spring(d / .5) * (1 - ease((d - 2.7) / .4)) : 0, home = grid(gone); set(r.bin, { transform: `translate(310 340) scale(${max(0, here * 1.200).toFixed(3)})`, opacity: clamp(here * 2) }); set(r.lid, { transform: d > .4 && d < 2.500 ? `rotate(${(-34 * (ease((d - .4) / .2) - ease((d - 1.200) / .2) + ease((d - 1.900) / .15) - ease((d - 2.300) / .2))).toFixed(1)} 22 -18)` : '' })
    B.forEach((b, i) => { const q = d < 1.750 ? clamp((d - .66 - i * .012) / .75) : 1 - clamp((d - 1.850 - i * .008) / .6), on = q > 0 && q < 1; set(b.e, { opacity: on ? 1 : 0 }); if (on) { const e = q * q, burst = sin(PI * min(1, q * 1.200)) * b.v; set(b.e, { transform: `translate(${(mix(home[0] + b.x, 306, e) + cos(b.a) * burst).toFixed(1)} ${(mix(home[1] + b.y, 326, e) + sin(b.a) * burst * .8).toFixed(1)}) rotate(${(q * 420 + i * 30).toFixed(0)}) scale(${(1.200 - q * .6).toFixed(2)})` }) } })
    const caps = pt ? ['Um gerenciador de arquivos igual em todo Linux', 'Grade ou lista, com um toque', 'Pesquisa nas pastas e dentro dos arquivos', 'Dois painéis e fila de cópias', 'Prévia com a barra de espaço', d < 1.8 ? 'Excluir' : 'Desfazer', ''] : ['A file manager that is the same on every Linux', 'Grid or list, with one touch', 'Search in folders and inside files', 'Two panels and a copy queue', 'Preview with the space bar', d < 1.8 ? 'Delete' : 'Undo', '']
    const k = max(0, T.findIndex((_, j) => s < T[j + 1])); say(r.cap, caps[k]); set(r.cap, { opacity: ease(since(k) / .3), transform: `translate(0 ${((1 - ease(since(k) / .35)) * 12).toFixed(1)})` })
  }
}

/* TuxGrid, the shared borders: windows that touch are resized together, and the layout changes with all of them in it. */
function gridBorders(svg) {
  const lay = [[[0, 0, .5, 1], [.5, 0, .5, .5], [.5, .5, .25, .5], [.75, .5, .25, .5]], [[0, 0, .25, 1], [.25, 0, .5, .5], [.25, .5, .5, .5], [.75, 0, .25, 1]], [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]], [[0, 0, .6, .7], [.6, 0, .4, .35], [.6, .35, .4, .65], [0, .7, .6, .3]]]
  const D = [24, 20, 572, 352]
  const colors = ['#2f7de1', '#e0508c', '#f0a020', '#19a974']
  svg.innerHTML = box(...D, 18, 'scene') + range(4).map(i => `<g data-w="${i}"><rect rx="11" class="paper" style="stroke:${colors[i]}" stroke-width="2.500"/><rect height="24" rx="9" fill="${colors[i]}"/>${range(5).map(() => `<rect rx="4" fill="${colors[i]}"/>`).join('')}</g>`).join('') + `<rect data-r="edge" rx="4" class="hl"/><circle data-r="tip" r="11" class="ink" stroke="var(--bg)" stroke-width="4"/>` + txt(310, 410, 19, '', 'data-r="cap" text-anchor="middle" font-weight="600"')
  const r = refs(svg), wins = [...svg.querySelectorAll('[data-w]')]
  return (t, p, lang) => {
    const L = 3.400, k = floor(t / L), s = t % L, a = lay[k % 4], b = lay[(k + 1) % 4], pull = sin(clamp((s - .4) / 1.700) * TAU) * .13, held = s > .3 && s < 2.200, split = a[0][0] + a[0][2], tall = k % 2 === 1
    // the border under the pointer: the windows on both sides follow it
    const cut = a[1][1] + a[1][3], bend = c => { let [x, y, w, h] = c, x2 = x + w, y2 = y + h; const m = v => !tall && abs(v - split) < .001 ? v + pull : tall && abs(v - cut) < .001 ? v + pull : v; if (!tall) { x = m(x); x2 = m(x2) } else { y = m(y); y2 = m(y2) } return [x, y, x2 - x, y2 - y] }
    wins.forEach((g, i) => {
      const from = bend(a[i]), q = clamp((s - 2.300 - i * .09) / .85), e = q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.exp(-6 * q) * cos(q * 9), at = from.map((v, j) => mix(v, b[i][j], e)), x = D[0] + 8 + at[0] * (D[2] - 16) + 4, y = D[1] + 8 + at[1] * (D[3] - 16) + 4, w = max(20, at[2] * (D[2] - 16) - 8), h = max(20, at[3] * (D[3] - 16) - 8), turn = sin(PI * q) * (i % 2 ? 9 : -9)
      set(g, { transform: `rotate(${turn.toFixed(2)} ${(x + w / 2).toFixed(1)} ${(y + h / 2).toFixed(1)})` }); const [body, bar, ...bits] = g.children; set(body, { x, y, width: w, height: h }); set(bar, { x, y, width: w, height: 24 })
      // what is inside follows the size: a page, a picture wall, a player, a chart
      const px = x + 14, py = y + 36, iw = w - 28, ih = h - 50
      bits.forEach((e, j) => { let q2 = [px, py + j * 17, iw * [1, .8, .92, .55, .7][j], 8]; if (i === 1) { const c = iw > 170 ? 3 : 2, cw = (iw - (c - 1) * 8) / c, rh = (ih - 8) / 2; q2 = [px + j % c * (cw + 8), py + floor(j / c) * (rh + 8), cw, rh] } if (i === 3) { const cw = (iw - 32) / 5, bh = ih * (.35 + .6 * abs(sin(t * 1.300 + j * 1.100))); q2 = [px + j * (cw + 8), py + ih - bh, cw, bh] } set(e, { x: q2[0].toFixed(1), y: q2[1].toFixed(1), width: max(0, q2[2]).toFixed(1), height: max(0, q2[3]).toFixed(1), opacity: q2[1] + q2[3] <= y + h - 4 && q2[3] > 2 ? .55 : 0 }) })
    })
    const ex = D[0] + 8 + (split + pull) * (D[2] - 16), ey = D[1] + 8 + (cut + pull) * (D[3] - 16), wide = a[1][0] + a[1][2] / 2
    set(r.edge, tall ? { x: D[0] + 8 + a[1][0] * (D[2] - 16) + 8, y: ey - 3, width: a[1][2] * (D[2] - 16) - 16, height: 6 } : { x: ex - 3, y: D[1] + 16, width: 6, height: D[3] - 32 }); set(r.edge, { opacity: held ? 1 : 0 }); set(r.tip, tall ? { cx: D[0] + 8 + wide * (D[2] - 16), cy: ey } : { cx: ex, cy: 196 }); set(r.tip, { opacity: held ? 1 : 0 })
    say(r.cap, held ? (lang === 'pt' ? 'Puxe a borda: as janelas vizinhas acompanham' : 'Pull the border: the windows beside it follow') : (lang === 'pt' ? 'Troque o modelo com todas as janelas' : 'Change the layout with every window in it'))
  }
}

/* TuxJoy, what can be adjusted: the lights around the sticks, the vibration, and each controller, taken off the screen, turning by itself. */
function joyLights(svg) {
  const N = 28, seg = (n, x, y) => range(N).map(i => { const a = i / N * TAU, b = (i + .72) / N * TAU, q = (r, v) => `${(x + cos(v) * r).toFixed(1)} ${(y + sin(v) * r).toFixed(1)}`; return `<path data-g="${n}" d="M${q(44, a)}A44 44 0 0 1 ${q(44, b)}" stroke-width="11" fill="none"/>` }).join('')
  const L = [124, 210], R = [496, 210], gem = i => ['#ffd23f', '#ff5f57', '#28c840', '#3da5ff'][i], tiny = 'M14-52h16v104h-10q-26 0-28-24l-2-54q0-26 24-26z'
  svg.innerHTML = `<g style="fill:#f1f2f7;--ink:#f1f2f7;--soft:#2a2d39;--mid:#5b6074;--scene:#0e1017">${range(4).map(i => `<circle data-v="${i}" fill="none" style="stroke:var(--hl)" stroke-width="4"/>`).join('')}
    <g data-r="mid"><rect x="164" y="62" width="292" height="296" rx="18" class="shell"/><rect x="178" y="76" width="264" height="268" rx="10" class="scene"/>
      <g data-r="p0"><g>${range(36).map(i => `<path d="M310 116v-14" stroke="hsl(${i * 10} 88% 60%)" stroke-width="11" transform="rotate(${i * 10} 310 182)"/>`).join('')}</g><circle data-r="pin" r="10" fill="#fff"/><circle data-r="pick" cx="310" cy="182" r="40"/></g>
      <g data-r="p1">${range(23).map(i => `<rect data-e x="${205 + i * 9.400}" width="6" rx="3" class="hl"/>`).join('')}</g>
      <g data-r="p2">${[256, 364].map((x, n) => `<g transform="translate(${x} 176)"><circle r="68" fill="none" stroke="var(--mid)" stroke-width="2"/><path data-r="arc${n}" fill="none" style="stroke:var(--hl)" stroke-width="7" stroke-linecap="round"/><g data-r="mini${n}"><path d="${tiny}" transform="scale(${n ? -.8 : .8} .8) translate(-8 0)" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/></g>${txt(0, 98, 20, '', `data-r="deg${n}" text-anchor="middle" font-weight="700"`)}</g>`).join('')}</g>
      ${txt(310, 322, 22, '', 'data-r="cap" text-anchor="middle" font-weight="700"')}</g>
    <g data-r="left"><path d="M108 48h48v324h-26q-60 0-66-70l-6-172q0-82 50-82z" class="shell"/><path d="M106 48q-38 2-46 44h96V48z" fill="var(--mid)" opacity=".55"/>${seg(0, 110, 150)}<circle cx="110" cy="150" r="32" fill="#14161e"/><circle data-r="s0" r="23" fill="#4a4f63"/>${range(4).map(i => `<rect data-b x="${100 + cos(i * PI / 2) * 23}" y="${258 + sin(i * PI / 2) * 23}" width="21" height="21" rx="5"/>`).join('')}<circle cx="138" cy="96" r="5" class="mid"/></g>
    <g data-r="right"><path d="M512 48h-48v324h26q60 0 66-70l6-172q0-82-50-82z" class="shell"/><path d="M514 48q38 2 46 44h-96V48z" fill="var(--mid)" opacity=".55"/>${seg(1, 510, 262)}<circle cx="510" cy="262" r="32" fill="#14161e"/><circle data-r="s1" r="23" fill="#4a4f63"/>${range(4).map(i => `<circle data-b cx="${510 + cos(i * PI / 2) * 24}" cy="${146 + sin(i * PI / 2) * 24}" r="11"/>`).join('')}<circle cx="482" cy="96" r="5" class="mid"/></g></g>`
  const r = refs(svg), G = [0, 1].map(n => [...svg.querySelectorAll(`[data-g="${n}"]`)]), V = [...svg.querySelectorAll('[data-v]')], B = [...svg.querySelectorAll('[data-b]')], E = [...svg.querySelectorAll('[data-e]')]
  return (t, p, lang) => {
    const LONG = 5, act = floor(t / LONG) % 3, s = t % LONG, in_ = ease(s / .5) * (1 - ease((s - LONG + .4) / .4)); range(3).forEach(i => { set(r['p' + i], { display: i === act ? '' : 'none', opacity: in_.toFixed(3) }) })
    const hue = p && act === 0 ? (Math.atan2(p.y * 420 - 182, p.x * 620 - 310) / TAU * 360 + 450) % 360 : t * 62 % 360, way = min(2, floor(s / 1.700)), beat = act === 1 ? in_ * (.35 + .65 * abs(sin(s * 2.250))) : 0
    G.forEach((g, n) => g.forEach((e, i) => { let c, o = 1; if (act === 0 && way === 0 || act === 2) c = `hsl(${floor((i / N * 360 + t * 150) % 360)} 90% 60%)`; else if (act === 0) { c = `hsl(${floor(hue)} 90% 60%)`; o = way === 1 ? .2 + .8 * abs(sin(t * 2.300)) : max(.1, 1 - ((n ? i : N - i) / N + t * .9) % 1 * 1.500) } else { c = 'var(--hl)'; o = i / N < beat ? 1 : .15 } e.style.stroke = c; e.style.opacity = o.toFixed(2) }))
    if (act === 0) { set(r.pin, { cx: 310 + sin(hue / 360 * TAU) * 73, cy: 182 - cos(hue / 360 * TAU) * 73 }); r.pick.style.fill = `hsl(${hue} 90% 60%)` }
    if (act === 1) E.forEach((e, i) => { const h = 8 + 96 * beat * abs(sin(t * 9 + i * .9)) * sin((i + .5) / 23 * PI); set(e, { y: (182 - h / 2).toFixed(1), height: h.toFixed(1) }) })
    V.forEach((e, i) => { const q = (t * .9 + i / 4) % 1; set(e, { cx: i % 2 ? 510 : 110, cy: i % 2 ? 262 : 150, r: 50 + q * 90, opacity: act === 1 ? ((1 - q) * beat * .6).toFixed(2) : 0 }) })
    // the two controllers come off to the sides, each one turns flat on its own, and they click back into place
    const off = act === 2 ? ease((s - .1) / .7) * (1 - ease((s - LONG + .9) / .5)) : 0, turn = [p ? (p.y - .5) * -46 : sin(s * 1.900) * 20, p ? (p.y - .5) * 46 : sin(s * 1.500 + 2) * 20].map(v => v * off), buzz = beat * sin(t * 60) * 2.200, knock = act === 2 && s > LONG - .42 ? sin(clamp((s - LONG + .42) / .3) * PI) * 5 : 0
    set(r.left, { transform: `translate(${(-20 * off + knock + buzz).toFixed(2)} 0) rotate(${turn[0].toFixed(2)} ${L.join(' ')})` }); set(r.right, { transform: `translate(${(20 * off - knock - buzz).toFixed(2)} 0) rotate(${turn[1].toFixed(2)} ${R.join(' ')})` }); set(r.mid, { transform: `translate(310 210) scale(${(1 - off * .1).toFixed(3)}) translate(-310 -210)` })
    if (act === 2) turn.forEach((v, n) => { set(r['mini' + n], { transform: `rotate(${v.toFixed(1)})` }); const a = -PI / 2, b = a + v / 180 * PI * 2; r['arc' + n].setAttribute('d', `M0-68A68 68 0 0 ${v > 0 ? 1 : 0} ${(cos(b) * 68).toFixed(1)} ${(sin(b) * 68).toFixed(1)}`); say(r['deg' + n], `${Math.round(v)}°`) })
    B.forEach((e, i) => { e.style.fill = floor(t * 3) % 8 === i ? gem(i % 4) : 'var(--mid)' })
    ;[0, 1].forEach(n => { const a = t * (n ? -1.700 : 1.500); set(r['s' + n], { cx: ((n ? 510 : 110) + cos(a) * 9).toFixed(1), cy: ((n ? 262 : 150) + sin(a) * 9).toFixed(1) }) })
    say(r.cap, lang === 'pt' ? [['Arco-íris', 'Respiração', 'Cometa'][way], 'Vibração', 'Giroscópio'][act] : [['Rainbow', 'Breathing', 'Comet'][way], 'Vibration', 'Gyroscope'][act])
  }
}

/* Vrumbi, the route: the city is built block by block, the route is calculated through its streets, and at a closed street it is made again. */
function route(svg) {
  const C = 7, R = 6, S = 54, TONES = [['#ffd9a8', '#e8a765', '#c98445'], ['#f7b5c4', '#d9849a', '#b7647b'], ['#bfe3f2', '#86bcd4', '#5f98b3'], ['#fff3dd', '#dccbab', '#b9a583'], ['#cfe6b8', '#9fc281', '#7a9e5e']], iso = (x, y, z = 0) => [310 + (x - y) * S * .72, 88 + (x + y) * S * .37 - z], blocks = []
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) blocks.push({ i, j, h: 10 + (i * 31 + j * 47 + i * j * 13) % 34, tone: TONES[(i * 3 + j * 7 + i * j) % 5], tree: [2, 9, 18, 25, 33, 40].includes(j * C + i) })
  const a = [[0, 6], [2, 6], [2, 3], [4, 3], [4, 1], [7, 1], [7, 0]].map(([x, y]) => [x, min(y, R)]), b = [[2, 3], [2, 2], [5, 2], [5, 1], [7, 1], [7, 0]], full = [[0, 6], [2, 6], [2, 3], [2, 2], [5, 2], [5, 1], [7, 1], [7, 0]]
  const along = list => { const steps = []; let total = 0; for (let i = 1; i < list.length; i++) { const d = abs(list[i][0] - list[i - 1][0]) + abs(list[i][1] - list[i - 1][1]); steps.push([total, d]); total += d } return { total, at: q => { const v = clamp(q) * total, i = max(0, steps.findIndex(([o, d]) => v <= o + d)), k = (v - steps[i][0]) / steps[i][1]; return [mix(list[i][0], list[i + 1][0], k), mix(list[i][1], list[i + 1][1], k)] } } }, F = along(full)
  const d = l => line(l.map(q => iso(...q))), quad = (i, j, h, k) => { const m = .19, p = [[i + m, j + m], [i + 1 - m, j + m], [i + 1 - m, j + 1 - m], [i + m, j + 1 - m]]; return k === 0 ? p.map(q => iso(...q, h)) : k === 1 ? [iso(...p[3], h), iso(...p[2], h), iso(...p[2]), iso(...p[3])] : [iso(...p[2], h), iso(...p[1], h), iso(...p[1]), iso(...p[2])] }
  svg.innerHTML = `<g data-r="map"><path d="${d([[0, 0], [C, 0], [C, R], [0, R]])}Z" class="road"/><path data-r="old" d="${d(a)}" class="ring" pathLength="1" style="stroke:var(--mid);stroke-width:9;stroke-linejoin:round"/><path data-r="way" d="${d(full)}" pathLength="1" class="ring" style="stroke:var(--hl);stroke-width:10;stroke-linejoin:round;stroke-linecap:round"/><g data-r="car0"><ellipse rx="17" ry="9" class="shade"/></g>${blocks.map((q, n) => `<g data-k="${n}">${q.tree ? `<path data-q class="wall"/><circle data-q r="13" fill="#3f9d57"/><circle data-q r="9" fill="#5cbb70"/>` : [2, 1, 0].map(k => `<path data-q fill="${q.tone[k]}"/>`).join('')}</g>`).join('')}<path data-r="over" d="${d(full)}" pathLength="1" class="ring" style="stroke:var(--hl);stroke-width:5;stroke-linejoin:round;stroke-linecap:round;opacity:.8"/><circle data-r="ping" fill="none" style="stroke:var(--hl)" stroke-width="4"/><g data-r="stop"><path d="M-20-8h40v14h-40z" fill="#fff" stroke="#d2361f" stroke-width="3"/><path d="M-12-8l-7 14M2-8l-7 14M16-8l-7 14" stroke="#d2361f" stroke-width="5"/></g><g data-r="end"><path d="M0 0C-24-26-20-50 0-50S24-26 0 0z" class="ac"/><circle cy="-31" r="8" fill="#fff"/></g><image data-r="car" href="icones/vrumbi-nav.svg" width="68" height="47" x="-34" y="-38"/></g><g data-r="tag">${box(20, 20, 290, 74, 16, 'ac')}${txt(40, 52, 25, '', 'data-r="big" class="on" font-weight="800"')}${txt(40, 79, 18, '', 'data-r="small" class="on"')}</g>`
  const r = refs(svg), K = [...svg.querySelectorAll('[data-k]')].map(g => [...g.children])
  return (t, p, lang) => {
    const s = t % 12, pt = lang === 'pt', close = ease((s - 11.300) / .6), built = i => { const q = clamp((s - .1 - i * .07) / .7); return q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.exp(-6 * q) * cos(q * 9) }
    blocks.forEach((b, n) => { const h = b.h * built(b.i + b.j) * (1 - close); if (b.tree) { const c = iso(b.i + .5, b.j + .5); K[n][0].setAttribute('d', line([c, [c[0], c[1] - h * .4]])); set(K[n][1], { cx: c[0], cy: c[1] - 14, r: max(0, 15 * built(b.i + b.j) * (1 - close)) }); set(K[n][2], { cx: c[0] - 11, cy: c[1] - 4 + sin(t * 2 + n), r: max(0, 10 * built(b.i + b.j) * (1 - close)) }) } else range(3).forEach(k => K[n][k].setAttribute('d', line(quad(b.i, b.j, h, [2, 1, 0][k])) + 'Z')) })
    const drawn = ease((s - 1.500) / 1.200), blocked = s > 5.200, again = ease((s - 5.500) / .9), run = s < 5.200 ? ease((s - 3) / 2.200) * .33 : mix(.33, 1, ease((s - 6.300) / 4.300)), at = F.at(run), xy = iso(...at)
    set(r.old, { 'stroke-dasharray': `${drawn} 2`, opacity: s > 1.500 ? 1 : 0 }); r.old.style.stroke = blocked ? 'var(--mid)' : 'var(--hl)'; set(r.way, { 'stroke-dasharray': `${mix(7 / F.total, 1, again)} 2`, opacity: blocked ? 1 - close : 0 })
    r.over.setAttribute('d', blocked ? d(full) : d(a)); set(r.over, { 'stroke-dasharray': `${blocked ? mix(7 / F.total, 1, again) : drawn} 2` }); r.over.style.opacity = s > 1.500 ? .85 * (1 - close) : 0; const ring = t * 1.100 % 1; set(r.ping, { cx: xy[0], cy: xy[1] - 8, r: 12 + ring * 34, opacity: s > 2.800 ? (1 - ring) * .8 * (1 - close) : 0 })
    set(r.car, { transform: `translate(${xy[0].toFixed(1)} ${xy[1].toFixed(1)})`, opacity: ease((s - 2.500) / .4) * (1 - close) }); set(r.car0, { transform: `translate(${xy[0].toFixed(1)} ${xy[1].toFixed(1)})`, opacity: s > 2.700 && s < 11.300 ? 1 : 0 })
    const e = iso(7, 0), hop = s < 2.200 ? (1 - ease((s - 1.800) / .4)) * 120 : abs(sin(t * 2.600)) * 8; set(r.end, { transform: `translate(${e[0]} ${(e[1] - hop).toFixed(1)})`, opacity: ease((s - 1.800) / .2) * (1 - close) })
    const c = iso(3, 3), z = blocked ? 1 + .5 * (1 - ease((s - 5.200) / .4)) : 0; set(r.stop, { transform: `translate(${c[0]} ${c[1]}) scale(${z.toFixed(2)})`, opacity: blocked ? 1 - close : 0 })
    const sway = p ? (p.x - .5) * 16 : sin(t * .5) * 5; r.map.setAttribute('transform', `translate(${sway.toFixed(1)} ${(26 + (p ? (p.y - .5) * 10 : 0)).toFixed(1)})`)
    const left = (18.4 * (1 - run)).toFixed(1); say(r.big, s < 2.800 ? (pt ? 'Calculando a rota' : 'Working out the route') : blocked && s < 6.400 ? (pt ? 'Rua bloqueada' : 'Street closed') : run > .98 ? (pt ? 'Você chegou' : 'You have arrived') : `${pt ? left.replace('.', ',') : left} km`); say(r.small, s < 2.800 ? (pt ? 'No próprio celular, sem internet' : 'On the phone itself, with no internet') : blocked && s < 6.400 ? (pt ? 'Nova rota em instantes' : 'A new route right away') : pt ? 'Mapa offline de 217 países' : 'Offline maps of 217 countries'); set(r.tag, { opacity: ease(s / .4) * (1 - close) })
  }
}

/* Vrumbi Treino, the week: the plan fills day by day, the rings of the goals close, and the activity changes. */
function week(svg) {
  const days = { pt: 'STQQSSD', en: 'MTWTFSS' }, goal = [.45, .7, .3, .85, .55, 1, .4], T3 = [92, 70, 48], colors = ['var(--hl)', '#ff7a59', '#5ad1ff'], PIC = ['M-6-30a7 7 0 1 0 .1 0M-8-10L6-14 14 0 24-6M6-14L-4 8 12 20 8 36M-4 8L-14 26-28 28M6-14L-10-2-20-8', 'M-24 22a14 14 0 1 0 .1 0M24 22a14 14 0 1 0 .1 0M-24 36L-10 10 12 10 24 36M-10 10L2 34 14 4M-16 6h10M10 2h10M6-26a6 6 0 1 0 .1 0M4-12L-8 6', 'M14-10a8 8 0 1 0 .1 0M-30 12L-8-2 4-14-14-20M-34 24q8-8 16 0t16 0 16 0 16 0M-34 36q8-8 16 0t16 0 16 0 16 0']
  svg.innerHTML = `<g transform="translate(176 172)">${T3.map((q, i) => `<circle r="${q}" fill="none" stroke="var(--soft)" stroke-width="17"/><circle data-o r="${q}" fill="none" style="stroke:${colors[i]}" stroke-width="17" stroke-linecap="round" pathLength="1" transform="rotate(-90)"/>`).join('')}<path data-r="act" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>${range(7).map(i => `<rect x="${330 + i * 38}" y="60" width="24" height="210" rx="12" class="soft"/><rect data-d x="${330 + i * 38}" width="24" rx="12"/><path data-k d="M${336 + i * 38} 0l5 6 8-11" fill="none" stroke="var(--bg)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${txt(342 + i * 38, 300, 19, '', 'data-l text-anchor="middle" font-weight="700"')}`).join('')}${range(24).map(() => '<rect data-c width="9" height="14" rx="3"/>').join('')}${txt(310, 384, 46, '', 'data-r="km" text-anchor="middle" font-weight="800"')}${txt(310, 412, 18, '', 'data-r="cap" text-anchor="middle"')}`
  const r = refs(svg), q = s => [...svg.querySelectorAll(s)], O = q('[data-o]'), D = q('[data-d]'), K = q('[data-k]'), L = q('[data-l]'), P = q('[data-c]')
  return (t, p, lang) => {
    const s = t % 8.500, spring = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.exp(-6 * v) * cos(v * 9), pt = lang === 'pt'; let done = 0
    D.forEach((e, i) => { const v = spring((s - .3 - i * .48) / .8), h = max(0, 210 * goal[i] * v), n = p && abs(p.x * 620 - 342 - i * 38) < 19 ? 8 : 0; done += clamp(v) * goal[i]; set(e, { y: 270 - h - n, height: h + n }); e.style.fill = i === 5 ? 'var(--hl)' : 'var(--ink)'; set(K[i], { transform: `translate(0 ${(290 - h - n).toFixed(1)})`, opacity: h > 34 ? 1 : 0 }); say(L[i], days[lang][i]) })
    const all = done / goal.reduce((a, b) => a + b); O.forEach((e, i) => set(e, { 'stroke-dasharray': `${max(.001, clamp(all * [1, .86, .94][i])).toFixed(3)} 2` }))
    const k = floor(t / 1.700) % 3, a = t % 1.700 / 1.700, z = spring(a * 2.200) * (1 - ease((a - .88) / .12)); set(r.act, { d: PIC[k], transform: `scale(${max(0, z * .82).toFixed(3)}) rotate(${((1 - z) * 60).toFixed(1)}) translate(0 ${(sin(t * 9) * 2).toFixed(1)})` })
    P.forEach((e, i) => { const v = (s - 4.100 - i % 4 * .05) / 2, x = 532 + cos(i * 2.400) * 190 * v, y = 70 - (100 + i * 37 % 90) * v + 330 * v * v; set(e, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 40 + t * 300).toFixed(0)}) scale(1 ${cos(t * 9 + i).toFixed(2)})`, opacity: v > 0 && v < 1 ? 1 - v * v : 0 }); e.style.fill = [...colors, 'var(--ink)'][i % 4] })
    const km = (42.2 * all).toFixed(1); say(r.km, `${pt ? km.replace('.', ',') : km} km`); say(r.cap, pt ? '45 atividades, plano de corrida e metas' : '45 activities, a running plan and goals')
  }
}

/* Urnapad, the countries: a globe of points turns, a place lights up, and the word of its language goes by. */
function globe(svg) {
  const N = 460, points = range(N).map(i => { const y = 1 - 2 * (i + .5) / N, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [cos(a) * q, y, sin(a) * q] }).filter(([x, y, z]) => sin(x * 3.1 + 1) + sin(y * 4.3 + z * 2) + cos(z * 3.7 - x) > -.35), words = ['Voto', 'Vote', 'Stimme', '投票', 'Oy', 'Głos', 'Ψήφος', 'Голос', 'Suara', 'Röst', 'वोट', 'Hlas'], spots = words.map((_, i) => { const a = i * 2.1, y = sin(i * 1.7) * .62, q = Math.sqrt(1 - y * y); return [cos(a) * q, y, sin(a) * q] }), R = 158
  svg.innerHTML = `<circle cx="310" cy="190" r="${R + 14}" class="soft"/><g data-r="dots">${points.map(() => '<circle class="ink"/>').join('')}</g><path data-r="arc" class="ring" style="stroke:var(--hl);stroke-width:4;stroke-linecap:round" pathLength="1"/>${words.map(w => `<g data-w><circle r="8" class="hl"/><g><rect y="-47" height="36" rx="12" class="ac"/>${txt(0, -22, 21, w, 'text-anchor="middle" class="on" font-weight="700"')}</g></g>`).join('')}${txt(310, 408, 24, '', 'data-r="cap" text-anchor="middle" font-weight="700"')}`
  const r = refs(svg), dots = [...r.dots.children], G = [...svg.querySelectorAll('[data-w]')]; let turn = 0, last = 0, sized = false
  return (t, p, lang) => {
    if (!sized) { sized = true; G.forEach(g => { const w = max(54, g.querySelector('text').getComputedTextLength() + 28); set(g.querySelector('rect'), { x: -w / 2, width: w }) }) }
    turn += clamp(t - last, 0, .1) * (p ? (p.x - .5) * 5 : .75); last = t; const s = t % 6.500, grow = ease(s / .9), c = cos(turn), d = sin(turn), lean = p ? (p.y - .5) * .8 : .3, u = cos(lean), v = sin(lean), see = ([x, y, z]) => { const X = x * c - z * d, Z = x * d + z * c; return [310 + X * R, 190 + (y * u - Z * v) * R, y * v + Z * u] }
    points.forEach((q, i) => { const [x, y, z] = see(q), k = clamp(grow * 1.600 - (q[1] + 1) * .3); set(dots[i], { cx: x.toFixed(1), cy: mix(y - 200, y, k).toFixed(1), r: (max(0, 2.200 + z * 1.900) * k).toFixed(2), opacity: (.3 + .6 * clamp(z)).toFixed(2) }) })
    let from = null, to = null; const now = floor(t / 1.100)
    G.forEach((g, i) => { const [x, y, z] = see(spots[i]), on = clamp((z - .28) * 4) * ease((s - .7) / .4); set(g, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(on * (.8 + z * .4)).toFixed(3)})`, opacity: on }); if (z > .3) { if (!from) from = [x, y]; else if (!to || i === now % 12) to = [x, y] } })
    if (from && to) { const q = t % 1.100 / 1.100, m = [(from[0] + to[0]) / 2, min(from[1], to[1]) - 90]; set(r.arc, { d: `M${from.map(v => v.toFixed(1)).join(' ')}Q${m.map(v => v.toFixed(1)).join(' ')} ${to.map(v => v.toFixed(1)).join(' ')}`, 'stroke-dasharray': '.25 2', 'stroke-dashoffset': (.25 - q * 1.300).toFixed(3), opacity: s > 1 ? 1 : 0 }) }
    const n = ease((s - .5) / 1.600); say(r.cap, lang === 'pt' ? `${Math.round(79 * n)} países, ${Math.round(73 * n)} idiomas` : `${Math.round(79 * n)} countries, ${Math.round(73 * n)} languages`)
  }
}

const refs = svg => Object.fromEntries([...svg.querySelectorAll('[data-r]')].map(e => [e.dataset.r, e]))
/* Websites: one page in the air, in layers. It turns, closes, and folds itself from the desk to the phone. */
function site(svg) {
  // x, y, w, h on the desk, the same on the phone, height over the page, class
  const parts = [[-270, -165, 540, 330, -95, -185, 190, 370, 0, 'sheet'], [-250, -147, 500, 30, -82, -171, 164, 24, 26, 'mid'], [-238, -139, 60, 14, -74, -165, 40, 12, 44, 'hl'], [120, -138, 34, 12, 30, -164, 10, 10, 40, 'soft'], [162, -138, 34, 12, 44, -164, 10, 10, 40, 'soft'], [204, -138, 34, 12, 58, -164, 10, 10, 40, 'soft'],
    [-250, -103, 270, 118, -82, -137, 164, 92, 58, 'soft'], [-232, -84, 170, 18, -72, -124, 120, 14, 84, 'ink'], [-232, -56, 215, 9, -72, -101, 140, 7, 78, 'mid'], [-232, -40, 180, 9, -72, -88, 110, 7, 78, 'mid'], [-232, -18, 82, 22, -72, -72, 64, 18, 104, 'hl'], [34, -103, 216, 118, -82, -36, 164, 74, 70, 'mid'],
    ...range(3).flatMap(i => [[-250 + i * 170, 32, 160, 116, -82, 48 + i * 43, 164, 37, 34 + i * 16, 'soft'], [-238 + i * 170, 44, 34, 34, -75, 55 + i * 43, 23, 23, 62 + i * 16, 'hl'], [-238 + i * 170, 92, 110, 9, -44, 57 + i * 43, 90, 7, 54 + i * 16, 'mid'], [-238 + i * 170, 110, 78, 9, -44, 70 + i * 43, 62, 7, 54 + i * 16, 'mid']])]
  svg.innerHTML = `<g>${parts.map(p => `<path class="${p[9]}" stroke-linejoin="round"/>`).join('')}<path class="trail" fill="none" stroke="var(--hl)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></g>`
  const all = [...svg.querySelectorAll('path')], wave = all.pop()
  return (t, at) => {
    const s = t % 12, phone = ease((s - 5) / 1.4) * (1 - ease((s - 10.6) / 1.3)), open = .22 + .78 * ease((s - .6) / 1.4) * (1 - ease((s - 4.2) / 1)) + .6 * ease((s - 7) / 1.2) * (1 - ease((s - 9.8) / 1)), yaw = -.4 + sin(t * .45) * .22 + (at ? (at.x - .5) * 1.1 : 0), pitch = .72 + sin(t * .32) * .12 - (at ? (at.y - .5) * .7 : 0)
    const put = (x, y, z) => { const a = x * cos(yaw) - z * sin(yaw), d = x * sin(yaw) + z * cos(yaw), b = y * cos(pitch) - d * sin(pitch), e = y * sin(pitch) + d * cos(pitch), k = 1150 / (1150 - e) * (.98 + .14 * phone); return [310 + a * k, 212 + b * k] }
    parts.forEach((p, i) => { const [x, y, w, h] = range(4).map(n => mix(p[n], p[n + 4], clamp(phone * 1.4 - i * .018))), z = p[8] * open * 1.15 + (i ? sin(t * 1.6 + i) * 3 * open : 0); all[i].setAttribute('d', line([put(x, y, z), put(x + w, y, z), put(x + w, y + h, z), put(x, y + h, z)]) + 'Z') })
    const v = range(4).map(n => mix(parts[11][n], parts[11][n + 4], clamp(phone * 1.4 - .2))), z = 70 * open * 1.15 + 16; wave.setAttribute('d', line(range(33).map(i => put(v[0] + 10 + (v[2] - 20) * i / 32, v[1] + v[3] * (.5 - .3 * sin(i * .34 + t * 2.4) * sin(i / 32 * PI)), z))))
  }
}
export const scenes = { site, tuxkeys: series([[tuxkeys, 5.6], [gamepad, 8], [voice, 5.6]]), vrumbi: series([[route, 12], [vrumbi, 10]]), tuxjoy: series([[joyLights, 15], [tuxjoy, 7]]), wakedrim: series([[wakedrim, 12], [world, 6.6], [timers, 6.5]]), urnapad: series([[globe, 6.5], [urnapad, 19.2]]), tuxvolt, tuxstyle, 'vrumbi-clima': series([[clima, 20], [radar, 6.5]]), 'vrumbi-treino': series([[treino, 14], [week, 8.5]]), tuxgrid: series([[gridBorders, 13.6], [tuxgrid, 10.4]]), tuxfiles: filesVisit, updates, layers, network }
