// The language of every page of ramosbiro.github.io: which one to open in, and the menu with the flags. Flags: flag-icons (MIT).
export const LANGS = { en: ['English', 'us'], pt: ['Português', 'br'], es: ['Español', 'es'], fr: ['Français', 'fr'], de: ['Deutsch', 'de'], it: ['Italiano', 'it'], nl: ['Nederlands', 'nl'], pl: ['Polski', 'pl'], tr: ['Türkçe', 'tr'], id: ['Bahasa Indonesia', 'id'], vi: ['Tiếng Việt', 'vn'], ru: ['Русский', 'ru'], uk: ['Українська', 'ua'], ar: ['العربية', 'sa'], hi: ['हिन्दी', 'in'], zh: ['简体中文', 'cn'], ja: ['日本語', 'jp'], ko: ['한국어', 'kr'] }
const TAG = { pt: 'pt-BR', zh: 'zh-CN' }, here = new URL('.', import.meta.url).href, flag = k => `<img src="${here}${LANGS[k][1]}.svg" alt="" width="28" height="21">`
/** The address first, then what was chosen before on any of the pages, then the device. */
export function first(has = Object.keys(LANGS)) {
  let kept = ''; try { kept = localStorage.lang || '' } catch { }
  for (const l of [new URLSearchParams(location.search).get('lang'), kept, ...navigator.languages]) { const k = (l || '').toLowerCase().split(/[-_]/)[0]; if (has.includes(k)) return k }
  return 'en'
}
export function dress(k) { document.documentElement.lang = TAG[k] || k; document.documentElement.dir = k === 'ar' ? 'rtl' : 'ltr' }
const CSS = `.lg{position:relative;display:inline-flex}.lg>button{display:inline-flex;align-items:center;gap:.6rem;min-height:48px;padding:0 .2rem;border:0;background:none;color:inherit;font:inherit;font-weight:700;cursor:pointer}.lg img{display:block;width:28px;height:21px;border-radius:5px;box-shadow:0 0 0 1px #0003;flex:none}
.lg [popover]{position:fixed;inset:auto;margin:0;border:0;padding:.6rem;border-radius:22px;width:min(25rem,100vw - 1.6rem);max-height:min(34rem,100vh - 6rem);overflow:auto;overscroll-behavior:contain;background:var(--lg-bg,light-dark(#fff,#132a35));color:var(--lg-ink,light-dark(#0b2a35,#eef6f8));box-shadow:0 24px 70px #0006}.lg [popover]:popover-open{display:grid;grid-template-columns:1fr 1fr;gap:.2rem}
.lg [popover] button{display:flex;align-items:center;gap:.75rem;min-height:48px;padding:.4rem .7rem;border:0;border-radius:14px;background:none;color:inherit;font:600 1rem/1.2 inherit;font-family:inherit;text-align:start;cursor:pointer}.lg [popover] button:hover{background:color-mix(in srgb,currentColor 10%,transparent)}.lg [popover] [aria-current]{background:color-mix(in srgb,currentColor 16%,transparent)}
@media(prefers-reduced-motion:no-preference){.lg [popover]:popover-open{animation:lg .35s cubic-bezier(.2,.9,.2,1)}@keyframes lg{from{opacity:0;transform:translateY(-14px) scale(.95)}}.lg [popover]:popover-open button{animation:lgi .4s cubic-bezier(.2,.9,.2,1) backwards;animation-delay:calc(var(--i)*14ms)}@keyframes lgi{from{opacity:0;transform:translateY(12px)}}}`
/** Puts the menu in the element; pick(k) runs when another language is chosen. */
export function menu(box, now, pick, has = Object.keys(LANGS)) {
  if (!document.getElementById('lg-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'lg-css', textContent: CSS }))
  box.classList.add('lg'); box.innerHTML = '<button type="button" aria-haspopup="true"></button><div popover></div>'
  const [button, list] = box.children, show = () => { button.innerHTML = flag(now) + `<span>${LANGS[now][0]}</span>`; button.ariaLabel = 'Language: ' + LANGS[now][0]; for (const b of list.children) b.dataset.k === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current') }
  list.innerHTML = has.map((k, i) => `<button type="button" lang="${k}" data-k="${k}" style="--i:${i}">${flag(k)}${LANGS[k][0]}</button>`).join('')
  button.onclick = () => { if (list.matches(':popover-open')) return list.hidePopover(); list.showPopover(); const r = button.getBoundingClientRect(), w = list.offsetWidth; const h = list.offsetHeight; list.style.top = (r.bottom + 6 + h > innerHeight && r.top > innerHeight - r.bottom ? Math.max(12, r.top - 6 - h) : r.bottom + 6) + 'px'; list.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px' }
  list.onclick = e => { const b = e.target.closest('button'); if (!b) return; now = b.dataset.k; try { localStorage.lang = now } catch { } list.hidePopover(); show(); pick(now) }
  addEventListener('scroll', () => list.matches(':popover-open') && list.hidePopover(), { passive: true }); show()
}
