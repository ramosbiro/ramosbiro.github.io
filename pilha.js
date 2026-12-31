// What answers to the scroll and to the hand: cards that pile up, light and depth under the pointer, numbers that count.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const main = document.querySelector('main'), pile = [...main.children], bottom = 16
/** A card taller than the screen stops when its end shows; the next one slides over it. */
const measure = () => pile.forEach(e => e.style.setProperty('--top', Math.min(bottom, innerHeight - e.offsetHeight - bottom) + 'px'))
let asked = 0, colored = null
function place() {
  asked = 0; const H = innerHeight, tops = pile.map(e => e.getBoundingClientRect().top); let now = null
  pile.forEach((e, i) => {
    const long = e.offsetHeight, over = i + 1 < pile.length ? clamp((tops[i] + long - tops[i + 1]) / Math.min(long, H)) : 0
    if (!calm) e.style.setProperty('--gone', over.toFixed(3))
    e.classList.toggle('under', over > .97)
    if (tops[i] < H * .55 && tops[i] + long > H * .3) now = e
  })
  if (now !== colored) { colored = now; const c = now && (now.matches('.card') ? now : now.querySelector('.card')); root.style.setProperty('--tint', c ? c.style.getPropertyValue('--bg') : 'var(--paper)') }
}
const ask = () => { asked ||= requestAnimationFrame(place) }
/** Where a card is in the page, not where it is held. */
export function go(id, smooth = true) {
  const card = document.getElementById(id), item = pile.find(e => e.contains(card)); if (!item) return false
  let y = main.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(main).paddingTop); const gap = parseFloat(getComputedStyle(main).rowGap) || 0
  for (const e of pile) { if (e === item) break; y += e.offsetHeight + gap }
  if (item !== card) y += card.offsetTop
  scrollTo({ top: y - bottom, behavior: smooth && !calm ? 'smooth' : 'instant' }); return true
}
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && !e.ctrlKey && !e.metaKey && go(a.hash.slice(1))) { e.preventDefault(); history.replaceState(null, '', a.hash) } })
addEventListener('hashchange', () => go(location.hash.slice(1)))
new ResizeObserver(() => { measure(); ask() }).observe(main); addEventListener('resize', () => { measure(); ask() }); addEventListener('scroll', ask, { passive: true }); measure(); place()
if (location.hash) addEventListener('load', () => setTimeout(() => go(location.hash.slice(1), false), 60))

if (!calm) {
  let held = null, frame = 0, spot = [0, 0]
  const lean = () => {
    frame = 0; if (!held) return
    const b = held.getBoundingClientRect(), x = clamp((spot[0] - b.x) / b.width), y = clamp((spot[1] - b.y) / b.height), much = Math.min(1, 700 / b.width)
    held.style.setProperty('--lx', (x * 100).toFixed(1) + '%'); held.style.setProperty('--ly', (y * 100).toFixed(1) + '%'); held.style.setProperty('--px', (x - .5).toFixed(3)); held.style.setProperty('--py', (y - .5).toFixed(3))
    const ax = (.5 - y) * 5 * much, ay = (x - .5) * 7 * much, a = Math.hypot(ax, ay); held.style.setProperty('--lean', a > .05 ? `${(ax / a).toFixed(3)} ${(ay / a).toFixed(3)} 0 ${a.toFixed(2)}deg` : '0 0 1 0deg')
  }
  const drop = () => { if (held) { held.classList.remove('lit'); for (const k of ['--lean', '--px', '--py']) held.style.removeProperty(k); held = null } }
  const see = e => { const at = e.target.closest?.('.face, .job, .contact, .gift'); if (at !== held) { drop(); held = at; at?.classList.add('lit') } spot = [e.clientX, e.clientY]; if (held) frame ||= requestAnimationFrame(lean) }
  document.addEventListener('pointermove', see, { passive: true }); document.addEventListener('pointerdown', see, { passive: true })
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { if (e.pointerType !== 'mouse') drop() }); root.addEventListener('pointerleave', drop)
}

/** The first number of a line goes up from zero, keeping the way it is written. */
export function count(e, wait = 0) {
  if (calm || e.counting || e.children.length) return
  const whole = e.textContent, m = whole.match(/\d+(?:[.,\u00a0\u202f ]\d{3})*/); if (!m || +m[0].replace(/\D/g, '') < 2) return
  const goal = +m[0].replace(/\D/g, ''), mark = m[0].match(/\D/)?.[0] || '', write = v => whole.slice(0, m.index) + String(v).replace(/\B(?=(\d{3})+$)/g, mark) + whole.slice(m.index + m[0].length)
  let shown = e.textContent = write(0), from = 0; e.counting = true
  const step = now => { from ||= now + wait; if (e.textContent !== shown) { e.counting = false; return } const k = clamp((now - from) / 1300); shown = e.textContent = k < 1 ? write(Math.round(goal * (1 - (1 - k) ** 4))) : whole; if (k < 1) requestAnimationFrame(step); else e.counting = false }
  requestAnimationFrame(step)
}
