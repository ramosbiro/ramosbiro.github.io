// TuxStyle in its card: the desktop, the looks and the effects of the windows are the ones of the program, brought from its own page.
const from = '/tuxstyle/', files = ['app/demo.js', 'app/dress.js', 'app/motion.js', 'reel.js']
const bring = name => new Promise((done, fail) => { document.head.append(Object.assign(document.createElement('script'), { src: from + name + '?v=2', onload: done, onerror: fail, async: false })) })
const NAMES = { grow: ['Grow', 'Ampliar'], fire: ['Fire', 'Fogo'], portal: ['Portal', 'Portal'], shatter: ['Shatter', 'Estilhaçar'], hexagons: ['Hexagons', 'Hexágonos'], burn: ['Burn', 'Incinerar'], hologram: ['Hologram', 'Holograma'], glitch: ['Glitch', 'Falha digital'], rain: ['Code rain', 'Chuva de códigos'], pixels: ['Pixels', 'Pixels'], dust: ['Dust', 'Poeira'], melt: ['Melt', 'Derreter'], tv: ['Old TV', 'TV antiga'], wave: ['Wave', 'Onda'] }
const W = 930, H = 640, clamp = v => Math.min(1, Math.max(0, v)), out = k => 1 - (1 - clamp(k)) ** 3
export async function tuxstyle() {
  for (const f of files) await bring(f)
  const Reel = (0, eval)('Reel'), canvas = Object.assign(document.createElement('canvas'), { className: 'scene-art desk', width: W, height: H })
  const show = Reel.show(canvas, { words: document.documentElement.lang.startsWith('pt') }), sheet = document.createElement('canvas'), icons = Reel.icons(sheet), x = canvas.getContext('2d')
  await Promise.all([show.ready(), icons.ready(), document.fonts?.load('800 40px Hanken')]); let k = 0
  function fit() { const n = Math.min(1.6, Math.max(.6, (canvas.clientWidth || W) * Math.min(2, devicePixelRatio || 1) / W)); if (Math.abs(n - k) > .04) { k = n; show.size(W, H, k); icons.size(W, H, k, 116) } }
  const wide = 3 * Reel.EACH, SHOW = 5.2, LAP = 3 * (wide + SHOW)
  function draw(t, _p, lang, still) {
    fit(); const pt = lang === 'pt' ? 1 : 0, s = still ? 1.6 : t % LAP, act = Math.floor(s / (wide + SHOW)), q = s - act * (wide + SHOW)
    const at = act * wide + Math.min(q, wide - .001), n = show.frame(at), l = Reel.LOOKS[n], r = at % Reel.EACH
    // the name of the look and what is happening to the window, each line in its time
    x.setTransform(k, 0, 0, k, 0, 0); x.textBaseline = 'alphabetic'; x.fillStyle = l.ink
    const left = l.bar === 'left' ? 106 : 48, name = l.name[pt], come = out((r - .1) / .55), go = clamp((r - 3.25) / .3); x.globalAlpha = come * (1 - go)
    x.font = `800 ${name.length > 8 ? 74 : 88}px Hanken, sans-serif`; [...name].reduce((px, c, i) => { const e = out((r - .1 - i * .035) / .5); x.fillText(c, px, 208 + (1 - e) * 90 - go * 40); return px + x.measureText(c).width - 2 }, left)
    const now = r < 1.3 ? 0 : r < 2.6 ? 1 : 2, m = l.mode, lines = [[pt ? 'Abrir' : 'Open', NAMES[l.into][pt]], [pt ? 'Mover' : 'Move', pt ? 'Gelatina' : 'Jelly'], [pt ? 'Fechar' : 'Close', NAMES[l.away][pt]], [pt ? 'Borda' : 'Border', `${m.rim || 1} px, ${pt ? 'curva' : 'curve'} ${m.curve}`]]
    lines.forEach(([a, b], i) => {
      const e = out((r - .3 - i * .1) / .5), on = i === now, y = 288 + i * 58, dx = (1 - e) * -140
      x.globalAlpha = e * (1 - go) * (on || still ? 1 : .62); x.font = `${on ? 800 : 600} 33px Hanken, sans-serif`
      if (on && !still) { x.fillRect(left + dx, y + 11, 330 * clamp(i ? (r - (i === 1 ? 1.3 : 2.6)) / (i === 1 ? 1.3 : .95) : r / 1.3), 5) }
      x.fillText(a, left + dx, y); x.fillText(b, left + dx + 118, y)
    })
    x.globalAlpha = 1
    // between them, the icons: a wave of color goes over them all
    if (q > wide - .7 && !still) {
      const z = q - wide + .7, open = z < .7 ? out(z / .7) : z > SHOW + .05 ? 1 - out((z - SHOW - .05) / .65) : 1; icons.frame(act * 7.8 + z)
      x.setTransform(1, 0, 0, 1, 0, 0); x.save(); x.beginPath(); const X = canvas.width, Y = canvas.height
      if (act === 0) x.arc(X * .7, Y / 2, Math.hypot(X, Y) * open, 0, 7); else if (act === 1) for (let i = 0; i < 8; i++) x.rect(X * i / 8, i % 2 ? Y * (1 - open) : 0, X / 8 + 1, Y * open); else { x.moveTo(0, 0); x.lineTo(X * 1.4 * open, 0); x.lineTo(X * 1.4 * open - X * .4, Y); x.lineTo(0, Y) }
      x.clip(); x.drawImage(sheet, 0, 0); x.restore()
    }
  }
  return { canvas, draw }
}
