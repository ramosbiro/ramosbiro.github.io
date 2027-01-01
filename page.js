import { scenes } from './scenes.js?v=a12930ae'
import { write } from './animacao.js?v=2e52c890'
import { start, tone, jump, onshape } from './apoio/show.js?v=6e73bb99'
import { arrive } from './pilha.js?v=e646fdd5'
import { vrumbi, vrumbiShow } from './vrumbi.js?v=e7edb25b'
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, cards = $$('.card')
const keep = (k, v) => { try { localStorage.setItem(k, v) } catch {} }, kept = k => { try { return localStorage.getItem(k) } catch { return null } }

$('#index').append(...cards.map(c => { const li = document.createElement('li'), a = document.createElement('a'), tile = document.createElement('i'); a.href = '#' + c.id; a.style.cssText = c.style.cssText; tile.append(c.querySelector('h2 img').cloneNode()); a.append(tile, c.querySelector('h2').textContent); li.append(a); return li }))

/* The character of Vrumbi is alive: in its icons, and on the road at the end, where it does all its tricks */
$$('#vrumbi h2 img, .apps a[href="#vrumbi"] img').forEach(i => { i.outerHTML = vrumbi('feliz', { vivo: true, tamanho: 72 }) })
let rest = null
const perform = on => { rest?.(); rest = on ? vrumbiShow($('.driver'), { tamanho: 132, intervalo: 2000 }) : null }

/* Language */
let lang = (new URLSearchParams(location.search).get('lang') || navigator.language).startsWith('pt') ? 'pt' : 'en', tongue = lang, tell = t => t
const w = (p, e) => lang === 'pt' ? p : tell(e)
function speak() {
  const pt = lang === 'pt'; root.lang = pt ? 'pt-BR' : 'en'; document.title = w('Leandro Ramos, desenvolvedor full stack', 'Leandro Ramos, full stack developer')
  $$('[data-pt]').forEach(e => { e.dataset.en ??= e.innerHTML; e.innerHTML = pt ? e.dataset.pt : e.dataset.en })
  $$('[data-site]').forEach(a => { a.href = a.href.split('?')[0] + '?lang=' + tongue })
  $$('[data-doc]').forEach(a => { a.href = a.href.replace(/TECHNOLOGY|TECNOLOGIA/, pt ? 'TECNOLOGIA' : 'TECHNOLOGY') })
  $$('[data-cv]').forEach(a => { a.href = 'https://github.com/ramosbiro/ramosbiro/raw/main/' + (pt ? 'Curriculo-Leandro-Ramos-FullStack-2026-PT-BR.pdf' : 'Resume-Leandro-Ramos-FullStack-2026-EN-US.pdf') })
  const b = $('#lang'); if (b) { b.textContent = pt ? 'EN' : 'PT'; b.ariaLabel = b.title = pt ? 'English' : 'Português' }
  label()
}
function label() {
  const name = (id, text) => { $(id).ariaLabel = $(id).title = text }
  name('#theme', dark() ? w('Tema claro', 'Light theme') : w('Tema escuro', 'Dark theme')); name('#motion', moving ? w('Parar os desenhos', 'Stop the drawings') : w('Mover os desenhos', 'Play the drawings'))
}
$('#lang').onclick = () => { lang = tongue = lang === 'pt' ? 'en' : 'pt'; speak(); drawAll(); history.replaceState(null, '', '?lang=' + lang + location.hash) }

/* Theme: the one of the system until the visitor picks one */
let world = null
const system = matchMedia('(prefers-color-scheme: dark)'), calm = matchMedia('(prefers-reduced-motion: reduce)')
const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches
const paint = () => { root.classList.toggle('dark', dark()); tone(dark()); world?.style(); label() }
system.onchange = paint
$('#theme').onclick = e => {
  const next = dark() ? 'light' : 'dark', change = () => { root.dataset.theme = next; keep('theme', next); paint() }
  if (!document.startViewTransition || calm.matches) return change()
  const b = e.currentTarget.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2
  document.startViewTransition(change).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 550, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {})
}

/* Drawings: made one at a time while the page rests, and only the ones in sight move */
let moving = kept('motion') ? kept('motion') === 'on' : !calm.matches
const rest_ = f => (window.requestIdleCallback || (g => setTimeout(g, 60)))(f, { timeout: 1500 })
const arts = $$('[data-scene]').map(svg => {
  const art = { svg, card: svg.closest('.card'), t: 3.200, pointer: null, seen: false, cost: 0, turn: 0 }
  const move = e => { const b = svg.getBoundingClientRect(); art.pointer = { x: (e.clientX - b.x) / b.width, y: (e.clientY - b.y) / b.height }; if (!moving) draw(art, true) }
  svg.addEventListener('pointermove', move, { passive: true }); svg.addEventListener('pointerdown', move, { passive: true })
  for (const n of ['pointerleave', 'pointercancel']) svg.addEventListener(n, () => { art.pointer = null })
  return art
})
// where the devices in 3D are on the way, no other drawing comes before them
const able = !calm.matches && !!document.createElement('canvas').getContext('webgl2'); let waiting = able; root.classList.toggle('wait', waiting)
const make = a => { if (!a.draw && !(waiting && a.card)) { a.draw = scenes[a.svg.dataset.scene](a.svg); draw(a, !moving) } }
const draw = (art, still) => art.draw?.(art.t, art.pointer, lang, still), drawAll = () => { arts.forEach(a => draw(a, true)); film() }
const queue = [...arts], next = () => rest_(() => { const a = queue.shift(); if (a) { make(a); next() } })
const watch = new IntersectionObserver(list => list.forEach(e => { const a = arts.find(a => a.svg === e.target); a.seen = e.isIntersecting; if (a.seen) make(a) }), { threshold: [0, .3], rootMargin: '-6% 0px' })
arts.forEach(a => watch.observe(a.svg))
/* TuxStyle is a film of its own desktop, with the real effects of the program */
const movie = $('video.scene-art'); let near = false
const film = () => { if (!movie || !near) return; const src = `estilo-${lang}.mp4`; if (movie.getAttribute('src') !== src) movie.src = src; if (moving && movie.seen) movie.play().catch(() => {}); else movie.pause() }
if (movie) { new IntersectionObserver(l => { near ||= l.at(-1).isIntersecting; film() }, { rootMargin: '1200px' }).observe(movie); new IntersectionObserver(l => { movie.seen = l.at(-1).isIntersecting; film() }).observe(movie) }

