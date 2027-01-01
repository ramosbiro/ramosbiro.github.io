// Thousands of points that make a heart and, with the scroll, come apart and make the programs. How they travel,
// their colors and where they turn are drawn at each visit. Plain WebGL, no library.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const canvas = document.getElementById('sky'), gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true })
const TAU = Math.PI * 2, between = (a, b) => a + Math.random() * (b - a), hold = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = p => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p
const N = innerWidth < 760 ? 12000 : 26000
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
const PALETTES = [['#ff3b30', '#ff8a3d', '#ffc53d'], ['#ff3b30', '#e0356b', '#ff9f45'], ['#ff4a3d', '#ff7a45', '#8b7cff'], ['#f43f3f', '#ffb347', '#2bb8c9']]

const VERTEX = `
attribute vec3 a, b, ca, cb; attribute vec4 r;
uniform float m, time, ratio, size, dark, burst, press, reach; uniform vec2 turn, place, scale, mouse; uniform vec4 way; varying vec4 color;
mat3 rot(float y, float x) { float c = cos(y), s = sin(y), d = cos(x), e = sin(x); return mat3(c, 0., -s, 0., 1., 0., s, 0., c) * mat3(1., 0., 0., 0., d, e, 0., -e, d); }
void main() {
  float late = mix(r.x, clamp(dot(mix(a, b, .5).xy, way.zw) * .5 + .5, 0., 1.), .6), k = clamp(m * 1.7 - late * .7, 0., 1.); k = k * k * (3. - 2. * k);
  float air = sin(k * 3.14159);
  vec3 p = mix(a, b, k), q = p * 2.1 + r.yzw * 1.7 + time * .12;
  vec3 flow = vec3(sin(q.y * 2.3) + cos(q.z * 1.7), sin(q.z * 2.1) + cos(q.x * 1.9), sin(q.x * 2.) + cos(q.y * 2.2));
  p += air * (flow * way.x + normalize(p + r.yzw * .4) * way.y * (.4 + r.x)) + flow * .010;
  p *= 1. + burst * (.25 + r.x * 1.5); p += flow * burst * .35;
  p = rot(turn.x, turn.y) * p;
  float z = 3.4 / (3.4 - p.z); vec2 at = place + p.xy * z * scale;
  vec2 d = (at - mouse) * vec2(ratio, 1.); float near = reach * exp(-dot(d, d) * mix(12., 7.5, press)); vec2 out_ = normalize(d + .0001); at += (out_ * near * (.16 + .22 * press * (.6 + r.x)) + vec2(-out_.y, out_.x) * near * press * .30 * r.y) / vec2(ratio, 1.);
  gl_Position = vec4(at, 0., 1.); gl_PointSize = size * (.55 + r.y * .5 + .5) * z * (1. - air * .25);
  vec3 c = mix(ca, cb, k); float light = dot(c, vec3(.3, .59, .11));
  c = mix(mix(c * .94, vec3(.10, .34, .42), smoothstep(.72, 1., light) * .7), mix(c, vec3(.42, .66, .84), smoothstep(.34, .04, light) * .62), dark);
  color = vec4(c, mix(.86, .66, dark) + mix(.14, .34, dark) * smoothstep(-1., .8, p.z)) * vec4(1., 1., 1., mix(1., .8, air));
}`
const FRAGMENT = `precision mediump float; varying vec4 color; void main() { float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .32, d) * color.a; gl_FragColor = vec4(color.rgb * a, a); }`

