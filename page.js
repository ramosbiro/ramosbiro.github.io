const $$ = s => document.querySelectorAll(s), button = document.querySelector('.lang')
document.getElementById('index').append(...[...$$('.folder')].map(f => { const li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + f.id; a.textContent = f.querySelector('h2 a').textContent; a.style.cssText = f.style.cssText; li.append(a); return li }))
function speak(pt) {
  const l = pt ? 'pt' : 'en'; document.documentElement.lang = pt ? 'pt-BR' : 'en'; button.textContent = pt ? 'EN' : 'PT'; button.ariaLabel = pt ? 'English' : 'Português'
  document.title = pt ? 'Leandro Ramos, desenvolvedor full stack' : 'Leandro Ramos, full stack developer'
  $$('[data-pt]').forEach(e => { e.dataset.en ??= e.innerHTML; e.innerHTML = pt ? e.dataset.pt : e.dataset.en })
  $$('[data-img]').forEach(i => { i.src = `${i.dataset.img}-${l}.webp` }); $$('[data-site]').forEach(a => { a.href = a.href.split('?')[0] + '?lang=' + l })
  $$('[data-cv]').forEach(a => { a.href = 'https://github.com/ramosbiro/ramosbiro/raw/main/' + (pt ? 'Curriculo-Leandro-Ramos-FullStack-2026-PT-BR.pdf' : 'Resume-Leandro-Ramos-FullStack-2026-EN-US.pdf') })
}
let pt = (new URLSearchParams(location.search).get('lang') || navigator.language).startsWith('pt'); speak(pt)
button.onclick = () => { speak(pt = !pt); history.replaceState(null, '', (pt ? '?lang=pt' : '?lang=en') + location.hash) }