/* The devices in 3D take the place of the drawings where the browser can make them; without them the drawings go on */
const SHOTS = { tuxkeys: 4, tuxstyle: 0, tuxvolt: 4, tuxfiles: 3, tuxjoy: 1, tuxgrid: 0, vrumbi: 4, 'vrumbi-clima': 4, 'vrumbi-treino': 4, wakedrim: 4, urnapad: 4 }
async function three() {
  if (!able) return
  const { palco } = await import('./palco.js?v=9fca567b'); await document.fonts?.ready
  world = await palco(cards.map(c => ({ id: c.id, spot: c.querySelector('.art'), count: SHOTS[c.id], video: c.querySelector('video') }))); root.classList.add('three'); root.classList.remove('wait'); queue.length = 0
  const still = () => { if (!moving) world.frame(performance.now(), true) }; addEventListener('scroll', still, { passive: true }); still()
}

$('#copy').onclick = async e => {
  const word = e.currentTarget.querySelector('span'), say = t => { word.textContent = t }
  try { await navigator.clipboard.writeText('ramosbiro@gmail.com'); say(w('Copiado', 'Copied')) } catch { say('ramosbiro@gmail.com') }
  setTimeout(() => say(w('Copiar', 'Copy')), 2000)
}

/* Cards rise when the reader gets to them, and what they hold follows */
$$('.apps li').forEach((li, k) => li.style.setProperty('--k', k))
if (moving) { arrive(cards.map(c => c.firstElementChild).concat($$('.job:not(.contact), .gift, .contact'))); arrive($$('.lead')) }
const hello = () => { if (moving) $$('h1, .role').forEach((e, i) => write(e, 100 + i * 220)) }
/* The points at the top make each program in turn; its icon rises, and an icon that is touched calls its own */
const order = cards.map(c => c.id), who = $('.who'), tiles = $$('.apps li')
const present = n => { const c = cards[n - 1]; tiles.forEach((li, i) => li.classList.toggle('up', i === n - 1)); who.classList.toggle('on', !!c); if (c) { who.style.cssText = c.style.cssText; who.href = '#' + c.id; who.textContent = c.querySelector('h2').textContent; if (moving) write(who) } }
onshape(present); tiles.forEach((li, i) => li.addEventListener('pointerenter', () => jump(i + 1)))
rest_(() => start(order, true, () => !moving))
let last = 0
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now
  world?.frame(now)
  // a drawing that weighs on this device moves at half the pace of the screen
  arts.forEach(a => { if (!a.seen || !a.draw || world && a.card) return; a.t += dt; if (a.cost > 5 && (a.turn ^= 1)) return; const from = performance.now(); draw(a); a.cost += (performance.now() - from - a.cost) * .1 })
  if (moving) requestAnimationFrame(tick)
}
const play = () => { root.classList.toggle('still', !moving); if (moving || !$('.driver').firstChild) perform(true); if (!moving) perform(false); label(); film(); if (moving) requestAnimationFrame(n => { last = n; tick(n) }) }
$('#motion').onclick = () => { moving = !moving; keep('motion', moving ? 'on' : 'off'); play() }

speak(); paint(); hello()
/* The other languages, with the flags; without them the button above goes on */
const texts = new URL('./textos.js?v=ffb02d6b', import.meta.url).href
import('/idiomas/pagina.js?v=ce6eb4b1').then(m => m.page($('#lang'), texts, (k, say) => { tell = say; if (k === tongue) return; lang = k === 'pt' ? 'pt' : 'en'; tongue = k; speak(); drawAll(); queueMicrotask(hello) })).catch(() => {})
root.classList.add('js'); next(); play(); three().catch(e => { console.warn(e); world = null; waiting = false; root.classList.remove('wait'); arts.forEach(a => a.seen && make(a)); queue.push(...arts); next() }); document.fonts?.ready.then(() => { if (!moving) drawAll() })

/* A page left open, or kept by the phone, fetches the new version by itself */
const version = t => t.match(/page\.js\?v=([0-9a-f]+)/)?.[1], mine = version(document.querySelector('script[type=module]').src)
let asked = 0
async function renew() {
  if (document.hidden || Date.now() - asked < 60000) return
  asked = Date.now()
  try {
    const now = version(await (await fetch('./?' + asked, { cache: 'no-store' })).text())
    if (now && now !== mine && sessionStorage.getItem('renewed') !== now) { sessionStorage.setItem('renewed', now); await fetch(location.href.split('#')[0], { cache: 'reload' }); location.reload() }
  } catch {}
}
renew(); document.addEventListener('visibilitychange', renew); addEventListener('pageshow', renew); setInterval(renew, 300000)
