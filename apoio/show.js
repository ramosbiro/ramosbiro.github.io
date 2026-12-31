// The show between the sections. Every visit draws other acts, colors, friends and paths; the scroll is what moves them.
import { vrumbi } from '../vrumbi.js?v=1'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const NAMES = ['tuxkeys', 'tuxstyle', 'tuxvolt', 'tuxfiles', 'tuxgrip', 'tuxgrid', 'vrumbi', 'vrumbi-clima', 'vrumbi-treino', 'wakedrim', 'urnapad']
const COLORS = ['#ff4a3d', '#ffc53d', '#ff8a3d', '#8b5cf6', '#22b8cf', '#3ecf8e']
const HEART = 'M100 176C40 136 8 104 8 62C8 32 30 12 56 12C76 12 92 22 100 40C108 22 124 12 144 12C170 12 192 32 192 62C192 104 160 136 100 176Z'
const TAU = Math.PI * 2
const between = (a, b) => a + Math.random() * (b - a), whole = (a, b) => Math.floor(between(a, b + 1)), either = (a, b) => Math.random() < .5 ? a : b
const mix = (a, b, p) => a + (b - a) * p, hold = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = p => p * p * (3 - 2 * p), part = (p, a, b) => hold((p - a) / (b - a))
function shuffled(list) { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = whole(0, i);[l[i], l[j]] = [l[j], l[i]] } return l }

const heart = color => `<svg viewBox="0 0 200 184"><path d="${HEART}" fill="${color}"/><path d="M36 50C39 38 47 31 58 30" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/></svg>`
const penguin = () => document.querySelector('.tux').innerHTML
const icon = name => `<img src="../icones/${name}.svg" alt="">`

/** Something that stands on its feet: x is its middle, y its ground. */
function actor(stage, inside, size, cls = '') {
  const e = document.createElement('div'); e.className = 'actor ' + cls; e.innerHTML = inside; e.style.width = size + 'px'; stage.box.append(e)
  return { e, size, put(x, y, turn = 0, scale = 1, flip = false, high = size) { e.style.transform = `translate3d(${(x - size / 2).toFixed(1)}px,${(y - high).toFixed(1)}px,0) rotate(${turn.toFixed(1)}deg) scale(${flip ? -scale : scale},${scale})` } }
}
/** Hills that are never the same: the ground of the stage, and what is its height at each point. */
function hills(stage, level, high) {
  const a = between(1.1, 2.1), b = between(2.6, 4.2), f = between(0, TAU), g = between(0, TAU)
  const y = x => stage.H * (level + high * (Math.sin(x / stage.W * TAU * a * stage.wide + f) * .65 + Math.sin(x / stage.W * TAU * b * stage.wide + g) * .35))
  let d = `M-40 ${stage.H + 2}`; for (let x = -40; x <= stage.W + 40; x += 12) d += `L${x} ${y(x).toFixed(1)}`
  stage.ground.innerHTML = `<path d="${d}L${stage.W + 40} ${stage.H + 2}Z"/>`
  return { y, turn: x => Math.atan2(y(x + 14) - y(x - 14), 28) * 180 / Math.PI }
}
const flat = (stage, level) => { stage.ground.innerHTML = `<path d="M0 ${stage.H * level}H${stage.W}V${stage.H + 2}H0Z"/>`; return stage.H * level }