// ---- shapes: N points and their colors ----
const cloud = make => { const at = new Float32Array(N * 3), color = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const [p, c] = make(i / N); at.set(p, i * 3); color.set(c, i * 3) } return { at, color } }
const blend = (colors, v) => { const x = hold(v) * (colors.length - 1), i = Math.min(colors.length - 2, Math.floor(x)); return colors[i].map((c, k) => mix(c, colors[i + 1][k], x - i)) }
function heart(colors) {
  return cloud(() => {
    const w = Math.random() * TAU, u = Math.random() < .5 ? 1 - Math.random() ** 2 * .12 : Math.sqrt(Math.random()), x = 16 * Math.sin(w) ** 3 / 16.5, y = (13 * Math.cos(w) - 5 * Math.cos(2 * w) - 2 * Math.cos(3 * w) - Math.cos(4 * w) + 2.5) / 16.5
    return [[x * u, y * u, (Math.random() < .5 ? -1 : 1) * Math.sqrt(Math.max(0, 1 - u * u)) * .42 + between(-.02, .02)], blend(colors, .5 - y * u * .5 + between(-.1, .1))]
  })
}
/** A logo in relief: its own pixels, the lighter ones in front. */
function logo(name) {
  return new Promise((done, fail) => {
    const picture = new Image(); picture.onerror = fail; picture.src = new URL(`../icones/${name}.svg`, import.meta.url)
    picture.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d', { willReadFrequently: true }); const wide = picture.naturalWidth || 200, tall = picture.naturalHeight || 200, by = 200 / Math.max(wide, tall); x.drawImage(picture, 100 - wide * by / 2, 100 - tall * by / 2, wide * by, tall * by)
      const d = x.getImageData(0, 0, 200, 200).data, on = [], seen = []
      for (let i = 0; i < 40000; i++) if (d[i * 4 + 3] > 140) { on.push(i); const l = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; if (l > .42) seen.push(i) }
      done(cloud(() => {
        const from = seen.length && Math.random() < .5 ? seen : on, i = from[Math.floor(Math.random() * from.length)], c = [d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255], l = c[0] * .3 + c[1] * .59 + c[2] * .11
        return [[(i % 200 + Math.random()) / 100 - 1, 1 - (Math.floor(i / 200) + Math.random()) / 100, l * .34 - .17 + between(-.03, .03)], c]
      }))
    }
  })
}

