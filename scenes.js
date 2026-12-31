import { vrumbi as character } from './vrumbi.js?v=1'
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

/* TuxGrip: a handheld whose sticks follow the pointer. */
function tuxgrip(svg) {
  const stick = (x, y, n) => `<circle cx="${x}" cy="${y}" r="31" class="soft"/><circle cx="${x}" cy="${y}" r="31" class="ring" data-r="ring${n}"/><circle data-r="stick${n}" r="19" class="ink"/>`
  const face = [['Y', 545, 112], ['B', 572, 139], ['A', 545, 166], ['X', 518, 139]], dpad = [[75, 233], [102, 260], [75, 287], [48, 260]]
  svg.innerHTML = `<g data-r="body"><path d="M66 40h58v340H88q-58 0-62-74l-4-178q0-88 44-88z" class="shell"/><path d="M554 40h-58v340h36q58 0 62-74l4-178q0-88-44-88z" class="shell"/><rect x="130" y="52" width="360" height="316" rx="16" class="shell"/><rect x="146" y="68" width="328" height="284" rx="8" class="scene"/>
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
    const lean = p ? (p.x - .5) * 7 : sin(t * .8) * 2.500; r.body.setAttribute('transform', `rotate(${lean.toFixed(2)} 310 210)`); r.gyro.setAttribute('d', line(range(54).map(i => [176 + i * 5.050, 306 - sin((t - (53 - i) * .05) * .8) * 22 - sin((t - (53 - i) * .05) * 5) * 3])))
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

/* At work, elections: two rounds, each place turning from pending to done. */
function missions(svg) {
  const N = 60, order = range(N).map(i => (i * 37 + 11) % N), side = k => range(N).map(i => box(k * 324 + (i % 10) * 29.600, 92 + floor(i / 10) * 33, 24, 27, 7, 'soft', `data-c="${k},${i}"`)).join('')
  svg.innerHTML = [0, 1].map(k => side(k) + txt(k * 324, 34, 24, '', `data-r="name${k}" font-weight="700"`) + txt(k * 324 + 290, 34, 24, '', `data-r="sum${k}" text-anchor="end" font-weight="700"`) + box(k * 324, 52, 290, 12, 6) + `<rect data-r="bar${k}" x="${k * 324}" y="52" height="12" rx="6" class="hl"/>`).join('')
  const r = refs(svg), cells = [0, 1].map(k => [...svg.querySelectorAll(`[data-c^="${k},"]`)])
  return (t, p, lang) => {
    const s = (t + 1) % 12
    range(2).forEach(k => { const v = ease((s - k * 4.600 - .3) / 4.200) * (1 - ease((s - 11.300) / .6)), n = Math.round(v * N); cells[k].forEach((e, i) => { const o = order[i]; e.setAttribute('class', o < n ? 'hl' : o < n + 4 && v > 0 && v < 1 ? 'mid' : 'soft') }); r['bar' + k].setAttribute('width', max(.01, v * 290)); say(r['sum' + k], `${Math.round(v * 100)}%`); say(r['name' + k], (lang === 'pt' ? ['1º turno', '2º turno'] : ['First round', 'Runoff'])[k]) })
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
const series = parts => svg => {
  svg.innerHTML = parts.map(() => '<g></g>').join(''); const frames = [...svg.children], draws = parts.map(([make], i) => make(frames[i])), total = parts.reduce((a, [, s]) => a + s, 0)
  return (t, p, lang, still) => {
    let s = t % total, i = 0; while (s >= parts[i][1]) s -= parts[i++][1]
    const length = parts[i][1], out = ease((s - length + .4) / .4), come = 1 - ease(s / .45), first = t < length && i === 0
    frames.forEach((f, k) => f.setAttribute('display', k === i ? '' : 'none')); frames[i].setAttribute('opacity', still || first && s < length / 2 ? 1 : (1 - max(come, out)).toFixed(3)); frames[i].setAttribute('transform', still || first && s < length / 2 ? '' : `translate(0 ${(come * 26 - out * 26).toFixed(1)})`)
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

/* TuxFiles, the folder: it opens, the files fly out and stand in an arc; the one under the pointer comes forward. Then all go back in. */
function filesFolder(svg) {
  const n = 7, W = 74, H = 92, mark = ['<path d="M12 66l15-18 11 11 9-10 15 17z" class="hl"/><circle cx="25" cy="30" r="7" class="ac"/>', '<path d="M27 32l24 15-24 15z" class="hl"/>', '<path d="M16 28h42M16 42h42M16 56h26" class="ring" style="stroke:var(--ink);opacity:.5"/>', '<path d="M20 64V46M37 64V26M54 64V38" class="ring" style="stroke:var(--hl);stroke-width:9"/>', '<path d="M30 60V30l24-6v30" class="ring" style="stroke:var(--ac);stroke-width:5"/><circle cx="24" cy="60" r="7" class="ac"/><circle cx="48" cy="54" r="7" class="ac"/>', '<path d="M28 32L14 46l14 14M46 32l14 14-14 14" class="ring" style="stroke:var(--hl);stroke-width:5"/>', '<path d="M37 24v8m0 6v8m0 6v14" class="ring" style="stroke:var(--ac);stroke-width:7"/>']
  svg.innerHTML = '<ellipse cx="310" cy="374" rx="190" ry="14" class="soft"/>' + range(3).map(i => `<circle data-w="${i}" cx="310" cy="280" fill="none" style="stroke:var(--hl)" stroke-width="2"/>`).join('')
    + '<path d="M200 220a18 18 0 0 1 18-18h52l22 22h110a18 18 0 0 1 18 18v110a18 18 0 0 1-18 18H218a18 18 0 0 1-18-18z" style="fill:color-mix(in srgb,var(--hl) 55%,var(--scene))"/>'
    + range(n).map(i => `<g data-f="${i}"><rect width="${W}" height="${H}" rx="12" class="paper" style="stroke:var(--hl)" stroke-width="2"/>${mark[i]}</g>`).join('')
    + '<path data-r="front" style="fill:color-mix(in srgb,var(--hl) 82%,var(--scene))"/><path data-r="edge" class="ring" style="stroke:var(--scene);opacity:.55"/>' + txt(310, 412, 19, '', 'text-anchor="middle" data-r="cap"')
  const r = refs(svg), files = [...svg.querySelectorAll('[data-f]')], waves = [...svg.querySelectorAll('[data-w]')], grow = files.map(() => 0)
  const spring = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.exp(-6 * q) * cos(q * 9)
  return (t, p, lang) => {
    const s = t % 7, open = spring((s - .3) / 1.1) * (1 - ease((s - 5.7) / .7)), tilt = 26 * open
    files.forEach((e, i) => {
      const out = spring((s - .6 - i * .09) / 1.3) * (1 - ease((s - 5 - (n - i) * .06) / .6)), u = i / (n - 1) * 2 - 1, wave = sin(t * 1.7 + i) * 5 * out
      const x = mix(310, 310 + u * 246, out), y = mix(300, 104 + u * u * 92, out) - sin(PI * clamp(out)) * 30 + wave, near = p && hypot(p.x * 620 - x, p.y * 420 - y) < 56 ? 1 : 0
      grow[i] += (near - grow[i]) * .18
      const z = mix(.5, 1, clamp(out)) * (1 + grow[i] * .32)
      set(e, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(u * 24 * out * (1 - grow[i])).toFixed(1)}) scale(${z.toFixed(3)}) translate(${-W / 2} ${-H / 2})`, opacity: clamp(out * 5) })
    })
    const top = (262 + tilt * .9).toFixed(1)
    set(r.front, { d: `M${(200 - tilt).toFixed(1)} ${top}a16 16 0 0 1 16-16H${(404 + tilt).toFixed(1)}a16 16 0 0 1 16 16L420 352a18 18 0 0 1-18 18H218a18 18 0 0 1-18-18z` }); set(r.edge, { d: `M${(218 - tilt).toFixed(1)} ${top}H${(402 + tilt).toFixed(1)}` })
    waves.forEach((e, i) => { const q = (s - .5 - i * .22) / 1.5; set(e, { r: 60 + clamp(q) * 250, opacity: q > 0 && q < 1 ? .5 * (1 - q) : 0 }) })
    say(r.cap, lang === 'pt' ? 'Todos os arquivos em um só lugar' : 'All your files in one place')
  }
}