const ACTS = {
  // the car leads a line of programs over the hills
  parade(s) {
    const land = hills(s, .76, .1), size = s.unit * .72, back = Math.random() < .5, gap = size * 1.16
    const line = [actor(s, vrumbi(either('rindo', 'sorrisao'), { tamanho: 100 }), size * 1.5), ...shuffled(NAMES).slice(0, whole(5, 8)).map(n => actor(s, icon(n), size))], last = actor(s, penguin(), size * 1.05), long = line.length * gap
    return (p, speed, t) => [...line, last].forEach((one, i) => {
      const at = mix(-size * 2, s.W + long + size * 3, p) - (i ? i * gap + size * .35 : 0), x = back ? s.W - at : at
      one.put(x, land.y(x) + 3 - Math.abs(Math.sin(t * 7 + i * 1.3)) * hold(speed * 1600, 0, 16), land.turn(x) * .8, 1, back, one === line[0] ? size * 1.24 : one === last ? size * 1.24 : size)
    })
  },
  // hearts take the programs, and a penguin, for a flight
  flight(s) {
    s.ground.innerHTML = ''
    const wind = between(-.18, .18), crew = shuffled(NAMES).slice(0, s.W < 700 ? 6 : 9), all = shuffled([...crew.map(icon), penguin()]).map((what, i, l) => {
      const size = s.unit * between(.62, .95)
      return { a: actor(s, `<div class="air">${heart(COLORS[i % 6])}<i></i>${what}</div>`, size), x: (i + .5) / l.length + between(-.03, .03), late: between(0, .2), sway: between(8, 22), f: between(0, TAU), size }
    })
    return (p, speed, t) => all.forEach(o => { const q = hold((p - o.late) / .74, -.1, 1.1); o.a.put((o.x + wind * (q - .5)) * s.W + Math.sin(t * 1.3 + o.f) * o.sway, mix(s.H + o.size * 2.2, -o.size * .6, q), Math.sin(t * 1.3 + o.f + .8) * 7) })
  },
  // the penguin slides, turns in the air and lands on the car, that takes it home
  slide(s) {
    const back = Math.random() < .5, turns = whole(1, 3), W = s.W, H = s.H, end = W * .42, floor = H * .86, X = x => back ? W - x : x
    const slope = x => x < end ? mix(H * .3, H * .78, ease(hold(x / (end * .78)))) - part(x, end * .7, end) ** 2 * H * .13 : floor
    let d = `M${X(-40)} ${H + 2}`; for (let x = -40; x <= end; x += 8) d += `L${X(x)} ${slope(x).toFixed(1)}`
    s.ground.innerHTML = `<path d="${d}L${X(end)} ${floor}L${X(W + 40)} ${floor}V${H + 2}Z"/>`
    const size = s.unit * 1.05, car = actor(s, vrumbi('oba', { tamanho: 100 }), size * 1.5), bird = actor(s, penguin(), size), fans = shuffled(NAMES).slice(0, 4).map((n, i) => ({ a: actor(s, icon(n), size * .6), x: W * (.47 + i * .075) })), sit = W * .84, roof = floor - size * .78, top = H * between(.02, .12)
    return (p, speed, t) => {
      const a = part(p, .2, .44), air = part(p, .44, .62), go = part(p, .66, .95) ** 2, away = sit + go * (W * .5 + size), dir = back ? -1 : 1
      fans.forEach((f, i) => f.a.put(X(f.x), floor + 2 - Math.abs(Math.sin(t * 5 + i)) * 22 * (air > 0 && go < .6 ? 1 : .12), 0, 1))
      car.put(X(away), floor + 3 + Math.sin(air * Math.PI) * 0, 0, 1, back, size * 1.24)
      if (air <= 0) { const x = mix(-size, end, a * a * .6 + a * .4); bird.put(X(x), slope(x) + 6, dir * (58 + a * 18), 1, back, size * 1.1) }
      else if (air < 1) { const x = mix(end, sit, air), y = (1 - air) ** 2 * slope(end - 1) + 2 * air * (1 - air) * (top - H * .3) + air ** 2 * roof; bird.put(X(x), y, dir * (76 + (turns * 360 - 76) * air), 1, back, size * 1.2) }
      else bird.put(X(away), roof - Math.abs(Math.sin(t * 6)) * 5, dir * -4 * go, 1, back, size * 1.2)
    }
  },
  // the two friends throw the programs to one another
  juggle(s) {
    const y = flat(s, .86), size = s.unit, wide = Math.min(s.W * .74, 820), a = (s.W - wide) / 2, b = a + wide, swap = Math.random() < .5, high = between(.62, .74), laps = between(1.5, 2.3)
    const bird = actor(s, penguin(), size * 1.15), car = actor(s, vrumbi('rindo', { tamanho: 100 }), size * 1.6), all = shuffled(NAMES).slice(0, whole(6, 9)).map((n, i, l) => ({ a: actor(s, icon(n), size * .62), o: i / l.length, r: either(-1, 1) * whole(1, 2) }))
    return (p, speed, t) => {
      all.forEach((o, i) => { const q = (p * laps + o.o + t * .05) % 1, there = q < .5, u = there ? q * 2 : q * 2 - 1, x = there ? mix(a, b, u) : mix(b, a, u); o.a.put(x, y - size * .75 - Math.sin(u * Math.PI) * s.H * (there ? high : high * .5), o.r * u * 360) })
      const beat = Math.sin((p * laps * all.length + t * .05 * all.length) * TAU)
      bird.put(swap ? b : a, y + 4 - Math.max(0, beat) * 9, beat * 5, 1, swap, size * 1.36); car.put(swap ? a : b, y + 4 - Math.max(0, -beat) * 9, 0, 1, false, size * 1.32)
    }
  },
  // everything turns around the heart
  orbit(s) {
    s.ground.innerHTML = ''
    const size = s.unit, x = s.W / 2, y = s.H / 2, big = actor(s, heart('#ff4a3d'), size * 2.1), lean = either(-1, 1) * between(.12, .34), dir = either(-1, 1), laps = between(.8, 1.4), riders = shuffled(NAMES).map((n, i) => ({ a: actor(s, icon(n), size * .66), ring: i % 2, o: i / 11 * TAU }))
    return (p, speed, t) => {
      const open = ease(part(p, .08, .5)) * (1 - ease(part(p, .86, 1)) * .5), beat = 1 + Math.max(0, Math.sin(t * 4.4)) * .07; big.put(x, y, Math.sin(t) * 4, beat, false, size * .97)
      riders.forEach(o => { const w = o.o + dir * (p * TAU * laps + t * .16) * (o.ring ? 1 : -1), rx = Math.min(s.W * .43, 560) * (o.ring ? 1 : .68) * open, u = Math.cos(w) * rx, v = Math.sin(w) * s.H * (o.ring ? .3 : .2) * open, z = Math.sin(w); o.a.put(x + u, y + v + u * lean * .6 + size * .33, 0, .78 + z * .3); o.a.e.style.zIndex = z > 0 ? 3 : 1 })
      big.e.style.zIndex = 2
    }
  }
}

