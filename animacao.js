// Movement for the pages: cards and texts that arrive in a way drawn each time, and titles whose letters answer to the mouse and the finger.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tongue = () => document.documentElement.lang || 'en'
const draw = a => a[Math.floor(Math.random() * a.length)], any = (a, b) => a + Math.random() * (b - a), SPRING = 'linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1)'
if (!calm) document.head.append(Object.assign(document.createElement('style'), { textContent: '.w{display:inline-block;white-space:pre}.c{display:inline-block}' }))
const JOINED = /[\u0600-\u06ff\u0900-\u097f]/
function pieces(e, letters) {
  if (!e.dataset.cut || e.dataset.cut !== e.textContent) {
    const rtl = getComputedStyle(e).direction === 'rtl', walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode)
    for (const node of nodes) {
      const bits = [...new Intl.Segmenter(tongue(), { granularity: 'word' }).segment(node.data)].map(x => x.segment), all = document.createDocumentFragment(); let word = null
      const close = () => { if (word) all.append(word); word = null }
      for (const [i, bit] of bits.entries()) {
        if (/^\s+$/.test(bit)) { if (rtl && word?.dir === 'ltr' && /^[\p{Script=Latin}\d]/u.test(bits[i + 1] || '')) { word.append(bit); continue } close(); all.append(bit); continue }  // in a page from right to left, a name in Latin letters stays in one piece
        const wide = /[\u3040-\u9fff]/.test(bit); if (wide && !/^[、。，！？：；」）]/.test(bit)) close()
        word ||= Object.assign(document.createElement('span'), { className: 'w', dir: /[\u0590-\u08ff]/.test(bit) ? 'rtl' : /\p{L}|\d/u.test(bit) ? 'ltr' : '' })
        if (letters && !JOINED.test(bit)) for (const c of new Intl.Segmenter(tongue()).segment(bit)) word.append(Object.assign(document.createElement('span'), { className: 'c', textContent: c.segment })); else word.append(bit)
      }
      close(); node.replaceWith(all)
    }
    e.dataset.cut = e.textContent
  }
  const words = [...e.querySelectorAll('.w')]; return letters ? words.flatMap(w => w.children.length ? [...w.children] : [w]) : words
}
const TITLES = [
  () => () => ({ opacity: 0, transform: `translate(${any(-140, 140)}px,${any(-120, 120)}px) rotate(${any(-160, 160)}deg) scale(${any(.2, 2.2)})` }),
  () => () => ({ opacity: 0, transform: 'translateY(.9em) rotate(14deg)' }),
  () => () => ({ opacity: 0, transform: 'perspective(500px) rotateX(-100deg) translateY(-.3em)' }),
  () => () => ({ opacity: 0, transform: 'scale(3.4)', filter: 'blur(14px)' }),
  () => i => ({ opacity: 0, transform: `translateY(${i % 2 ? 1.1 : -1.1}em)` }),
  () => () => ({ opacity: 0, transform: 'perspective(500px) rotateY(110deg) translateX(.5em)' })
]
const LINES = [() => ({ opacity: 0, transform: 'translateY(1em)' }), () => ({ opacity: 0, filter: 'blur(9px)' }), () => ({ opacity: 0, transform: `translate(${any(-24, 24)}px,${any(-18, 18)}px) rotate(${any(-9, 9)}deg)` }), () => ({ opacity: 0, transform: 'translateX(1.4em)' })]
export function write(e, wait = 0) {
  if (calm || !e.textContent) return
  const big = /^H[12]$/.test(e.tagName), way = big ? draw(TITLES)() : draw(LINES), all = pieces(e, big), order = draw(['on', 'on', 'back', 'middle', 'any']), n = all.length, step = Math.min(big ? 38 : 26, 750 / n)
  all.forEach((x, i) => { const at = order === 'on' ? i : order === 'back' ? n - i : order === 'middle' ? Math.abs(i - n / 2) * 2 : Math.random() * n; x.animate([way(i), { opacity: 1, transform: 'none', filter: 'none' }], { duration: big ? 900 : 560, delay: wait + at * step, easing: big ? SPRING : 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }) })
}
const WAYS = [
  () => { const s = draw([-1, 1]); return { transform: `translateX(${s * 70}vw) rotateY(${s * -55}deg) rotate(${s * 6}deg)` } },
  () => ({ transform: `rotateX(${draw([-84, 84])}deg) translateY(${draw([-60, 60])}px) scale(.8)`, opacity: 0 }),
  () => ({ clipPath: `circle(0% at ${draw([0, 50, 100])}% ${draw([0, 100])}%)`, transform: 'scale(1.06)' }),
  () => ({ clipPath: draw(['inset(0 50% 0 50% round 36px)', 'inset(50% 0 50% 0 round 36px)', 'inset(0 100% 0 0 round 36px)', 'inset(100% 0 0 0 round 36px)']), transform: 'translateY(60px)' }),
  () => ({ transform: `translateY(75vh) rotate(${draw([-14, 14])}deg) scale(.7)` }),
  () => ({ transform: `rotateY(${draw([-180, 180])}deg) scale(.6)`, opacity: 0 })
]
let before = -1
/** A card comes in, and what is written in it after the card. */
export function enter(card, wait = 0, texts = 'h2, h3, p', rest = 'li, a') {
  card.style.visibility = ''; if (calm) return
  let n; do n = Math.floor(Math.random() * WAYS.length); while (n === before); before = n
  const from = WAYS[n](), clip = !!from.clipPath
  card.animate([from, { transform: 'none', opacity: 1, ...(clip && { clipPath: from.clipPath.startsWith('circle') ? from.clipPath.replace('0%', '150%') : 'inset(0 0 0 0 round 28px)' }) }], { duration: clip ? 950 : 1250, delay: wait, easing: clip ? 'cubic-bezier(.7,0,.15,1)' : SPRING, fill: 'backwards' })
  card.querySelectorAll(texts).forEach((e, i) => write(e, wait + 240 + i * 80))
  const small = [...card.querySelectorAll(rest)], way = draw([() => ({ opacity: 0, transform: 'scale(.2)' }), () => ({ opacity: 0, transform: `translate(${any(-90, 90)}px,${any(-60, 60)}px) rotate(${any(-50, 50)}deg)` }), () => ({ opacity: 0, transform: 'perspective(400px) rotateX(-90deg)' }), () => ({ opacity: 0, transform: 'translateY(40px)' })])
  small.forEach((e, i) => e.animate([way(), { opacity: 1, transform: 'none' }], { duration: 850, delay: wait + 380 + Math.min(i * 42, 900), easing: SPRING, fill: 'backwards' }))
}
/** Each one waits hidden, comes in when the scroll gets to it and, once it has left the screen, is ready to come again. */
export function cards(list, come = enter) {
  if (calm) return
  const inside = new WeakSet(), watch = new IntersectionObserver(all => { let i = 0; for (const { target: e, isIntersecting: on, intersectionRatio: r } of all) {
    if (!on) { inside.delete(e); e.style.visibility = 'hidden' } else if (!inside.has(e) && r * e.offsetHeight > Math.min(innerHeight * .16, e.offsetHeight * .4)) { inside.add(e); come(e, i++ * 90) }
  } }, { threshold: Array.from({ length: 41 }, (_, i) => i / 40) })
  list.forEach(e => watch.observe(e))
}
if (!calm) addEventListener('pointermove', e => { const c = e.target.closest?.('.c'); if (c && !c.up) { c.up = true; c.animate([{ transform: 'none' }, { transform: `translateY(-.22em) rotate(${any(-16, 16)}deg)`, offset: .3 }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = () => { c.up = false } } }, { passive: true })
