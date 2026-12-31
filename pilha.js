// How a card arrives: it rises, the drawing comes from its side and what is written follows, once. Only opacity and position move.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, OUT = 'cubic-bezier(.16,.84,.3,1)', clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const show = (e, from, wait, ms = 700) => e.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: ms, delay: wait, easing: OUT, fill: 'backwards' })
/** The letters of a name go up one after the other. */
function letters(e, wait) {
  if (/[\u0590-\u08ff\u0900-\u097f]/.test(e.textContent) || e.textContent.length > 26 || e.closest('[dir=rtl]')) return show(e, 'translateY(1em)', wait)
  const words = e.textContent, all = document.createDocumentFragment(); e.ariaLabel = words
  words.split(/(\s+)/).forEach(w => { if (/^\s*$/.test(w)) return all.append(w); const s = document.createElement('span'); s.style.cssText = 'display:inline-block;white-space:nowrap'; for (const c of w) { const l = document.createElement('span'); l.style.display = 'inline-block'; l.textContent = c; s.append(l) } all.append(s) })
  e.replaceChildren(all); const parts = [...e.querySelectorAll('span > span')]
  parts.forEach((l, i) => show(l, 'translateY(.9em) rotate(12deg)', wait + i * 32, 650)); setTimeout(() => { if (e.textContent === words) { e.textContent = words; e.removeAttribute('aria-label') } }, wait + parts.length * 32 + 700)
}
export function rise(face, wait = 0) {
  face.style.visibility = ''; if (calm) return
  show(face, 'translateY(110px)', wait, 850)
  const art = face.querySelector(':scope > .art, :scope > .scene-art'), side = art && art.offsetLeft < face.offsetWidth * .3 ? -1 : 1; if (art && !face.matches('.job')) show(art, innerWidth > 860 ? `translateX(${side * 90}px)` : 'translateY(30px) scale(.94)', wait + 160, 900)
  let at = wait + 260
  for (const e of face.querySelectorAll('h2, .words > :not(h2, ul), .words > ul > li, .job > h3, .job > p, .job > ul > li, .say p, .ways li, .gift p, .gift .help')) {
    if (e.parentElement.closest('.how')) continue
    if (e.matches('h2')) { const name = e.querySelector('span'), icon = e.querySelector('img, .vb'); if (icon) show(icon, 'scale(.2) rotate(-40deg)', at, 800); letters(name || e, at + 90); at += 150 }
    else if (e.matches('li')) { show(e, 'translateY(18px)', at, 520); if (e.parentElement.matches('.facts')) count(e, at); at += 32 }
    else { show(e, 'translateY(30px)', at); at += 80 }
  }
}
/** Each one waits out of sight and rises when the reader gets to it. */
export function arrive(list, come = rise) {
  if (calm) return
  const watch = new IntersectionObserver(all => { let i = 0; for (const { target: e, isIntersecting: on } of all) if (on) { watch.unobserve(e); come(e, i++ * 110) } }, { rootMargin: '0px 0px -12% 0px' })
  list.forEach(e => { e.style.visibility = 'hidden'; watch.observe(e) })
}
/** The first number of a line goes up from zero, keeping the way it is written. */
export function count(e, wait = 0) {
  if (calm || e.counting || e.children.length) return
  const whole = e.textContent, m = whole.match(/\d+(?:[.,\u00a0\u202f ]\d{3})*/); if (!m || +m[0].replace(/\D/g, '') < 2) return
  const goal = +m[0].replace(/\D/g, ''), mark = m[0].match(/\D/)?.[0] || '', write = v => whole.slice(0, m.index) + String(v).replace(/\B(?=(\d{3})+$)/g, mark) + whole.slice(m.index + m[0].length)
  let shown = whole, from = 0; e.counting = true; e.style.minWidth = e.offsetWidth + 'px'
  const step = now => { from ||= now + wait; if (e.textContent !== shown) { e.counting = false; return } const k = clamp((now - from) / 900); shown = e.textContent = k < 1 ? write(Math.round(goal * (1 - (1 - k) ** 4))) : whole; if (k < 1) requestAnimationFrame(step); else { e.counting = false; e.style.minWidth = '' } }
  requestAnimationFrame(step)
}