/** The end of the show: the programs come from everywhere and draw a heart. */
function finale(s) {
  const many = s.W < 700 ? 26 : 36, k = Math.min(s.W * .43, s.H * .4) / 17, size = k * 3.6, list = Array.from({ length: Math.ceil(many / 11) }, () => shuffled(NAMES)).flat(), word = s.root.querySelector('b'), X = s.W / 2, Y = s.H * .47
  const far = () => { const w = between(0, TAU), r = Math.hypot(s.W, s.H) * between(.38, .72); return [X + Math.cos(w) * r, Y + Math.sin(w) * r, between(-300, 300)] }
  const steps = Array.from({ length: 721 }, (_, i) => { const w = i / 720 * TAU; return [16 * Math.sin(w) ** 3, -(13 * Math.cos(w) - 5 * Math.cos(2 * w) - 2 * Math.cos(3 * w) - Math.cos(4 * w))] }), run = [0]
  for (let i = 1; i < 721; i++) run.push(run[i - 1] + Math.hypot(steps[i][0] - steps[i - 1][0], steps[i][1] - steps[i - 1][1]))
  const all = Array.from({ length: many }, (_, i) => ({ a: actor(s, icon(list[i]), size), to: steps[run.findIndex(v => v >= run[720] * i / many)], from: far(), out: far(), late: between(0, .14) }))
  return (p, speed, t) => {
    const beat = 1 + Math.max(0, Math.sin(t * 4.4)) * .045 * part(p, .44, .5)
    all.forEach(o => { const a = ease(part(p, .1 + o.late, .36 + o.late)), b = part(p, .78, 1) ** 2, x = X + o.to[0] * k * beat, y = Y + o.to[1] * k * beat; o.a.put(mix(mix(o.from[0], x, a), o.out[0], b), mix(mix(o.from[1], y, a), o.out[1], b) + size / 2, o.from[2] * (1 - a) + o.out[2] * b, .7 + a * .3) })
    const seen = ease(part(p, .42, .54)) * (1 - part(p, .8, .9)); word.style.opacity = seen; word.style.scale = .7 + seen * .3
  }
}

const stages = [...document.querySelectorAll('.stage')].map(root => ({ root, box: root.querySelector('.box'), ground: root.querySelector('svg') }))
let order = [], colors = []
const draw = () => { order = shuffled(Object.keys(ACTS)); colors = shuffled([0, 1, 2, 3, 4, 5]) }
const where = s => { const r = s.root.getBoundingClientRect(), last = s.root.classList.contains('last'); return hold(last ? (innerHeight * .55 - r.top) / (r.height - innerHeight * .1) : (innerHeight - r.top) / (innerHeight + r.height)) }
function build() {
  stages.forEach((s, i) => {
    s.box.replaceChildren(); s.W = s.box.clientWidth; s.H = s.box.clientHeight; s.wide = hold(s.W / 900, .5, 1.5); s.unit = hold(s.W * .115, 58, 108)
    s.ground.setAttribute('viewBox', `0 0 ${s.W} ${s.H}`); s.root.dataset.sky = colors[i]; s.play = s.root.classList.contains('last') ? finale(s) : ACTS[order[i]](s); s.p ??= null
    s.play(calm ? .5 : where(s), 0, 0)
  })
}
let running = 0
function frame(ms) {
  running = 0; let alive = false
  for (const s of stages) { if (!s.seen) continue; alive = true; const to = where(s), before = s.p ?? to; s.p = before + (to - before) * .14; s.play(s.p, Math.abs(s.p - before), ms / 1000) }
  if (alive) running = requestAnimationFrame(frame)
}
export function again() { draw(); build() }
draw(); build()
if (!calm) {
  const eye = new IntersectionObserver(list => { for (const one of list) { const s = stages.find(x => x.root === one.target); s.seen = one.isIntersecting; if (!s.seen) s.p = null } running ||= requestAnimationFrame(frame) }, { rootMargin: '80px' })
  stages.forEach(s => eye.observe(s.root))
}
let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; build() } })
