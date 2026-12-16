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

/* TuxVolt: the pointer is the load of the machine; the fan and the curve answer. */
function tuxvolt(svg) {
  const X = v => 350 + v * 250, Y = v => 330 - v * 220, curve = v => .12 + .8 * ease((v - .15) / .8), blade = 'M0-30C34-52 50-96 18-132C-12-140-40-128-48-116C-24-100-22-58-22-30z'
  svg.innerHTML = `<rect x="2" y="50" width="300" height="300" rx="40" class="soft"/>${[[32, 80], [272, 80], [32, 320], [272, 320]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="9" class="mid"/>`).join('')}<circle cx="152" cy="200" r="142" class="ring3"/><circle data-r="glow" cx="152" cy="200" r="142" class="glow"/><g data-r="fan">${range(7).map(i => `<path d="${blade}" class="blade" transform="rotate(${i * 360 / 7})"/>`).join('')}<circle r="34" class="ink"/></g><path transform="translate(134 178) scale(1.150)" d="M19 0L4 21h10l-3 17 18-22H18z" class="hl"/>
    <path d="M350 110v220h250" class="axis"/>${[.33, .66, 1].map(v => `<path d="M350 ${Y(v)}h250" class="ring2"/>`).join('')}<path data-r="area" class="area"/><path d="${line(range(26).map(i => [X(i / 25), Y(curve(i / 25))]))}" class="curve"/><path data-r="drop" class="cutline"/><circle data-r="dot" r="12" class="hl dot"/>${txt(350, 80, 46, '', 'data-r="temp" font-weight="800" letter-spacing="-1"')}${txt(600, 80, 25, '', 'data-r="rpm" text-anchor="end" font-weight="600"')}${txt(350, 368, 19, '', 'data-r="cap"')}`
  const r = refs(svg); let load = .4, turn = 0, before = 0
  return (t, p, lang, still) => {
    const want = p ? clamp((p.x - .05) / .9) : clamp(.5 + .42 * sin(t * .7) + .08 * sin(t * 2.900)), dt = clamp(t - before, 0, .1); before = t; load = still ? want : mix(load, want, .06); const c = curve(load), rpm = 600 + c * 1900; turn = (turn + dt * rpm * .36) % 360
    r.fan.setAttribute('transform', `translate(152 200) rotate(${(still ? t * 60 : turn).toFixed(1)})`); r.glow.setAttribute('opacity', c); set(r.dot, { cx: X(load), cy: Y(c) }); r.drop.setAttribute('d', `M${X(load)} ${Y(c)}V330`); const pts = range(25).map(i => i / 24 * load); r.area.setAttribute('d', line([[X(0), Y(0)], ...pts.map(v => [X(v), Y(curve(v))]), [X(load), Y(0)]]) + 'Z')
    say(r.temp, `${Math.round(38 + load * 46)} °C`); say(r.rpm, `${Math.round(rpm / 20) * 20} rpm`); say(r.cap, lang === 'pt' ? 'Temperatura × velocidade' : 'Temperature × speed')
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

const refs = svg => Object.fromEntries([...svg.querySelectorAll('[data-r]')].map(e => [e.dataset.r, e]))
export const scenes = { tuxkeys, vrumbi, tuxgrip, wakedrim, urnapad, tuxvolt, 'vrumbi-clima': clima, 'vrumbi-treino': treino, missions, layers, network }
