// Counts the visits of these sites: no cookies and no personal data. It tells which page was opened, from where, for how long,
// and which links were used. What is typed or done inside the demonstrations is never sent. Do Not Track and Global Privacy Control are respected.
(() => {
  const d = document, n = navigator, OFF = 'medir', here = location, q = new URLSearchParams(here.search), test = window.__medir
  if (here.hostname !== 'ramosbiro.github.io' && !test || n.webdriver || n.globalPrivacyControl || n.doNotTrack === '1' || window.top !== window) return
  const kept = () => { try { return localStorage.getItem(OFF) === 'nao' } catch { return false } }, keep = no => { try { no ? localStorage.setItem(OFF, 'nao') : localStorage.removeItem(OFF) } catch {} }
  if (q.has(OFF)) keep(q.get(OFF) === 'nao')
  // the notice at the end of every page, in its language, with the way out: [counted, leave me out, left out, count again]
  const SAY = {
    en: ['Visits are counted without cookies and without identifying anyone.', 'Don’t count this device', 'This device is not counted.', 'Count again'],
    pt: ['As visitas são contadas sem cookies e sem identificar ninguém.', 'Não contar este aparelho', 'Este aparelho não é contado.', 'Voltar a contar'],
    es: ['Las visitas se cuentan sin cookies y sin identificar a nadie.', 'No contar este dispositivo', 'Este dispositivo no se cuenta.', 'Volver a contar'],
    fr: ['Les visites sont comptées sans cookies et sans identifier personne.', 'Ne pas compter cet appareil', 'Cet appareil n’est pas compté.', 'Compter à nouveau'],
    de: ['Besuche werden ohne Cookies und ohne Identifizierung gezählt.', 'Dieses Gerät nicht zählen', 'Dieses Gerät wird nicht gezählt.', 'Wieder zählen'],
    it: ['Le visite sono contate senza cookie e senza identificare nessuno.', 'Non contare questo dispositivo', 'Questo dispositivo non viene contato.', 'Conta di nuovo'],
    nl: ['Bezoeken worden geteld zonder cookies en zonder iemand te identificeren.', 'Dit apparaat niet tellen', 'Dit apparaat wordt niet geteld.', 'Weer tellen'],
    pl: ['Wizyty są liczone bez plików cookie i bez identyfikowania kogokolwiek.', 'Nie licz tego urządzenia', 'To urządzenie nie jest liczone.', 'Licz ponownie'],
    tr: ['Ziyaretler çerez kullanılmadan ve kimse tanımlanmadan sayılır.', 'Bu cihazı sayma', 'Bu cihaz sayılmıyor.', 'Yeniden say'],
    id: ['Kunjungan dihitung tanpa cookie dan tanpa mengidentifikasi siapa pun.', 'Jangan hitung perangkat ini', 'Perangkat ini tidak dihitung.', 'Hitung lagi'],
    vi: ['Lượt truy cập được đếm không dùng cookie và không nhận dạng ai.', 'Không đếm thiết bị này', 'Thiết bị này không được đếm.', 'Đếm lại'],
    ru: ['Посещения считаются без cookie и без идентификации людей.', 'Не считать это устройство', 'Это устройство не учитывается.', 'Снова учитывать'],
    uk: ['Відвідування рахуються без cookie та без ідентифікації людей.', 'Не рахувати цей пристрій', 'Цей пристрій не враховується.', 'Знову враховувати'],
    ar: ['تُحتسب الزيارات دون ملفات تعريف الارتباط ودون تحديد هوية أحد.', 'عدم احتساب هذا الجهاز', 'هذا الجهاز غير محتسب.', 'احتسابه مجددًا'],
    hi: ['विज़िट बिना कुकी और बिना किसी की पहचान किए गिनी जाती हैं।', 'इस डिवाइस को न गिनें', 'यह डिवाइस नहीं गिना जाता।', 'फिर से गिनें'],
    zh: ['访问统计不使用 Cookie，也不识别任何人。', '不统计此设备', '此设备未被统计。', '重新统计'],
    ja: ['訪問数は Cookie を使わず、個人を特定せずに集計しています。', 'この端末を集計しない', 'この端末は集計されていません。', '再び集計する'],
    ko: ['방문 수는 쿠키 없이, 누구도 식별하지 않고 집계합니다.', '이 기기 집계하지 않기', '이 기기는 집계되지 않습니다.', '다시 집계']
  }
  const note = d.createElement('p'), link = d.createElement('button'), text = d.createElement('span')
  const write = () => { const w = SAY[(d.documentElement.lang || 'en').slice(0, 2)] || SAY.en, no = kept() ? 2 : 0; text.textContent = w[no] + ' '; link.textContent = w[no + 1] }
  link.type = 'button'; link.onclick = () => { keep(!kept()); write() }; note.append(text, link); write(); new MutationObserver(write).observe(d.documentElement, { attributeFilter: ['lang'] })
  note.style.cssText = 'flex:1 0 100%;grid-column:1/-1;width:100%;margin:1rem 0 0;padding:0;font-size:.8rem;line-height:1.5;font-weight:400;opacity:.72;text-align:inherit'; link.style.cssText = 'all:unset;cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:.5rem 0'
  const foot = [...d.querySelectorAll('footer')].pop(); if (foot) (foot.querySelector(':scope>.wrap:only-child') || foot).append(note); else { note.style.textAlign = 'center'; note.style.padding = '0 1rem 1.2rem'; (d.querySelector('main') || d.body).append(note) }
  const wide = Math.min(screen.width, screen.height), touch = matchMedia('(pointer:coarse)').matches
  if (kept()) return
  const TO = test || 'https://painel.vrumbi.com/v'
  const base = { p: here.pathname, r: d.referrer, q: (q.get('de') || q.get('utm_source') || '').slice(0, 30), w: touch ? wide < 600 ? 'c' : 't' : 'd' }
  let list = [], sent = 0, timer = 0
  const flush = () => { clearTimeout(timer); timer = 0; if (!list.length) return; const body = JSON.stringify({ ...base, l: (d.documentElement.lang || n.language || '').slice(0, 2), e: list.splice(0, 25) }); if (!n.sendBeacon?.(TO, body)) fetch(TO, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {}) }
  const tell = (t, x, v) => { if (sent++ > 80 || kept()) return; list.push({ t, x, n: v }); timer ||= setTimeout(flush, 1200) }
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
    const a = e.target.closest?.('a[href],button'); if (!a || a === link || !e.isTrusted && !test) return
    if (a.tagName === 'A') { const k = kind(a); if (k) { tell(...k); flush() } return }
    if (a.id === 'copy' && /^\/apoio/.test(here.pathname)) return tell('pix', amount())
    if (a.id && !/\/app\//.test(here.pathname)) tell('clique', 'botão ' + a.id)
  }, { capture: true, passive: true })
  if (/^\/apoio/.test(here.pathname)) d.addEventListener('change', e => { if (e.target.closest?.('#sums')) tell('valor', amount()) })
  // the cards of the portfolio that were really seen: half a second with the middle of the screen over them
  const cards = [...d.querySelectorAll('article.card[id]')]; if (cards.length && window.IntersectionObserver) { const w = new IntersectionObserver(l => l.forEach(x => { clearTimeout(x.target.seen_); if (x.isIntersecting) x.target.seen_ = setTimeout(() => { w.unobserve(x.target); tell('viu', x.target.id) }, 500) }), { rootMargin: '-45% 0px' }); cards.forEach(c => w.observe(c)) }
  // time with the page really in sight
  let from = d.hidden ? 0 : performance.now(), total = 0, told = 0
  const leave = () => { if (kept()) return; if (from) total += performance.now() - from; from = 0; const s = Math.round(total / 1000); if (s - told > 1) { list.push({ t: 'saida', n: s - told }); told = s } flush() }
  d.addEventListener('visibilitychange', () => { d.hidden ? leave() : from = performance.now() }); addEventListener('pagehide', leave)
})()