/* TuxFiles, search: a beam crosses the wall of files, and what matches lights up and rises. */
function filesSearch(svg) {
  const C = 8, R = 4, hits = [3, 12, 14, 25, 30], word = { pt: 'relatório', en: 'report' }
  svg.innerHTML = box(110, 14, 400, 46, 23, 'scene') + '<rect x="110" y="14" width="400" height="46" rx="23" class="ring2" style="stroke:var(--hl)"/><circle cx="138" cy="35" r="8" class="ring"/><path d="M144 41l7 7" class="ring"/>' + txt(166, 44, 21, '', 'data-r="word"') + txt(488, 43, 15, '', 'text-anchor="end" data-r="count" opacity=".75"')
    + '<defs><linearGradient id="fbeam"><stop offset="0" style="stop-color:var(--hl);stop-opacity:0"/><stop offset="1" style="stop-color:var(--hl);stop-opacity:.45"/></linearGradient></defs>'
    + range(C * R).map(i => `<g data-f="${i}"><rect width="56" height="62" rx="9" class="paper" stroke-width="2"/>${box(10, 14, 36, 5, 2.5, 'mid')}${box(10, 25, 26, 5, 2.5, 'mid')}${box(10, 36, 32, 5, 2.5, 'mid')}</g>`).join('') + '<rect data-r="beam" y="78" width="90" height="300" fill="url(#fbeam)"/>' + txt(310, 412, 19, '', 'text-anchor="middle" data-r="cap"')
  const r = refs(svg), files = [...svg.querySelectorAll('[data-f]')]
  hits.forEach(i => r.beam.before(files[i]))   // the ones that rise stand over the others
  return (t, p, lang) => {
    const s = t % 6, w = word[lang] || word.en, typed = w.slice(0, clamp(floor((s - .2) / .1), 0, w.length)), q = (s - 1.3) / 1.6, x = mix(-20, 640, clamp(q)), end = ease((s - 5.3) / .5)
    say(r.word, typed + (floor(t * 2.4) % 2 ? '' : '|')); set(r.beam, { x: x - 90, opacity: q > 0 && q < 1 ? 1 : 0 })
    let found = 0
    files.forEach((e, i) => {
      const cx = 30 + i % C * 72, cy = 84 + floor(i / C) * 74, hit = hits.includes(i), on = clamp((x - cx - 28) / 60) * (1 - end), near = p && abs(p.x * 620 - cx - 28) < 30 && abs(p.y * 420 - cy - 31) < 34 ? 1 : 0
      if (hit && on > .5) found++
      const z = hit ? 1 + .3 * ease(on) + sin(t * 3 + i) * .025 * on : 1 - .1 * on + near * .12, lit = hit && on > .3
      set(e, { transform: `translate(${(cx + 28).toFixed(1)} ${(cy + 31 - (hit ? 6 * on : 0)).toFixed(1)}) scale(${z.toFixed(3)}) translate(-28 -31)`, opacity: hit ? 1 : 1 - .68 * on })
      e.firstChild.style.stroke = lit ? 'var(--hl)' : 'transparent'; e.firstChild.style.fill = lit ? 'color-mix(in srgb,var(--hl) 40%,var(--scene))' : ''
    })
    say(r.count, found ? found + (lang === 'pt' ? (found > 1 ? ' resultados' : ' resultado') : found > 1 ? ' results' : ' result') : '')
    say(r.cap, lang === 'pt' ? 'Pesquisa em pastas e no conteúdo dos arquivos' : 'Search in folders and in file contents')
  }
}

