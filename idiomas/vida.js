// The pages of the programs: the languages of pagina.js, and the movement of /animacao.js around them. Whatever does not arrive leaves the page as it is, whole and readable.
import { page as words } from './pagina.js?v=1'
const all = s => s ? [...document.querySelectorAll(s)] : []
// a line of buttons is never cut in words: it would lose its spaces
/** title: what is written again at the opening and at each change of language; cards: blocks that come in with the scroll; leads: headings on their own; texts and items: what is written and what jumps in inside a card. */
export function page(button, texts, speak, { title = 'h1', cards = '', leads = '', texts: read = 'h2, h3, p:not(:has(a, button)), figcaption span', items = 'li, a' } = {}) {
  let move = null, said = false, begun = false
  // the titles are cut in letters: from right to left, a Latin word keeps its own order and its comma goes after it; in Japanese, the particle stays with its word
  const order = () => {
    const root = document.documentElement, cut = all('.w').filter(w => w.firstElementChild)
    if (root.dir === 'rtl') cut.filter(w => !w.dir).forEach(w => { w.dir = 'ltr'; while (w.children.length > 1 && /^\p{P}$/u.test(w.lastElementChild.textContent)) w.after(w.lastElementChild) })
    if (root.lang === 'ja') cut.forEach(w => { const last = w.previousSibling; if (last?.className !== 'w' || !last.firstElementChild) return; const lead = w.textContent.match(/^[ぁ-ん、。]+(?![ぁ-ん、。一-龠ァ-ヶ])/)?.[0].length; for (let i = 0; i < lead; i++) last.append(w.firstElementChild); if (!w.firstChild) w.remove() })
  }
  const hello = () => { if (!move || !said) return; all(title).forEach((e, i) => move.write(e, 100 + i * 220)); order(); if (!begun) { begun = true; begin() } }
  const begin = () => {
    const list = all(cards); new Set(list.map(e => e.parentElement)).forEach(p => { p.style.perspective = '1800px' })
    document.documentElement.style.overflowX = 'clip'
    move.cards(list, (e, wait) => { move.enter(e, wait, read, items); order() })
    move.cards(all(leads), e => { e.style.visibility = ''; move.write(e); order() })
  }
  import('/animacao.js?v=1').then(m => { move = m; hello() }).catch(() => {})
  return words(button, texts, (k, say) => {
    speak(k, say); all('a[href*="/apoio/"]').forEach(a => { a.href = a.href.split('?')[0] + '?lang=' + k })
    queueMicrotask(() => { said = true; hello() })
  })
}