// ---- the stage ----
let program, U = {}, scenes = [], pair = -1, ways = [], burst = 0, buffers = {}, running = 0, pointer = [0, 0], aim = [0, 0], eased = null
const spots = [...document.querySelectorAll('[data-shape]')]
function ready() {
  const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s }
  program = gl.createProgram(); gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(program); gl.useProgram(program)
  for (const n of ['m', 'time', 'ratio', 'size', 'dark', 'burst', 'press', 'reach', 'turn', 'place', 'scale', 'mouse', 'way']) U[n] = gl.getUniformLocation(program, n)
  for (const [n, k] of [['a', 3], ['b', 3], ['ca', 3], ['cb', 3], ['r', 4]]) { const at = gl.getAttribLocation(program, n); buffers[n] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffers[n]); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, k, gl.FLOAT, false, 0, 0) }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.r); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N * 4 }, (_, i) => i % 4 ? between(-1, 1) : Math.random()), gl.STATIC_DRAW)
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pair = -1
}
const send = (n, data) => { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[n]); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW) }
function size() { const d = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; gl.viewport(0, 0, canvas.width, canvas.height); canvas.d = d }
/** While its part of the page is on the screen a shape stays whole; between two of them, it is on the way. */
function moment() {
  const H = innerHeight, now = scrollY, spans = spots.map(s => { const part = s.closest('section'), top = part.offsetTop, long = part.offsetHeight; return [top - H * .22, top + Math.max(0, long - H) + H * .18] })
  let i = 0; while (i < spans.length - 1 && now >= spans[i + 1][0]) i++
  const next = spans[i + 1], m = next ? hold((now - spans[i][1]) / Math.max(1, next[0] - spans[i][1])) : 0
  return { i, m, inside: hold((now - spans[i][0]) / (spans[i][1] - spans[i][0])) }
}
// in a cycle: a shape rests, goes to the next one and tells the page; jump() asks for one by its place in the list
let before = 0, at = 0, now_ = 0, next = 1, since = 0, tell = () => {}
const gap = s => { const r = s.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2) }
const round = t => {
  if (calm || scenes.length < 2) return { i: 0, m: 0, inside: .5 }
  if (t - since > 6) since = t - 2.4
  let m = hold((t - since - 2.4) / 1.5); if (m >= 1) { now_ = next; next = (now_ + 1) % scenes.length; since = t; m = 0; eased = 0 } else if (m > 0 && round.told !== next) { round.told = next; tell(next) }
  return { i: now_, m, inside: .5 }
}
export const jump = n => { const t = performance.now() / 1000; if (scenes[n] && n !== now_ && t - since < 2.5) { next = n; since = t - 2.4; go() } }
export const onshape = f => { tell = f }
function frame(ms) {
  running = 0; if (!scenes.length) return
  const t = calm ? 0 : ms / 1000, { i, m, inside } = loop ? round(t) : moment(), j = loop ? next : Math.min(i + 1, scenes.length - 1)
  if (!scenes[i] || !scenes[j]) return
  if (loop) { at = spots.reduce((a, s, n) => gap(s) < gap(spots[a]) ? n : a, 0); const b = spots[at].getBoundingClientRect(), out = b.bottom < -200 || b.top > innerHeight + 200; if (out || quiet()) { gl.clearColor(0, 0, 0, 0); if (out) { gl.clear(gl.COLOR_BUFFER_BIT); return } } }
  if (pair !== i * 100 + j) { pair = i * 100 + j; send('a', scenes[i].at); send('ca', scenes[i].color); send('b', scenes[j].at); send('cb', scenes[j].color) }
  const see = n => { const r = spots[loop ? at : n].getBoundingClientRect(); return [(r.x + r.width / 2) / innerWidth * 2 - 1, 1 - (r.y + r.height / 2) / canvas.clientHeight * 2, Math.min(r.width, r.height) / 2 * .84] }, A = see(i), B = see(j), k = ease(m)
  const beat = scenes[i].beats && m < .5 || scenes[j].beats && m >= .5 ? Math.max(0, Math.sin(t * 2.6)) ** 6 * .05 : 0, unit = mix(A[2], B[2], k) * (1 + beat), W = innerWidth, H = canvas.clientHeight
  eased = eased === null || calm ? m : eased + (m - eased) * (Math.abs(m - eased) > .6 ? 1 : .16); burst *= Math.exp(-Math.min(.1, t - before) * 2.8); before = t; pointer = pointer.map((v, n) => v + (aim[n] - v) * .16)
  // the points open only for who is there now, and come back together by themselves
  reach += ((grip || performance.now() - moved < 1600 ? 1 : 0) - reach) * (calm ? 1 : .08)
  press += ((grip ? 1 : 0) - press) * (grip ? .1 : .07)
  if (!grip) { for (const n of [0, 1]) { const home = n ? 0 : Math.round(spin[0] / TAU) * TAU; speed[n] = (speed[n] + (home - spin[n]) * .010) * .93; spin[n] += speed[n] } }
  const w = ways[i] || ways[0], sway = spin[0] + Math.sin(t * .5) * .32 + (inside - .5) * w.spin + pointer[0] * .16 * reach
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform1f(U.m, eased); gl.uniform1f(U.time, t); gl.uniform1f(U.ratio, W / H); gl.uniform1f(U.size, hold(unit / 60, 2.1, 4.6) * canvas.d); gl.uniform1f(U.dark, night ? 1 : mix(bright(i), bright(j), k)); gl.uniform1f(U.burst, burst); gl.uniform1f(U.press, press); gl.uniform1f(U.reach, reach)
  gl.uniform2f(U.turn, sway + ease(eased) * w.laps * TAU, spin[1] + Math.sin(t * .37) * .1 + Math.sin(eased * Math.PI) * w.lean); gl.uniform2f(U.place, mix(A[0], B[0], k), mix(A[1], B[1], k)); gl.uniform2f(U.scale, unit / W * 2, unit / H * 2); gl.uniform2f(U.mouse, ...pointer); gl.uniform4f(U.way, w.flow, w.blow, Math.cos(w.side), Math.sin(w.side))
  gl.drawArrays(gl.POINTS, 0, N)
  if (!calm && !document.hidden && !quiet()) running = requestAnimationFrame(frame)
}
const go = () => { running ||= requestAnimationFrame(frame) }
// the hearts are on the page itself, the programs on cards of a strong color
const bright = n => spots[loop ? at : n].closest('.act,[data-bright]') ? 1 : 0
let loop = false, quiet = () => false, press = 0, reach = 0, moved = -1e5, touched = -1e5, grip = null, spin = [0, 0], speed = [0, 0], night = false
export const tone = v => { night = v; go() }
/** names: the programs, in the order of the page. */
export async function start(names, cycle, still) {
  if (!gl) return
  loop = !!cycle; if (still) quiet = still
  try {
    ready(); size(); const colors = PALETTES[Math.floor(Math.random() * PALETTES.length)].map(rgb)
    const first = heart(colors); first.beats = true; scenes = [first]; ways = Array.from({ length: Math.max(spots.length, names.length + 2) },() => ({ flow: between(.12, .42), blow: between(0, .7), side: Math.random() * TAU, laps: Math.random() < .5 ? -1 : 1, lean: between(-.7, .7), spin: between(.7, 1.3) * (Math.random() < .5 ? -1 : 1) }))
    const last = heart(colors); last.beats = true
    burst = calm ? 0 : .35; if (loop) { pair = -1; go(); for (const n of names) { scenes.push(await logo(n)); await new Promise(r => (window.requestIdleCallback || setTimeout)(r, window.requestIdleCallback ? { timeout: 700 } : 80)) } return go() }
    scenes = [first, ...await Promise.all(names.map(logo)), last]; pair = -1; go()
  } catch (e) { console.warn(e); canvas.remove() }
}
export const pulse = (power = .5) => { if (!calm) burst = Math.min(1.4, burst + power) }
if (gl) {
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', () => { size(); go() }); document.addEventListener('visibilitychange', go)
  // the points run from the mouse and from the finger; held on a shape, they open wide, and dragging turns it
  const see = (x, y) => { aim = [x / innerWidth * 2 - 1, 1 - y / canvas.clientHeight * 2]; if (reach < .05) pointer = [...aim]; moved = performance.now() }, away = () => { moved = -1e5; grip = null }
  const hold_ = (x, y) => { grip = [x, y]; speed = [0, 0]; see(x, y); go() }, drag = (x, y) => { if (grip) { speed = [(x - grip[0]) * .009, (y - grip[1]) * .006]; spin[0] += speed[0]; spin[1] = hold(spin[1] + speed[1], -1.1, 1.1); grip = [x, y] } see(x, y) }
  // after a touch the browser makes up a mouse in the same place: nobody is there
  const made = e => e.sourceCapabilities?.firesTouchEvents || performance.now() - touched < 1200; for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(n, () => { touched = performance.now() }, { passive: true, capture: true })
  addEventListener('mousemove', e => { if (!made(e)) drag(e.clientX, e.clientY) }, { passive: true }); addEventListener('mouseup', () => { grip = null }); document.documentElement.addEventListener('mouseleave', away)
  for (const s of spots) {
    s.addEventListener('contextmenu', e => e.preventDefault()); s.addEventListener('mousedown', e => { if (e.button === 0) { e.preventDefault(); if (!made(e)) hold_(e.clientX, e.clientY) } })
    // a finger that goes up or down at once is scrolling; one that waits a moment, or goes sideways, is playing
    let from = null, play = false, since = 0
    s.addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length > 1) return; from = [t.clientX, t.clientY]; play = false; since = e.timeStamp; hold_(...from) }, { passive: true })
    s.addEventListener('touchmove', e => { const t = e.touches[0], x = Math.abs(t.clientX - from[0]), y = Math.abs(t.clientY - from[1]); if (!play && (e.timeStamp - since > 170 || x > y)) play = true; if (play && e.cancelable) e.preventDefault(); drag(t.clientX, t.clientY) }, { passive: false })
  }
  addEventListener('touchmove', e => { if (!grip) see(e.touches[0].clientX, e.touches[0].clientY) }, { passive: true }); for (const n of ['touchend', 'touchcancel']) addEventListener(n, away, { passive: true })
  canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { ready(); size(); go() })
}