/* TuxFiles, copy: files run along a curve from this computer to the server, with the progress going around. */
function filesCopy(svg) {
  const n = 9, T = TAU * 46, curve = q => { const m = 1 - q; return [m * m * 130 + 2 * m * q * 310 + q * q * 490, m * m * 190 + 2 * m * q * 20 + q * q * 190] }
  svg.innerHTML = '<path d="M130 190Q310 20 490 190" class="ring" style="stroke-dasharray:2 11;stroke-linecap:round"/><path d="M130 250Q310 400 490 250" class="ring2" style="stroke-dasharray:2 11;stroke-linecap:round"/>'
    + box(52, 170, 156, 104, 14, 'scene') + '<rect x="52" y="170" width="156" height="104" rx="14" class="ring" style="stroke:var(--hl)"/>' + box(108, 274, 44, 18, 0, 'mid') + box(84, 290, 92, 9, 4.5, 'mid') + range(3).map(i => box(70, 190 + i * 24, [96, 70, 112][i], 10, 5, 'soft')).join('')
    + range(3).map(i => box(418, 150 + i * 50, 144, 42, 11, 'scene') + `<rect x="418" y="${150 + i * 50}" width="144" height="42" rx="11" class="ring" style="stroke:var(--hl)"/><circle data-l="${i}" cx="440" cy="${171 + i * 50}" r="6" class="hl"/>` + box(456, 167 + i * 50, 84, 8, 4, 'soft') + `<rect data-b="${i}" x="456" y="${167 + i * 50}" height="8" rx="4" class="ac"/>`).join('')
    + range(n).map(i => `<g data-f="${i}"><rect x="-17" y="-21" width="34" height="42" rx="7" class="paper" style="stroke:var(--hl)" stroke-width="2"/>${box(-9, -10, 18, 4, 2, 'mid')}${box(-9, -2, 12, 4, 2, 'mid')}${box(-9, 6, 16, 4, 2, 'hl')}</g>`).join('')
    + `<circle cx="310" cy="244" r="46" class="ring" style="stroke:var(--soft);stroke-width:9"/><circle data-r="ring" cx="310" cy="244" r="46" class="ring" style="stroke:var(--hl);stroke-width:9;stroke-linecap:round" stroke-dasharray="${T}" transform="rotate(-90 310 244)"/>` + txt(310, 253, 25, '', 'text-anchor="middle" font-weight="700" data-r="pct"') + txt(310, 412, 19, '', 'text-anchor="middle" data-r="cap"')
  const r = refs(svg), files = [...svg.querySelectorAll('[data-f]')], lights = [...svg.querySelectorAll('[data-l]')], bars = [...svg.querySelectorAll('[data-b]')]
  return (t, p, lang) => {
    const s = t % 6.4, all = ease(s / 5), live = s < 5.1 ? 1 : 1 - ease((s - 5.1) / .3)
    files.forEach((e, i) => { const q = (t * .42 + i / n) % 1, [x, y] = curve(q), near = p && hypot(p.x * 620 - x, p.y * 420 - y) < 40 ? .5 : 0; set(e, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((q - .5) * 44).toFixed(1)}) scale(${(.55 + sin(PI * q) * .6 + near).toFixed(3)})`, opacity: live * min(1, sin(PI * q) * 3) }) })
    set(r.ring, { 'stroke-dashoffset': (T * (1 - all)).toFixed(1) }); say(r.pct, all >= .999 ? '✓' : floor(all * 100) + '%')
    bars.forEach((e, i) => set(e, { width: (84 * clamp(all * 3 - i)).toFixed(1) })); lights.forEach((e, i) => set(e, { opacity: all * 3 > i + 1 ? 1 : .3 + .7 * (floor(t * 8 + i * 3) % 2) }))
    say(r.cap, lang === 'pt' ? 'Fila de cópias com pausa e desfazer' : 'Copy queue with pause and undo')
  }
}

const refs = svg => Object.fromEntries([...svg.querySelectorAll('[data-r]')].map(e => [e.dataset.r, e]))
export const scenes = { tuxkeys: series([[tuxkeys, 5.6], [gamepad, 8], [voice, 5.6]]), vrumbi, tuxgrip, wakedrim: series([[wakedrim, 12], [world, 6.6], [timers, 6.5]]), urnapad, tuxvolt, tuxstyle, 'vrumbi-clima': series([[clima, 20], [radar, 6.5]]), 'vrumbi-treino': treino, tuxgrid, tuxfiles: series([[filesFolder, 7], [filesSearch, 6], [filesCopy, 6.4]]), missions, layers, network }
