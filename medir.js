// Counts the visits of these sites: no cookies, nothing kept on the device, no personal data. It tells which page was opened, from where, for how long,
// and which links were used. What is typed or done inside the demonstrations is never sent. Do Not Track and Global Privacy Control are respected.
(() => {
  const d = document, n = navigator, OFF = 'medir', here = location, q = new URLSearchParams(here.search)
  try { if (q.has(OFF)) q.get(OFF) === 'nao' ? localStorage.setItem(OFF, 'nao') : localStorage.removeItem(OFF); if (localStorage.getItem(OFF) === 'nao') return } catch {}
  const test = window.__medir; if (here.hostname !== 'ramosbiro.github.io' && !test || n.webdriver || n.globalPrivacyControl || n.doNotTrack === '1' || window.top !== window) return
  const TO = test || 'https://painel.vrumbi.com/v', wide = Math.min(screen.width, screen.height), touch = matchMedia('(pointer:coarse)').matches
  const base = { p: here.pathname, r: d.referrer, q: (q.get('de') || q.get('utm_source') || '').slice(0, 30), w: touch ? wide < 600 ? 'c' : 't' : 'd' }
  let list = [], sent = 0, timer = 0
  const flush = () => { clearTimeout(timer); timer = 0; if (!list.length) return; const body = JSON.stringify({ ...base, l: (d.documentElement.lang || n.language || '').slice(0, 2), e: list.splice(0, 25) }); if (!n.sendBeacon?.(TO, body)) fetch(TO, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {}) }
  const tell = (t, x, v) => { if (sent++ > 80) return; list.push({ t, x, n: v }); timer ||= setTimeout(flush, 1200) }
  if (base.q) { q.delete('de'); q.delete('utm_source'); const s = q.toString(); history.replaceState(history.state, '', here.pathname + (s ? '?' + s : '') + here.hash) }
  tell('visita')
  // where a link goes, in a few words
  const kind = a => {
    const u = new URL(a.href, here), h = u.hostname.replace(/^www\./, ''), file = u.pathname.split('/').pop()
    if (/\.(apk|rpm|deb|tar\.gz|tgz|zip|flatpak|appimage|zst|kwinscript)$/i.test(file) || /\/releases(\/|$)/.test(u.pathname)) return ['baixar', /\/releases\/?(latest)?$/.test(u.pathname) ? u.pathname.split('/')[2] + ': versões' : file]
    if (/\.pdf$/i.test(file)) return ['curriculo', file]
    if (h === 'github.com') return ['github', u.pathname.split('/').slice(2, 3)[0] || 'perfil']
    if (/linkedin|instagram|wa\.me|whatsapp|youtube|t\.me/.test(h)) return ['rede', h.split('.')[0]]
    if (u.protocol === 'mailto:') return ['rede', 'e-mail']
    if (h !== here.hostname) return ['clique', h]
    if (/^\/apoio/.test(u.pathname)) return u.pathname === here.pathname ? null : ['apoio', 'abrir a página']
    if (u.pathname === here.pathname) return u.hash ? ['clique', u.hash] : null
    return ['app', u.pathname.replace(/\//g, ' ').trim() || 'portfólio']
  }
  const amount = () => { const v = d.querySelector('#sums input:checked'); return v ? v.value ? 'R$ ' + v.value : 'outro valor' : 'sem valor' }
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href],button[id]'); if (!a || !e.isTrusted && !test) return
    if (a.tagName === 'A') { const k = kind(a); if (k) { tell(...k); flush() } return }
    if (a.id === 'copy' && /^\/apoio/.test(here.pathname)) return tell('pix', amount())
    if (!/\/app\//.test(here.pathname)) tell('clique', 'botão ' + a.id)
  }, { capture: true, passive: true })
  if (/^\/apoio/.test(here.pathname)) d.addEventListener('change', e => { if (e.target.closest?.('#sums')) tell('valor', amount()) })
  // the cards of the portfolio that were really seen: half a second with the middle of the screen over them
  const cards = [...d.querySelectorAll('article.card[id]')]; if (cards.length && window.IntersectionObserver) { const w = new IntersectionObserver(l => l.forEach(x => { clearTimeout(x.target.seen_); if (x.isIntersecting) x.target.seen_ = setTimeout(() => { w.unobserve(x.target); tell('viu', x.target.id) }, 500) }), { rootMargin: '-45% 0px' }); cards.forEach(c => w.observe(c)) }
  // time with the page really in sight
  let from = d.hidden ? 0 : performance.now(), total = 0, told = 0
  const leave = () => { if (from) total += performance.now() - from; from = 0; const s = Math.round(total / 1000); if (s - told > 1) { list.push({ t: 'saida', n: s - told }); told = s } flush() }
  d.addEventListener('visibilitychange', () => { d.hidden ? leave() : from = performance.now() }); addEventListener('pagehide', leave)
})()
