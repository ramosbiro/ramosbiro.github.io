// For a page written in English with data-pt beside each text: the menu with the flags in the place of its button, and the other languages from the textos.js of the page.
// If this file does not arrive, the page goes on with its own button, in English and Portuguese.
import { first, dress, menu } from './idiomas.js?v=8da3d4f2'
const KINDS = [['pt', 'en', e => e.innerHTML, (e, t) => { e.innerHTML = t }], ['ptTitle', 'enTitle', e => e.title, (e, t) => { e.title = t }], ...['Label', 'Alt'].map(n => { const a = n === 'Alt' ? 'alt' : 'aria-label'; return ['pt' + n, 'en' + n, e => e.getAttribute(a), (e, t) => e.setAttribute(a, t)] })]
const CSS = `:lang(ar){letter-spacing:0!important}[dir=rtl] :is(pre,code,.cmd){direction:ltr;text-align:left}[dir=rtl] svg{direction:ltr}:is(h1,h2,h3):is(:lang(hi),:lang(ar),:lang(vi)){line-height:1.25!important}:is(h1,h2,h3):is(:lang(de),:lang(nl),:lang(ru),:lang(uk),:lang(pl),:lang(tr),:lang(id)){overflow-wrap:break-word;hyphens:auto}:is(h1,h2,h3):is(:lang(ja),:lang(zh),:lang(ko)){letter-spacing:0!important;line-height:1.2!important}:lang(ko){word-break:keep-all}:is(h1,h2,h3):lang(ja){word-break:auto-phrase}`
/** button: the one of two languages; texts: address of textos.js; speak(k, say): the page in the language k, say(english) for what it writes by itself. */
export function page(button, texts, speak) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
  const all = KINDS.flatMap(([pt, en, get, put]) => [...document.querySelectorAll(`[data-${pt.replace(/[A-Z]/, c => '-' + c.toLowerCase())}]`)].map(e => [e, e.dataset[en] ??= get(e), put, pt]))
  let words = null, asked = 0
  const go = async k => {
    const mine = ++asked
    if (k !== 'en' && k !== 'pt' && !words) try { words = (await import(texts)).default } catch { }
    if (mine !== asked) return
    if (k !== 'en' && k !== 'pt' && !words?.[k]) k = 'en'
    const own = words?.[k], say = t => own?.[t] ?? t
    speak(k, say); dress(k)
    if (own) for (const [e, en, put] of all) put(e, say(en))
  }
  const box = document.createElement('div'), now = first()
  button.replaceWith(box)
  menu(box, now, k => { const u = new URL(location.href); u.searchParams.set('lang', k); history.replaceState(null, '', u); go(k) })
  return go(now)
}
