import { scenes } from './scenes.js?v=14'
import { write, enter, cards as arrive } from './animacao.js?v=1'
import { start, tone } from './apoio/show.js?v=7'
import { vrumbi, vrumbiShow } from './vrumbi.js?v=1'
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
const system = matchMedia('(prefers-color-scheme: dark)'), calm = matchMedia('(prefers-reduced-motion: reduce)')
const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches
const paint = () => { root.classList.toggle('dark', dark()); tone(dark()); label() }
system.onchange = paint
$('#theme').onclick = e => {
  const next = dark() ? 'light' : 'dark', change = () => { root.dataset.theme = next; keep('theme', next); paint() }
  if (!document.startViewTransition || calm.matches) return change()
  const b = e.currentTarget.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2
  document.startViewTransition(change).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 550, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {})
}

/* Drawings: only the ones on the screen move */
let moving = kept('motion') ? kept('motion') === 'on' : !calm.matches
const arts = $$('[data-scene]').map(svg => {
  const art = { svg, draw: scenes[svg.dataset.scene](svg), t: 3.200, pointer: null, seen: false, card: svg.closest('.card') }
  const move = e => { const b = svg.getBoundingClientRect(); art.pointer = { x: (e.clientX - b.x) / b.width, y: (e.clientY - b.y) / b.height }; if (!moving) draw(art, true) }
  svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move)
  for (const n of ['pointerleave', 'pointercancel']) svg.addEventListener(n, () => { art.pointer = null })
  return art
})
const draw = (art, still) => art.draw(art.t, art.pointer, lang, still), drawAll = () => arts.forEach(a => draw(a, true))
const watch = new IntersectionObserver(list => list.forEach(e => { const a = arts.find(a => a.svg === e.target); a.seen = e.isIntersecting }), { rootMargin: '80px' })
arts.forEach(a => watch.observe(a.svg))

$('#copy').onclick = async e => {
  const word = e.currentTarget.querySelector('span'), say = t => { word.textContent = t }
  try { await navigator.clipboard.writeText('ramosbiro@gmail.com'); say(w('Copiado', 'Copied')) } catch { say('ramosbiro@gmail.com') }
  setTimeout(() => say(w('Copiar', 'Copy')), 2000)
}

/* Cards and texts come in while the page scrolls, never the same way */
$$('.apps li').forEach((li, k) => li.style.setProperty('--k', k))
const come = (e, wait) => enter(e, wait, 'h2, h3, .status, .what, .say p, .job>p', '.tech li, .facts li, .stack li, .links a, .how, .ways li, .gift .help')
if (moving) { arrive(cards.map(c => c.firstElementChild).concat($$('.job:not(.contact), .gift')), come); arrive($$('.lead'), e => { e.style.visibility = ''; e.querySelectorAll('h2, p').forEach((x, i) => write(x, i * 160)) }) }
const hello = () => { if (moving) $$('h1, .role').forEach((e, i) => write(e, 150 + i * 220)) }
start(['tuxkeys', 'tuxstyle', 'tuxvolt', 'vrumbi'], true, () => !moving)
let last = 0
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now
  arts.forEach(a => { if (a.seen) { a.t += dt; draw(a) } })
  if (moving) requestAnimationFrame(tick)
}
const play = () => { root.classList.toggle('still', !moving); if (moving || !$('.driver').firstChild) perform(true); if (!moving) perform(false); label(); if (moving) requestAnimationFrame(n => { last = n; tick(n) }) }
$('#motion').onclick = () => { moving = !moving; keep('motion', moving ? 'on' : 'off'); play() }

speak(); paint(); hello()
/* The other languages, with the flags; without them the button above goes on */
const texts = new URL('./textos.js?v=2', import.meta.url).href
import('/idiomas/pagina.js?v=1').then(m => m.page($('#lang'), texts, (k, say) => { lang = k === 'pt' ? 'pt' : 'en'; tongue = k; tell = say; speak(); drawAll(); queueMicrotask(hello) })).catch(() => {})
root.classList.add('js'); drawAll(); play(); document.fonts?.ready.then(() => { if (!moving) drawAll() })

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
