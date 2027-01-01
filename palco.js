// The stage: one 3D world over the page. In each card a device stands in the place kept for it, shows the real screens of the
// program, opens in layers, and leaves as the points of its own picture, that gather again as the next one.
import * as T from './vendor/three.module.min.js'
const { sin, cos, PI, min, max, abs, floor, hypot, exp } = Math, TAU = PI * 2
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, k) => a + (b - a) * k, soft = k => { k = clamp(k); return k * k * (3 - 2 * k) }, out = k => 1 - (1 - clamp(k)) ** 4, range = n => [...Array(n).keys()]
const back = k => { k = clamp(k) - 1; return 1 + 2.2 * k ** 3 + 1.2 * k ** 2 }
const HASH = 'float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}'

export async function palco(items, options = {}) {
  const small = innerWidth < 760, canvas = document.createElement('canvas'); canvas.id = options.id || 'palco'
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; gl.setClearColor(0, 0)
  const camera = new T.PerspectiveCamera(30, 1, 10, 8000), world = new T.Scene()
  // the light of a studio: three long lamps that slide over the metal
  { const room = new T.Scene(); room.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x15181f, side: T.BackSide }))); for (const [x, y, z, w, h, c] of [[0, 9.5, 0, 9, 5, 9], [-9.5, 2, 3, 2, 12, 5], [9.5, 0, 4, 1.5, 14, 7], [0, 1, 9.8, 12, 1.2, 3]]) { const lamp = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c, c, c), side: T.DoubleSide })); lamp.position.set(x, y, z); lamp.lookAt(0, 0, 0); room.add(lamp) } const p = new T.PMREMGenerator(gl); world.environment = p.fromScene(room, .03).texture; p.dispose() }
  const key = new T.DirectionalLight(0xffffff, 1.6), rim = new T.DirectionalLight(0xffffff, 2.6); key.position.set(-400, 700, 900); rim.position.set(600, 200, -500); world.add(key, rim)

  // ---- materials: all of them come out of the noise and go back to it, with a line of light on the edge
  function metal(own, color, more = {}) {
    const m = new T.MeshStandardMaterial({ color, metalness: .75, roughness: .38, ...more })
    m.onBeforeCompile = s => {
      s.uniforms.uK = own.K; s.uniforms.uEdge = own.edge
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt;uniform float uK;uniform vec3 uEdge;${HASH}`).replace('void main() {', 'void main() {\nfloat cut=n3(vAt*17.)*.6+n3(vAt*47.)*.4;if(cut>uK*1.02)discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat e_=smoothstep(.09,.0,uK-cut)*step(uK,.985);gl_FragColor.rgb=mix(gl_FragColor.rgb,uEdge*2.2,e_);')
    }
    return m
  }
  /** What the program shows: two pictures and the way from one to the other. rect: the part of the picture this piece has. */
  function screen(own, w, h, r = .02, rect = [0, 0, 1, 1]) {
    const m = new T.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { a: own.A, b: own.B, m: own.M, way: own.way, uK: own.K, uEdge: own.edge, rect: { value: new T.Vector4(...rect) }, size: { value: new T.Vector3(w, h, r) }, lift: { value: 0 }, alpha: { value: 1 }, shine: own.shine },
      vertexShader: 'varying vec2 v;varying vec3 vAt;void main(){v=uv;vAt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec2 v;varying vec3 vAt;uniform sampler2D a,b;uniform float m,way,uK,lift,alpha,shine;uniform vec3 uEdge,size;uniform vec4 rect;${HASH}
        vec3 pic(sampler2D t,vec2 p){return texture2D(t,clamp(p,.001,.999)).rgb;}
        void main(){
          vec2 q=(v-.5)*size.xy,c=abs(q)-size.xy*.5+size.z;float edge=length(max(c,0.))+min(max(c.x,c.y),0.)-size.z,aa=fwidth(edge);if(edge>aa)discard;
          float cut=n3(vAt*23.)*.7+n3(vAt*61.)*.3;if(cut>uK*1.02)discard;
          vec2 p=rect.xy+v*rect.zw;float k=m*m*(3.-2.*m),air=sin(k*3.14159);vec3 col;
          if(m<=0.)col=pic(a,p);
          else if(way<.5){float x=p.x+k;col=x<1.?pic(a,vec2(x,p.y))*(1.-.45*k):pic(b,vec2(x-1.,p.y));col+=uEdge*air*exp(-abs(x-1.)*90.);}
          else if(way<1.5){float y=1.-p.y-k*1.04+.02;col=y<0.?pic(b,p):pic(a,p);col+=uEdge*air*(exp(-abs(y)*160.)+.28*exp(-max(-y,0.)*14.)*step(y,0.));}
          else{float y=(p.x*.5+1.-p.y)/1.5,d=floor(y*9.)/9.,t=clamp((k-d*.6)/.4,0.,1.);col=mix(pic(a,p),pic(b,p),t*t*(3.-2.*t));}
          float sweep=dot(v,vec2(.8,.6))-shine;col+=vec3(.16)*exp(-sweep*sweep*60.)*(1.-smoothstep(.1,.6,dot(col,vec3(.3,.6,.1))));
          col=mix(col,uEdge*1.6,smoothstep(.09,0.,uK-cut)*step(uK,.985));
          col=mix(col,uEdge,lift*smoothstep(-.006,-.001,edge));
          gl_FragColor=vec4(col,alpha*(1.-smoothstep(-aa,aa,edge)));}` })
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), m); mesh.renderOrder = 2; return mesh
  }
  /** The picture on the screen, in points that fly. */
  function dust(own, w, h) {
    const C = w > h ? (small ? 100 : 150) : (small ? 56 : 80), R = floor(C * h / w), n = C * R, at = new Float32Array(n * 3), rnd = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { at.set([((i % C + .5) / C - .5) * w, ((floor(i / C) + .5) / R - .5) * h, 0], i * 3); rnd.set([Math.random(), Math.random(), Math.random()], i * 3) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setAttribute('rnd', new T.BufferAttribute(rnd, 3))
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { a: own.A, uK: own.K, fly: { value: new T.Vector3() }, size: { value: new T.Vector2(w, h) }, dot: { value: 4 }, time: own.time, uEdge: own.edge },
      vertexShader: `attribute vec3 rnd;uniform sampler2D a;uniform float uK,dot,time;uniform vec2 size;uniform vec3 fly,uEdge;varying vec4 col;
        void main(){float late=rnd.x*.55,k=clamp(((1.-uK)-late*.6)/(1.-late*.6),0.,1.),e=k*k*(3.-2.*k);vec3 p=position,q=p*3.+rnd*2.;
          vec3 f=vec3(sin(q.y*2.1+time)+cos(q.z*1.7),sin(q.z*2.3)+cos(q.x*1.9+time),sin(q.x*2.)+cos(q.y*2.2+time));
          p+=fly*e*(.6+rnd.y*.8)+f*.13*sin(e*3.14159)+(rnd-.5)*vec3(.9,.7,.8)*e;
          vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=dot*(.6+rnd.z*.9)*(1.-.4*e);
          vec3 c=texture2D(a,position.xy/size+.5).rgb;col=vec4(mix(c,uEdge,.28+.3*rnd.y),smoothstep(0.,.06,1.-uK)*(1.-smoothstep(.72,1.,e)));}`,
      fragmentShader: 'precision mediump float;varying vec4 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col.rgb,col.a*smoothstep(.5,.3,d));}' })
    const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; return p
  }

  // ---- shapes
  const rr = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s }
  const slab = (shape, d, m, bevel = min(d * .3, .008)) => { const g = new T.ExtrudeGeometry(shape, { depth: d - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -d / 2 + bevel); return new T.Mesh(g, m) }
  const put = (o, x, y, z = 0) => { o.position.set(x, y, z); return o }, add = (g, ...o) => { g.add(...o); return g }
  const O = new T.Object3D(), many = (geometry, material, n) => { const m = new T.InstancedMesh(geometry, material, n); m.frustumCulled = false; return m }, place = (mesh, i, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(max(sx, 1e-4), max(sy, 1e-4), max(sz, 1e-4)); O.updateMatrix(); mesh.setMatrixAt(i, O.matrix); mesh.instanceMatrix.needsUpdate = true }
  const glow = (own, more = {}) => { const m = new T.MeshBasicMaterial({ toneMapped: false, transparent: true, ...more }); m.color = own.edge.value; return m }
  /** Pieces of the screen that come forward. Each one: how far it comes and its place in each picture, in pixels of a phone of 432 x 916, or nothing where that picture has none. Or one place for all of them: x, y, width, height (0 to 1) and how far. */
  const lifts = (own, face, w, h, list) => list.map((one, i) => {
    const fixed = typeof one[1] === 'number', s = screen(own, 1, 1, .012), hole = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x05060a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); s.material.uniforms.lift.value = 1; s.renderOrder = 3 + i; hole.renderOrder = 2.5; s.home = fixed ? one[4] : one[0]; s.hole = hole; s.visible = hole.visible = false; face.add(s, hole)
    s.fit = n => { const p = fixed ? one : one[n + 1]; s.none = !p; if (!p) return; const [x, y, cw, ch] = fixed ? p : [p[0] / 432, p[1] / 916, p[2] / 432, p[3] / 916], u = s.material.uniforms; u.rect.value.set(x, 1 - y - ch, cw, ch); u.size.value.set(cw * w, ch * h, .012); for (const m of [s, hole]) { m.scale.set(cw * w, ch * h, 1); put(m, (x + cw / 2 - .5) * w, (.5 - y - ch / 2) * h, .0015) } }
    s.fit(0); return s
  })
  const raise = (own, list, k) => {
    if (own.M.value > 0) k = 0; k = own.up = mix(own.up || 0, k, .07); own.hold = k > .06; own.stay = true
    if (own.fits !== own.now && k < .06) { own.fits = own.now; list.forEach(s => s.fit(own.now)) }
    list.forEach((s, i) => { const e = back(k * 1.35 - i * .12); s.visible = s.hole.visible = !s.none && own.M.value === 0 && e > .01 && own.K.value > .97; s.position.z = .002 + s.home * e; s.hole.material.opacity = .34 * clamp(e) })
  }

  // ---- devices
  function laptop(own) {
    const g = new T.Group(), dark = metal(own, 0x3b404c), keys = metal(own, 0x11131a, { metalness: .2, roughness: .7 }), base = new T.Group(), lid = new T.Group()
    base.add(slab(rr(1, .66, .035), .03, dark)); const k = many(new T.BoxGeometry(.054, .046, .008), keys, 75); range(75).forEach(i => place(k, i, (i % 15 - 7) * .0615, .2 - floor(i / 15) * .058, .018)); base.add(k, put(slab(rr(.3, .17, .015), .004, metal(own, 0x2c303a)), 0, -.2, .016)); base.rotation.x = -PI / 2; base.position.set(0, 0, .33)
    lid.add(put(slab(rr(1, .65, .035), .018, dark), 0, .325, 0)); lid.add(put(slab(rr(.985, .635, .03), .003, metal(own, 0x05060a, { metalness: .3, roughness: .2 })), 0, .325, .0095))
    const face = put(new T.Group(), 0, .328, .0125), W = .955, H = .597; face.add(screen(own, W, H, .012)); lid.add(face)
    g.add(base, lid); g.position.set(0, -.22, -.1)
    return { body: add(new T.Group(), g), face, W, H, wide: 1.3, high: .86, lid, open(k) { lid.rotation.x = mix(PI / 2, -.24, k) }, base }
  }
  function tablet(own) {
    const g = new T.Group(), W = 1, H = .625; g.add(slab(rr(1.06, .69, .045), .03, metal(own, 0x3b404c)), put(slab(rr(1.045, .675, .04), .003, metal(own, 0x05060a, { roughness: .2 })), 0, 0, .0155)); const face = put(new T.Group(), 0, 0, .0185); face.add(screen(own, W, H, .012)); g.add(face); return { body: g, face, W, H, wide: 1.12, high: .8 }
  }
  function phone(own) {
    const g = new T.Group(), H = 1, W = H * .4716; g.add(slab(rr(W + .035, H + .035, .07), .045, metal(own, 0x4a4f5c)), put(slab(rr(W + .022, H + .022, .064), .003, metal(own, 0x05060a, { roughness: .15 })), 0, 0, .0225)); const face = put(new T.Group(), 0, 0, .0255); face.add(screen(own, W, H, .055)); g.add(face)
    const lens = put(slab(rr(.15, .15, .04), .018, metal(own, 0x353944)), -.13, .38, -.028); g.add(lens); for (const [x, y] of [[-.165, .415], [-.095, .345]]) { const c = new T.Mesh(new T.CylinderGeometry(.027, .027, .014, 28), metal(own, 0x090a0e, { roughness: .08 })); c.rotation.x = PI / 2; g.add(put(c, x, y, -.04)) }
    g.add(put(slab(rr(.012, .1, .004), .012, metal(own, 0x6a7080)), W / 2 + .02, .14, 0)); return { body: g, face, W, H, wide: .95, high: 1.12 }
  }
  function console_(own, inside) {
    const g = new T.Group(), dark = metal(own, 0x23262f, { roughness: .5 }), mid = new T.Group(), W = .6, H = .375, front = new T.Group()
    front.add(slab(rr(.655, .43, .02), .016, dark), put(slab(rr(.64, .415, .016), .003, metal(own, 0x05060a, { roughness: .15 })), 0, 0, .0085)); const face = put(new T.Group(), 0, 0, .0115); face.add(screen(own, W, H, .01)); front.add(face); const rear = slab(rr(.655, .43, .02), .02, dark); rear.position.z = -.028; mid.add(front, rear); g.add(mid)
    const parts = []
    if (inside) {
      const board = new T.Group(); board.add(slab(rr(.58, .36, .015), .006, metal(own, 0x0c4a3d, { metalness: .35, roughness: .55 }))); const chips = many(new T.BoxGeometry(1, 1, 1), metal(own, 0x14161c, { metalness: .4 }), 26); range(26).forEach(i => place(chips, i, ((i * 37) % 53 / 53 - .5) * .52, ((i * 23) % 29 / 29 - .5) * .3, .008, .018 + (i % 4) * .008, .014 + (i % 3) * .009, .01)); const cpu = put(slab(rr(.1, .1, .006), .014, glow(own)), .02, .02, .012); board.add(chips, cpu)
      const lines = many(new T.BoxGeometry(1, 1, 1), glow(own), 22); range(22).forEach(i => { const up = i % 2, a = (i / 22 - .5); place(lines, i, up ? a * .5 : (i % 4 ? .17 : -.15), up ? (i % 4 ? .1 : -.09) : a * .3, .005, up ? .002 : .17, up ? .12 : .002, .002) }); board.add(lines)
      const battery = new T.Group(); for (const x of [-.14, .14]) battery.add(put(slab(rr(.24, .2, .01), .02, metal(own, 0x2a2d35, { metalness: .3 })), x, -.05, 0)); const fan = new T.Group(), ring = new T.Mesh(new T.TorusGeometry(.068, .008, 10, 40), metal(own, 0x737a8a)), blades = many(new T.BoxGeometry(.052, .012, .003), metal(own, 0xaab1c0), 11); range(11).forEach(i => { const a = i / 11 * TAU; place(blades, i, cos(a) * .036, sin(a) * .036, 0, 1, 1, 1, .7, 0, a) }); fan.add(ring, blades); put(fan, .19, .1, .004); board.add(fan)
      parts.push(front, board, battery, rear); mid.add(board, battery); parts.fan = blades; parts.cpu = cpu
    }
    const hand = s => {
      const c = new T.Group(), shape = new T.Shape(), q = v => v * s; shape.moveTo(q(0), -.215); shape.lineTo(q(.07), -.215); shape.bezierCurveTo(q(.15), -.21, q(.172), -.13, q(.172), -.02); shape.bezierCurveTo(q(.176), .1, q(.165), .205, q(.09), .22); shape.lineTo(q(0), .22); shape.closePath()
      c.add(slab(shape, .062, dark, .014)); const led = [], cy = s < 0 ? .1 : -.07, stick = new T.Group(); stick.add(put(new T.Mesh(new T.CylinderGeometry(.013, .02, .04, 20), metal(own, 0x111318)), 0, .02, 0), put(new T.Mesh(new T.CylinderGeometry(.031, .029, .012, 32), metal(own, 0x3a3e4a, { roughness: .6 })), 0, .042, 0)); stick.rotation.x = PI / 2; c.add(put(stick, q(.085), cy, .03))
      range(20).forEach(i => { const m = new T.MeshBasicMaterial({ toneMapped: false }), a = i / 20 * TAU, o = new T.Mesh(new T.TorusGeometry(.046, .0045, 8, 5, TAU / 24), m); o.rotation.z = a; c.add(put(o, q(.085), cy, .032)); led.push(m) })
      const buttons = range(4).map(i => { const a = i * PI / 2, m = metal(own, 0x565c6b, { emissive: 0, roughness: .4 }), b = s > 0 ? new T.Mesh(new T.CylinderGeometry(.0125, .0125, .014, 20), m) : slab(rr(.022, .022, .004), .014, m); if (s > 0) b.rotation.x = PI / 2; c.add(put(b, q(.085) + cos(a) * .029, (s < 0 ? -.05 : .1) + sin(a) * .029, .034)); return m })
      const trigger = slab(rr(.1, .05, .014), .045, metal(own, 0x4a4f5c)); c.add(put(trigger, q(.075), .215, -.014)); put(c, s * .3285, 0, 0); g.add(c); return { c, stick, led, buttons, trigger }
    }
    return { body: g, face, W, H, wide: 1.24, high: .66, mid, front, rear, parts, hands: [hand(-1), hand(1)] }
  }

  // ---- what each program does with its device. d: the device, k: here (0 to 1), h: how much of the visit has passed, t: seconds
  const point = (d, own, x, y, z = 0) => { d.body.rotation.set(x + own.look[1] * .35, y + own.look[0] * .7, z) }
  const LED = (d, f) => d.hands.forEach((q, n) => q.led.forEach((m, i) => f(m.color, i / 20, n)))
  const ACTS = {
    tuxkeys(own) {
      // the real keys of each picture rise and light up as a word is typed. Each key: its center, in a picture of 1000 x 625
      const K0 = { t: [371, 481], u: [495, 481], x: [214, 562], k: [573, 521], e: [252, 481], y: [433, 481], s: [200, 521] }, K1 = { s: [200, 493], u: [495, 456], n: [462, 531], y: [433, 456] }, K2 = { w: [157, 433], a: [95, 487], s: [157, 487], d: [218, 487] }, K3 = { y: [899, 234], x: [846, 287], b: [952, 287], a: [899, 339] }
      const WORDS = [['tuxkeys', K0, 58, 37], ['sunny', K1, 58, 33], ['wwasdd', K2, 58, 50], ['abxyab', K3, 55, 55, 1]], PACE = .62
      const d = tablet(own), caps = range(4).map(() => { const top = screen(own, 1, 1, .01), light = new T.Mesh(top.geometry, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, uniforms: { c: own.edge, k: { value: 0 }, size: top.material.uniforms.size }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec2 v;uniform vec3 c,size;uniform float k;void main(){vec2 q=abs(v-.5)*size.xy-size.xy*.5+size.z;float e=length(max(q,0.))+min(max(q.x,q.y),0.)-size.z;if(e>0.)discard;gl_FragColor=vec4(c*k*(.13+.6*smoothstep(-.012,0.,e)),1.);}' })), side = slab(rr(1, 1, .16), 1, metal(own, 0x10131c, { metalness: .5, roughness: .35 }), .001); top.renderOrder = 4; light.renderOrder = 5; top.material.uniforms.lift.value = 1; d.face.add(top, light, side); return { top, light, side } }); let from = 0
      return { d, act(t, k) {
        point(d, own, -.34 + sin(t * .4) * .05, sin(t * .33) * .34)
        const [word, keys, kw, kh, round] = WORDS[own.now] || WORDS[0], on = own.M.value === 0 && own.K.value > .97 && k > .97; if (!on) from = t + .4
        const beat = (t - from) / PACE, n = floor(beat); own.stay = true; own.hold = on && beat < word.length + 1.8
        caps.forEach((q, i) => {
          // four keys take turns: one goes down while the next one comes up
          const turn = n - ((n - i) % 4 + 4) % 4, age = beat - turn, c = word[turn], e = on && c ? soft(age / .55) * (1 - soft((age - 1.1) / 1.5)) : 0, show = e > .004
          q.top.visible = q.light.visible = show; q.side.visible = show && !round; if (!show) return
          const [x, y] = keys[c], w = kw / 1000 * d.W, h = kh / 625 * d.H, z = .003 + .05 * e, big = 1 + .32 * e, thick = .014 * e + .001, px = (x / 1000 - .5) * d.W, py = (.5 - y / 625) * d.H, u = q.top.material.uniforms; u.rect.value.set((x - kw / 2) / 1000, 1 - (y + kh / 2) / 625, kw / 1000, kh / 625); u.size.value.set(w, h, round ? w / 2 : .012)
          for (const m of [q.top, q.light]) m.scale.set(w * big, h * big, 1); put(q.top, px, py, z); put(q.light, px, py, z + .001); q.light.material.uniforms.k.value = e; q.side.scale.set(w * big * .98, h * big * .98, thick); put(q.side, px, py, z - thick / 2 - .0005)
        })
      } }
    },
    tuxstyle(own) {
      const d = laptop(own), tiles = range(6).map(i => { const s = screen(own, .3, .19, .014, [i % 3 / 3, floor(i / 3) / 2, 1 / 3, 1 / 2]); s.material.uniforms.lift.value = 1; d.face.add(s); return s })
      return { d, act(t, k) {
        d.open(out(k * 1.05)); point(d, own, .1 + sin(t * .37) * .05, sin(t * .3) * .5)
        // the screen itself comes off in six pieces, that turn in the air and lock again
        const s = t % 9, e = soft((s - 3) / 1.1) * (1 - soft((s - 6.6) / 1)); tiles.forEach((q, i) => { const x = (i % 3 - 1), y = floor(i / 3) - .5, u = clamp(e * 1.5 - i * .1); q.visible = u > .005 && k > .97; put(q, x * d.W / 3 * (1 + .22 * u), y * d.H / 2 * (1 + .3 * u), .004 + u * (.16 + .07 * sin(t * 1.4 + i * 1.8))); q.scale.set(d.W / 3 / .3, d.H / 2 / .19, 1); q.rotation.set(u * sin(t + i) * .16 * -y, u * (-x * .42 + sin(t * .9 + i) * .1), 0) })
      } }
    },
    tuxvolt(own) {
      const d = console_(own, true), hot = new T.Color()
      return { d, act(t, k) {
        const s = t % 11, e = soft((s - 2.4) / 1.6) * (1 - soft((s - 8.4) / 1.4)); point(d, own, .1 + e * .16, mix(sin(t * .4) * .35, -.78 + sin(t * .5) * .2, e)); const [front, board, battery, rear] = d.parts
        front.position.z = .27 * e; board.position.z = -.006 + .05 * e; battery.position.z = -.016 - .13 * e; rear.position.z = -.028 - .3 * e; board.visible = battery.visible = e > .01; d.hands.forEach((q, i) => { q.c.position.x = (i ? 1 : -1) * (.3285 + .1 * e); q.c.rotation.y = (i ? -1 : 1) * .25 * e })
        d.parts.fan.rotation.z = -t * 9; const heat = .5 + .5 * sin(t * .8); hot.setHSL(mix(.55, .03, heat), 1, .55); own.edge.value.lerp(hot, .12); LED(d, (c, a, n) => c.copy(own.edge.value).multiplyScalar(.35 + .9 * max(0, sin((a + t * .35 * (n ? -1 : 1)) * TAU))))
      } }
    },
    tuxfiles(own) {
      const d = laptop(own), kinds = [['PDF', '#ef4438'], ['JPG', '#e0508c'], ['MP3', '#8b5cf6'], ['ODS', '#16a34a'], ['QML', '#0f9f94'], ['MP4', '#f59e0b'], ['ZIP', '#d4a017'], ['TXT', '#3da5ff']]
      const cards = range(16).map(i => { const [name, c] = kinds[i % 8], p = document.createElement('canvas'); p.width = 128; p.height = 160; const x = p.getContext('2d'); x.fillStyle = '#10141c'; x.fillRect(0, 0, 128, 160); x.strokeStyle = c; x.lineWidth = 6; x.strokeRect(6, 6, 116, 148); x.fillStyle = c; x.font = '800 40px Hanken, sans-serif'; x.textAlign = 'center'; x.fillText(name, 64, 128); x.globalAlpha = .55; for (let j = 0; j < 4; j++) x.fillRect(24, 28 + j * 15, [80, 60, 72, 44][j], 6); const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(p), toneMapped: false, side: T.DoubleSide, transparent: true }); m.map.colorSpace = T.NoColorSpace; const o = new T.Mesh(new T.PlaneGeometry(.1, .125), m); d.face.add(o); return o }), disk = new T.Group()
      const rings = range(4).map(i => { const c = new T.Mesh(new T.CylinderGeometry(.12, .12, .04, 48), metal(own, 0x4a5160)), l = new T.Mesh(new T.TorusGeometry(.121, .003, 8, 60), glow(own)); l.rotation.x = PI / 2; c.add(l); c.position.y = i * .052; disk.add(c); return c }); d.body.add(put(disk, .5, -.27, .3))
      return { d, act(t, k) {
        d.open(out(k * 1.05)); point(d, own, .16, -.28 + sin(t * .3) * .3); disk.scale.setScalar(max(.001, back(k * 2 - 1))); rings.forEach((c, i) => { c.position.y = i * .052 + max(0, sin(t * 2.4 - i * .7)) * .012 })
        // files leave the screen one after the other, in a helix, and enter the disk
        cards.forEach((o, i) => { const q = (t * .16 + i / 16) % 1, a = q * TAU * 1.25 + 2.2, r = sin(q * PI) * .3, x = mix(-.2, .5, soft(q)) + cos(a) * r, y = mix(.05, -.4, soft(q * q)) + sin(a) * r * .8 + sin(q * PI) * .14, z = mix(.01, .32, soft(q * 1.6)) + r * .55; put(o, x, y, z); o.rotation.set(q * 1.2, a * .35 * sin(q * PI), 0); const s = k > .97 ? soft(q * 9) * (1 - soft((q - .86) / .14)) : 0; o.scale.setScalar(max(.001, s)); o.material.opacity = s })
      } }
    },
    tuxjoy(own) {
      const d = console_(own, false), c = new T.Color(), arcs = range(2).map(n => { const m = new T.Mesh(new T.TorusGeometry(.23, .0022, 8, 90), glow(own, { opacity: .5 })), p = new T.Mesh(new T.TorusGeometry(.23, .0022, 8, 90), glow(own, { opacity: .3 })); p.rotation.y = PI / 2; const g = add(new T.Group(), m, p); d.body.add(g); return g })
      return { d, act(t, k) {
        const s = t % 13, e = soft((s - 4) / 1.2) * (1 - soft((s - 10.6) / 1)), buzz = s > 1.6 && s < 3.6 ? sin((s - 1.6) / 2 * PI) : 0; point(d, own, .06 + sin(t * .5) * .1, sin(t * .42) * .5 * (1 - e * .7))
        d.body.position.x = buzz * sin(t * 90) * .006
        d.hands.forEach((q, n) => { const g = n ? 1 : -1; q.c.position.set(g * (.3285 + .1 * e), 0, .14 * e); q.c.rotation.set(e * sin(t * 1.5 + n * 2) * .6, e * (sin(t * 1.1 + n) * .9), e * sin(t * .9 + n * 3) * .35); q.stick.rotation.x = PI / 2 + sin(t * 3 + n) * .3; q.stick.rotation.z = cos(t * 3 + n) * .3; q.trigger.position.y = .215 - .014 * max(0, sin(t * 2.4 + n * 2)); q.buttons.forEach((m, i) => { const on = floor(t * 3 + n * 2) % 4 === i; m.emissive.setHSL([.33, .02, .6, .14][i], 1, on ? .5 : 0) }); arcs[n].position.copy(q.c.position); arcs[n].position.x += g * .03; arcs[n].rotation.copy(q.c.rotation); arcs[n].scale.setScalar(max(.001, e)) })
        const way = floor(t / 4) % 3; LED(d, (col, a, n) => { if (buzz > .05) col.copy(own.edge.value).multiplyScalar(a < buzz ? 1.6 : .1); else if (way === 0) col.setHSL((a + t * .4) % 1, 1, .55); else if (way === 1) col.setHSL(t * .08 % 1, 1, .08 + .5 * abs(sin(t * 1.8))); else col.setHSL(t * .08 % 1, 1, .62 * max(.05, 1 - ((n ? a : 1 - a) + t * .8) % 1 * 1.5)) })
      } }
    },
    tuxgrid(own) {
      const d = laptop(own), lay = [[[0, 0, .5, 1], [.5, 0, .5, .5], [.5, .5, .25, .5], [.75, .5, .25, .5]], [[0, 0, .25, 1], [.25, 0, .5, .5], [.25, .5, .5, .5], [.75, 0, .25, 1]], [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]], [[0, 0, .6, .7], [.6, 0, .4, .35], [.6, .35, .4, .65], [0, .7, .6, .3]]], colors = ['#3da5ff', '#ff5c9d', '#ffb020', '#2fe3c2']
      const wins = colors.map((c, i) => { const g = new T.Group(), m = new T.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { size: { value: new T.Vector2(1, 1) }, c: { value: new T.Color(c).convertLinearToSRGB() }, time: own.time, kind: { value: i } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 v;uniform vec2 size;uniform vec3 c;uniform float time,kind;
          void main(){vec2 p=v*size,q=abs(p-size*.5)-size*.5+.014;float e=length(max(q,0.))+min(max(q.x,q.y),0.)-.014,aa=fwidth(e);if(e>aa)discard;vec3 col=vec3(.045,.055,.075)+c*.05*v.y;float top=size.y-p.y;
          if(top<.036)col=c*.92;else{vec2 b=vec2(p.x-.02,top-.056);float on=0.;
            if(b.x>0.&&b.x<size.x-.04&&top<size.y-.018){
              if(kind<.5){float r=floor(b.y/.024);on=step(fract(b.y/.024),.42)*step(b.x,(size.x-.04)*(.45+.5*fract(sin(r*7.3)*41.)))*step(r,floor(mod(time*7.,22.)));}
              else if(kind<1.5){vec2 g=vec2(max(2.,floor(size.x/.12)),max(1.,floor(size.y/.12))),f=b/vec2(size.x-.04,size.y-.074)*g;vec2 z=abs(fract(f)-.5);on=step(max(z.x,z.y),.42)*(.45+.55*fract(sin(dot(floor(f),vec2(3.1,5.7)))*17.));}
              else if(kind<2.5){float x=b.x/(size.x-.04),y=1.-b.y/(size.y-.074),w=.5+.3*sin(x*9.+time*2.)*sin(x*4.-time);on=step(y,w)*.35+smoothstep(.03,.0,abs(y-w));}
              else{float x=b.x/(size.x-.04)*9.,y=1.-b.y/(size.y-.074);on=step(fract(x),.68)*step(y,.2+.75*abs(sin(floor(x)*1.7+time*1.6)));}}
            col+=c*on*.85;}
          col=mix(col,c,smoothstep(-.004,-.001,e));gl_FragColor=vec4(col,1.-smoothstep(-aa,aa,e));}` }), face = new T.Mesh(new T.PlaneGeometry(1, 1), m); face.renderOrder = 4; g.add(face); g.face = face; d.face.add(g); g.at = [0, 0, .3, .3]; return g })
      // The hand: it takes a window by its title, carries it to the top, where the layouts come down, and lets go on a place.
      const flat = (c, o = 1) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: o, toneMapped: false, depthTest: false, side: T.DoubleSide })
      const arrow = new T.Shape(); [[0, 0], [0, -.09], [.021, -.07], [.036, -.103], [.05, -.097], [.036, -.064], [.064, -.064]].forEach(([x, y], i) => i ? arrow.lineTo(x, y) : arrow.moveTo(x, y))
      const hand = new T.Group(), inside = new T.Mesh(new T.ShapeGeometry(arrow), flat('#ffffff')), rimmed = new T.Mesh(new T.ShapeGeometry(arrow), flat('#05070c')), wave = new T.Mesh(new T.RingGeometry(.86, 1, 48), flat('#ffffff', 0)); rimmed.scale.setScalar(1.24); rimmed.position.set(-.006, .009, 0); inside.renderOrder = 12; rimmed.renderOrder = 11; wave.renderOrder = 10; hand.add(rimmed, inside, wave); d.face.add(hand)
      const bar = new T.Group(), bw = d.W * .66, bh = d.H * .2, plate = new T.Mesh(new T.ShapeGeometry(rr(bw, bh, .022)), flat('#10141d', .96)); plate.renderOrder = 6; bar.add(plate); d.face.add(bar)
      const cw = bw / 4 - .022, ch = bh - .036, mid = n => (n - 1.5) * (bw / 4 - .003), cells = lay.map((l, n) => l.map(v => { const c = new T.Mesh(new T.PlaneGeometry(v[2] * cw - .006, v[3] * ch - .006), flat('#5b6679')); c.renderOrder = 7; bar.add(put(c, mid(n) + (v[0] + v[2] / 2 - .5) * cw, (.5 - v[1] - v[3] / 2) * ch, .004)); return c }))
      const ghost = new T.Mesh(new T.PlaneGeometry(1, 1), flat('#ffffff', 0)); ghost.renderOrder = 3; d.face.add(ghost); const plain = new T.Color('#5b6679'), tints = colors.map(c => new T.Color(c)), AUTO = 3.4, DRAG = 5.8
      return { d, act(t, k) {
        d.open(out(k * 1.05)); const W = d.W * .97, H = d.H * .95, lap = floor(t / (AUTO + DRAG)), r = t % (AUTO + DRAG), drag = r < DRAG, s = drag ? r : r - DRAG, n = lap * 2 + (drag ? 0 : 1), a = lay[n % 4], b = lay[(n + 1) % 4], on = drag && k > .97, j = lap % 4
        const near = drag ? soft(s / .8) * (1 - soft((s - 4.6) / .8)) : 0; point(d, own, mix(.1 + sin(t * .4) * .06, .04, near), mix(sin(t * .34) * .5, sin(t * .34) * .16, near))
        const box = v => [(v[0] + v[2] / 2 - .5) * W, (.5 - v[1] - v[3] / 2) * H, max(.05, v[2] * W - .012), max(.05, v[3] * H - .012)], A = box(a[j]), B = box(b[j]), top = H / 2 - bh / 2 - .012, goal = [mid((n + 1) % 4) + (b[j][0] + b[j][2] / 2 - .5) * cw, top + (.5 - b[j][1] - b[j][3] / 2) * ch]
        const grip = [A[0], A[1] + A[3] / 2 - .018], go = soft((s - .1) / .85), lift = soft((s - 1.05) / 1.05), aim = soft((s - 2.3) / .8), free = drag ? clamp((s - 3.5) / 1) : 0, held = on && s > 1 && s < 3.5, small_ = drag ? soft((s - 1.05) / .7) : 0
        let px = mix(W * .36, grip[0], go), py = mix(-H * .36, grip[1], go); px = mix(px, 0, lift); py = mix(py, top - bh * .75, lift) + sin(lift * PI) * .05; px = mix(px, goal[0], aim); py = mix(py, goal[1], aim)
        const press = held ? 1 : 0, ring = clamp((s - 1) / .5), last = clamp((s - 3.5) / .5), w2 = ring < 1 ? ring : last; hand.visible = on && s < 4.7; put(hand, px, py, .34); hand.scale.setScalar(press ? .88 : 1); for (const m of [inside, rimmed]) m.material.opacity = soft(s / .3) * (1 - soft((s - 4.1) / .5)); wave.scale.setScalar(.012 + w2 * .075); wave.material.opacity = w2 > 0 && w2 < 1 ? (1 - w2) * .9 : 0
        const shown = on ? back(clamp((s - 1.55) / .5)) * (1 - soft((s - 3.55) / .35)) : 0; bar.visible = shown > .01; put(bar, 0, top + (1 - min(1, shown)) * .09, .2); bar.scale.set(mix(.7, 1, shown), max(.01, shown), 1)
        const hot = soft((s - 2.75) / .25); cells.forEach((l, q) => l.forEach((c, i) => { const it = on && q === (n + 1) % 4 && i === j ? hot : 0; c.material.color.copy(plain).lerp(tints[j], it); c.position.z = .004 + it * .02 }))
        ghost.visible = on && hot > 0 && free < 1; put(ghost, B[0], B[1], .012); ghost.scale.set(B[2], B[3], 1); ghost.material.color.copy(tints[j]); ghost.material.opacity = .28 * hot * (1 - free)
        wins.forEach((g, i) => {
          const f = box(a[i]), e = box(b[i]), q = drag ? clamp((s - 3.5 - (i === j ? 0 : .08 + i * .07)) / .95) : clamp((s - 1 - i * .12) / 1.3), z = back(q), air = sin(q * PI), v = f.map((x, y) => mix(x, e[y], z)); g.visible = k > .97
          let depth = .02 + air * (.3 + i * .05) * (drag ? .4 : 1) + .03 * soft(1 - q) * abs(sin(t * 1.2 + i)), rx = air * (i % 2 ? .7 : -.7) * (drag ? .3 : 1), ry = air * (i < 2 ? -1 : 1) * (drag ? .3 : 1)
          if (drag && i === j && s > 1) { // it hangs from the hand
            const w = mix(f[2], W * .3, small_), h = mix(f[3], H * .36, small_), x = px, y = py - h / 2 + .018, lean = sin(clamp((s - 1.05) / 1.05) * PI) * .35; const m = soft(free * 1.15)
            v[0] = mix(x, e[0], m); v[1] = mix(y, e[1], m); v[2] = mix(w, e[2], m); v[3] = mix(h, e[3], m); depth = mix(.02 + small_ * .14, .02, m) + sin(free * PI) * .08; rx = -lean * .6; ry = lean * (A[0] > 0 ? -1 : 1) }
          put(g, v[0], v[1], depth); g.rotation.set(rx, ry, 0); g.scale.set(max(.05, v[2]), max(.05, v[3]), 1); g.face.material.uniforms.size.value.set(max(.05, v[2]), max(.05, v[3])); g.face.renderOrder = i === j && on ? 5 : 4 })
      } }
    },
    vrumbi(own) {
      const d = phone(own), up = lifts(own, d.face, d.W, d.H, [[.2, [12, 12, 408, 86], [22, 442, 192, 71], [27, 131, 186, 68], [81, 786, 236, 73]], [.16, [13, 705, 302, 154], [22, 636, 388, 57], [220, 131, 186, 68]]]), n = 70, blocks = many(new T.BoxGeometry(1, 1, 1), metal(own, 0x39414f, { metalness: .35, roughness: .42 }), n), spots = range(n).map(i => { const c = i % 7, r = floor(i / 7); return [(c - 3) * .064, (r - 4.5) * .083, .02 + ((i * 37 + r * 11) % 17) / 17 * (abs(c - 3) < 2 ? .045 : .11), c === 3 || r === 6 || c === 6 && r > 5 ? 0 : 1] })
      const path = new T.CatmullRomCurve3([[0, -.47], [0, -.2], [0, .02], [.02, .095], [.12, .1], [.19, .13], [.2, .3], [.2, .48]].map(([x, y]) => new T.Vector3(x, y, .012)), false, 'catmullrom', .15), line = new T.Mesh(new T.TubeGeometry(path, 160, .0085, 8), glow(own)), tall = line.geometry.index.count, car = new T.Group(); car.add(slab(rr(.036, .066, .01), .016, metal(own, 0xf04e12, { metalness: .4 })), put(slab(rr(.028, .034, .007), .014, metal(own, 0x14161c, { roughness: .1 })), 0, -.004, .013)); const ring = new T.Mesh(new T.RingGeometry(.93, 1, 48), glow(own, { side: T.DoubleSide })); d.face.add(blocks, line, car, ring)
      return { d, tall: 1, act(t, k) {
        const s = t % 12, e = soft((s - 1.2) / 1.2) * (1 - soft((s - 10.4) / 1.1)), city = e * (k > .97 ? 1 : 0); point(d, own, mix(sin(t * .5) * .06, -.98, e), mix(sin(t * .45) * .45, .12, e), mix(0, -.5 + t * .02 % .3, e)); raise(own, up, (1 - e) * soft((sin(t * .9) + .6))); own.hold = city > .02; own.home = own.hold
        spots.forEach(([x, y, h, on], i) => { const g = back(clamp((city * 1.9 - (y + .5) * .8 - abs(x) * .6))) * on; blocks.count = city > .01 ? n : 0; place(blocks, i, x, y, h * g / 2, .046 * min(1, g * 3), .062 * min(1, g * 3), h * g) })
        const run = soft((s - 3) / 6.8); line.visible = car.visible = ring.visible = city > .5; line.geometry.setDrawRange(0, floor(tall * soft((s - 2.2) / 1.4) / 48) * 48); const p = path.getPoint(run), q = path.getTangent(run); car.position.copy(p); car.position.z = .022; car.rotation.z = Math.atan2(q.y, q.x) - PI / 2; ring.position.copy(p); const w = t * .9 % 1; ring.scale.setScalar(.03 + w * .13); ring.material.opacity = (1 - w) * .9
      } }
    },
    'vrumbi-clima'(own) {
      const d = phone(own), field = new T.PlaneGeometry(1.2, 1.2, 56, 56), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { time: own.time, uK: own.K, c: own.edge }, vertexShader: `uniform float time;varying float h;varying vec2 v;${HASH}void main(){v=uv;vec3 p=position;h=n3(vec3(p.xy*3.2+vec2(time*.12,0.),time*.16))*.65+n3(vec3(p.xy*7.,time*.2))*.35;p.z+=h*.42;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `precision highp float;varying float h;varying vec2 v;uniform float uK;uniform vec3 c;void main(){float w=h*16.,l=smoothstep(1.4,0.,abs(fract(w)-.5)/fwidth(w)),e=smoothstep(.5,.2,length(v-.5));vec3 k=mix(vec3(.12,.45,1.),mix(vec3(.1,.95,.8),vec3(1.,.75,.2),smoothstep(.5,.75,h)),smoothstep(.25,.55,h));gl_FragColor=vec4(k,(l*.95+.10)*e*uK);}` }), land = new T.Mesh(field, m); land.rotation.x = -1.18; d.root = new T.Group(); d.root.add(put(land, 0, -.42, -.12))
      const n = 170, rain = many(new T.BoxGeometry(.0022, .05, .0022), glow(own, { opacity: .75 }), n), seed = range(n).map(() => [Math.random() * 1.1 - .55, Math.random(), Math.random() * .8 - .45, .7 + Math.random() * .6]); d.root.add(rain); const up = lifts(own, d.face, d.W, d.H, [[.14, null, [62, 284, 354, 60], [16, 231, 401, 197], [14, 186, 404, 148]], [.2, null, [16, 354, 401, 99], [16, 447, 401, 160], [14, 340, 404, 158]], [.12, null, [16, 459, 401, 99], [16, 653, 196, 55], [14, 503, 404, 157]]])
      return { d, act(t, k) { point(d, own, -.05, sin(t * .5) * .55); const e = soft(sin(t * .7) * 1.6 + .1); raise(own, up, own.now === 0 ? 0 : e); const w = soft(sin(t * .35 + 1) * 1.6 + .5) * (k > .9 ? 1 : 0); seed.forEach(([x, y, z, v], i) => place(rain, i, x + (1 - (y + t * v) % 1) * .1, .68 - (y + t * v) % 1 * 1.15, z, i < n * w ? 1 : 0, 1, 1, 0, 0, -.09)) } }
    },
    // the track of the page of the program, seen from above: the ground goes by behind the phone, and who runs leaves the line of the heart in the lane
    'vrumbi-treino'(own) {
      const d = phone(own), W = 1.24, H = 1.12, LONG = 2.48, LANE = .17, EDGE = .535, RX = EDGE - LANE / 2, RY = -.1, S = .155, go = { value: 0 }, beat = { value: 0 }
      // the painted ground, once: rubber, lanes, the line of each kilometer and the grass
      const ground = document.createElement('canvas'), U = (small ? 620 : 820) / W, g = ground.getContext('2d'); ground.width = W * U; ground.height = LONG * U
      const X = x => (x + W / 2) * U, paint = () => {
        g.fillStyle = '#2c684b'; g.fillRect(0, 0, ground.width, ground.height); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 8; i += 2) g.fillRect(0, i * LONG / 8 * U, ground.width, LONG / 8 * U)
        g.fillStyle = '#b23f2b'; g.fillRect(0, 0, X(EDGE), ground.height); range(9000).forEach(() => { g.fillStyle = Math.random() < .5 ? 'rgba(70,14,6,.17)' : 'rgba(255,190,165,.11)'; g.fillRect(Math.random() * X(EDGE), Math.random() * ground.height, 2, 2) })
        g.fillStyle = 'rgba(255,255,255,.92)'; range(8).forEach(k => g.fillRect(X(EDGE - k * LANE) - (k ? 2 : 3), 0, k ? 4 : 6, ground.height)); g.textAlign = 'center'
        range(2).forEach(i => { const y = (.35 + i * LONG / 2) * U; g.fillRect(0, y, X(EDGE), 7); g.font = `900 ${LANE * .62 * U}px Hanken,system-ui,sans-serif`; range(7).forEach(k => g.fillText(k + 1, X(EDGE - (k + .5) * LANE), y + LANE * .68 * U)) })
      }
      paint(); const map = new T.CanvasTexture(ground); map.wrapT = T.RepeatWrapping; map.anisotropy = 8; document.fonts?.ready.then(() => { paint(); map.needsUpdate = true })
      // the corners of one heartbeat: moment and height
      const BEAT = [[0, .14], [.2, .14], [.27, .22], [.34, .14], [.42, .14], [.455, .04], [.5, .94], [.555, .01], [.6, .14], [.7, .14], [.79, .27], [.88, .14], [1, .14]], f = q => `vec2(${q[0].toFixed(3)},${q[1].toFixed(3)})`
      const top = new T.Mesh(new T.ShapeGeometry(rr(W, H, .06), 10), new T.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { uK: own.K, c: own.edge, go, beat, map: { value: map } }, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 q;uniform float uK,go,beat;uniform vec3 c;uniform sampler2D map;const vec2 Z=vec2(.34,.125);const vec3 gold=vec3(1.,.8,.16);${HASH}
        float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
        void main(){float cut=n3(vec3(q*9.,1.));if(cut>uK*1.02)discard;vec3 k=texture2D(map,vec2(q.x/${W}+.5,(q.y-go)/${LONG})).rgb;float back=q.y-(${RY.toFixed(3)});
          if(back>0.&&abs(q.x-${RX})<.085){vec2 p=vec2(fract((go-q.y)/Z.x),(${(RX + .048).toFixed(4)}-q.x)/Z.y+.14);float e=9.;${BEAT.slice(1).map((v, i) => `e=min(e,seg(p*Z,${f(BEAT[i])}*Z,${f(v)}*Z));`).join('')}
            float aa=fwidth(q.x),on=smoothstep(.0,.08,back)*(1.-smoothstep(.38,.64,back));k=mix(k,vec3(.16,.03,.015),exp(-e*70.)*.5*on);k=mix(k,gold,(1.-smoothstep(.0045,.0045+aa*1.5,e))*on);k+=gold*exp(-e*60.)*.3*beat*on;}
          gl_FragColor=vec4(mix(c,k,smoothstep(0.,.09,uK-cut+step(.985,uK))),1.);}` }))
      // who runs: the same drawing of the page, a skeleton seen from above and the shadow it casts
      const SIDE = small ? 224 : 288, R = 1.7, body = document.createElement('canvas'), shade = document.createElement('canvas'), q = body.getContext('2d'), so = shade.getContext('2d'); body.width = body.height = shade.width = shade.height = SIDE; const film = new T.CanvasTexture(body); film.premultiplyAlpha = true; film.generateMipmaps = false; film.minFilter = T.LinearFilter
      const limb = (o, pts, w, color) => { if (color) o.strokeStyle = color; o.lineWidth = w; o.beginPath(); pts.forEach(v => o.lineTo(...v)); o.stroke() }, clean = o => { o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, SIDE, SIDE); o.setTransform(SIDE / 2 / R, 0, 0, SIDE / 2 / R, SIDE / 2, SIDE / 2); o.lineCap = o.lineJoin = 'round' }
      const leg = a => { const thigh = .78 * sin(a) + .06, bend = .4 + .95 * max(0, cos(a)), x = .46 * sin(thigh), h = .94 - .46 * cos(thigh); return [[0, .94], [x, h], [x + .46 * sin(thigh - bend), max(.03, h - .46 * cos(thigh - bend))]] }, arm = a => { const b = .75 * sin(a), x = .12 + .3 * sin(b), h = 1.46 - .3 * cos(b), e = b + 1.5; return [[.1, 1.46], [x, h], [x + .27 * sin(e), h - .27 * cos(e)]] }
      const draw = a => {
        clean(q); clean(so); so.strokeStyle = so.fillStyle = '#3d0f07'; const hop = .05 * abs(sin(a)), fall = (v, lat = 0) => [lat + (v[1] + hop) * .46, v[0] + (v[1] + hop) * .52], from = (v, lat) => [lat, v[0]], legs = [[leg(a), .1], [leg(a + PI), -.1]], arms = [[arm(a + PI), .27], [arm(a), -.27]]
        for (const [m, lat] of legs) { limb(so, m.map(v => fall(v, lat)), .14); limb(so, [fall(m[2], lat), fall([m[2][0] + .17, m[2][1]], lat)], .09) } for (const [m, lat] of arms) limb(so, m.map(v => fall(v, lat * .75)), .09); limb(so, [fall([0, .96]), fall([.07, 1.42])], .31); const head = fall([.15, 1.72]); so.beginPath(); so.arc(...head, .135, 0, 7); so.fill(); limb(so, [fall([.08, 1.45]), head], .1)
        q.globalAlpha = .55; q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(shade, 0, 0); q.restore(); q.globalAlpha = 1
        for (const [m, lat] of legs) { limb(q, m.map(v => from(v, lat)), .13, '#8d5a3c'); limb(q, [from(m[2], lat), [lat, m[2][0] + .17]], .13, '#ffc22e'); limb(q, [from(m[0], lat), [lat, m[1][0] * .6]], .18, '#14201b') } for (const [m, lat] of arms) limb(q, [from(m[0], lat * .85), from(m[1], lat * 1.12), from(m[2], lat * .85)], .1, '#8d5a3c')
        q.fillStyle = '#fff'; q.beginPath(); q.ellipse(0, .06, .27, .155, sin(a) * .16, 0, 7); q.fill(); q.fillStyle = '#2c684b'; q.fillRect(-.05, -.08, .1, .28); q.fillStyle = '#1d120d'; q.beginPath(); q.arc(0, .15, .125, 0, 7); q.fill(); film.needsUpdate = true
      }
      const run = new T.Mesh(new T.PlaneGeometry(S * R * 2, S * R * 2), new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, toneMapped: false, uniforms: { map: { value: film }, uK: own.K }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision mediump float;varying vec2 v;uniform sampler2D map;uniform float uK;void main(){gl_FragColor=texture2D(map,v)*smoothstep(.8,1.,uK);}' })); run.renderOrder = 1
      const field = new T.Group(); field.add(put(slab(rr(W + .012, H + .012, .065), .04, metal(own, 0x3a1710, { metalness: .1, roughness: .7 })), 0, 0, -.0215), top, put(run, RX, RY, .006)); d.root = new T.Group(); d.root.add(put(field, 0, 0, -.46)); d.body.position.x = -.1
      const up = lifts(own, d.face, d.W, d.H, [[.15, [17, 499, 398, 84], [16, 169, 401, 168], [16, 155, 401, 60], [16, 131, 197, 148]], [.1, [17, 588, 398, 84], [16, 349, 401, 90], [16, 349, 401, 72], [221, 131, 196, 148]]])
      return { d, act(t, k) {
        point(d, own, -.03, sin(t * .4) * .38); raise(own, up, soft(sin(t * .55) * 1.6 + .2)); go.value = t * .4 % (LONG * 17); beat.value = exp(-((t * .4 / .34 + .2) % 1) * 4); draw(t * 4.4)
        field.rotation.set(-.38 + own.look[1] * .12, sin(t * .3) * .07 + own.look[0] * .2, 0); field.scale.setScalar(.85 + .15 * out(k))
      } }
    },
    wakedrim(own) {
      const d = phone(own), n = 60, ticks = many(new T.BoxGeometry(.011, .06, .011), glow(own), n), dull = many(new T.BoxGeometry(.008, .034, .008), metal(own, 0x8088a0), n); d.root = new T.Group(); const dial = new T.Group(), hand = new T.Mesh(new T.BoxGeometry(.006, .5, .006), glow(own)), sun = new T.Mesh(new T.SphereGeometry(.05, 32, 24), new T.MeshBasicMaterial({ color: 0xffd08a, toneMapped: false })); dial.add(ticks, dull, hand, sun); d.root.add(put(dial, 0, 0, -.24))
      const watch = new T.Group(), wm = { ...own, A: { value: null }, B: { value: null }, M: { value: 0 } }; watch.add(slab(new T.Shape().absarc(0, 0, .2, 0, TAU), .05, metal(own, 0x4a4f5c), .012)); for (const s of [1, -1]) { const b = slab(rr(.2, .26, .05), .022, metal(own, 0x1c1f28, { metalness: .1, roughness: .8 })); put(b, 0, s * .27, -.03); b.rotation.x = s * .55; watch.add(b) } const wf = screen(wm, .365, .365, .182); own.load('relogio').then(x => { wm.A.value = wm.B.value = x }).catch(() => {}); watch.add(put(wf, 0, 0, .027)); d.root.add(watch); d.wide = 1.25; const up = lifts(own, d.face, d.W, d.H, [[.15, [14, 124, 405, 153], [13, 77, 405, 197], [68, 68, 296, 292], [24, 84, 384, 60]], [.1, [14, 380, 405, 104], [13, 284, 405, 77], [20, 372, 392, 124], [24, 154, 384, 140]], [.13, [14, 493, 405, 104], [13, 371, 405, 77], null, [18, 483, 397, 194]]])
      return { d, act(t, k) { point(d, own, -.03, -.12 + sin(t * .5) * .4); d.body.position.x = -.16; raise(own, up, soft(sin(t * .7) * 1.6)); const v = back(k * 2 - 1); put(watch, .34, -.2 + sin(t * .9) * .02, .24); watch.scale.setScalar(max(.001, v)); watch.rotation.set(own.look[1] * .3 - .1, -.35 + sin(t * .6) * .3 + own.look[0] * .6, 0); const sec = t * 6 % 60; range(n).forEach(i => { const a = -i / 60 * TAU + PI / 2, big = i % 5 === 0, on = i <= sec, r = .56; place(ticks, i, cos(a) * r, sin(a) * r, 0, on ? k : 0, on ? k * (big ? 1.5 : 1) : 0, on ? 1 : 0, 0, 0, a - PI / 2); place(dull, i, cos(a) * r, sin(a) * r, 0, on ? 0 : k, on ? 0 : k * (big ? 1.7 : 1), on ? 0 : 1, 0, 0, a - PI / 2) }); const a = -sec / 60 * TAU + PI / 2; hand.rotation.z = a - PI / 2; put(hand, cos(a) * .34, sin(a) * .34, 0); hand.scale.setScalar(max(.001, k)); put(sun, cos(a) * .64, sin(a) * .64, .05); sun.scale.setScalar(max(.001, k)); dial.rotation.y = own.look[0] * .3 } }
    },
    urnapad(own) {
      const d = phone(own), n = 2600, at = new Float32Array(n * 3); let c = 0; for (let i = 0; i < 5200 && c < n; i++) { const y = 1 - 2 * (i + .5) / 5200, a = i * 2.39996, q = Math.sqrt(1 - y * y), x = cos(a) * q, z = sin(a) * q; if (sin(x * 3.1 + 1) + sin(y * 4.3 + z * 2) + cos(z * 3.7 - x) > .35) at.set([x, y, z], 3 * c++) }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(at.slice(0, c * 3), 3)); const pm = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { c: own.edge, dot: { value: 3 }, uK: own.K }, vertexShader: 'uniform float dot;varying float f;void main(){vec4 v=modelViewMatrix*vec4(position,1.);f=normalize(normalMatrix*position).z;gl_Position=projectionMatrix*v;gl_PointSize=dot*(1.+.5*f);}', fragmentShader: 'precision mediump float;uniform vec3 c;uniform float uK;varying float f;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.3,d)*(.22+.78*smoothstep(-.2,.6,f))*uK);}' }), globe = new T.Points(g, pm); globe.dots = pm.uniforms.dot; d.root = new T.Group()
      const arcs = range(7).map(i => { const v = j => { const y = sin(i * 1.7 + j * 2.1) * .7, a = i * 2.1 + j * 1.3, q = Math.sqrt(1 - y * y); return new T.Vector3(cos(a) * q, y, sin(a) * q) }, a = v(0), b = v(1), m = a.clone().add(b).normalize().multiplyScalar(1.45), t = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, m, b), 50, .007, 6), glow(own)); globe.add(t); return t }), shell = new T.Mesh(new T.SphereGeometry(.985, 48, 32), metal(own, 0x06201d, { metalness: 0, roughness: 1, envMapIntensity: .25 })); globe.add(shell); globe.scale.setScalar(.46); d.root.add(put(globe, .2, .1, -.62)); d.wide = 1.15; const up = lifts(own, d.face, d.W, d.H, [[.12, [3, 14, 427, 104], [23, 162, 387, 47], [52, 171, 365, 50], [5, 112, 358, 50]], [.18, [3, 127, 427, 104], [23, 496, 381, 56], [52, 230, 310, 50], [5, 244, 354, 199]], [.14, [3, 240, 427, 104], null, [52, 289, 310, 50], [5, 453, 354, 240]], [.2, [3, 352, 427, 104], null, [52, 348, 310, 50]]])
      return { d, act(t, k) { d.body.position.x = -.2; point(d, own, -.03, .16 + sin(t * .5) * .4); raise(own, up, soft(sin(t * .7) * 1.6 + .2)); globe.rotation.set(.3 + own.look[1] * .4, t * .28 + own.look[0], 0); globe.dots.value = 3.2 * gl.getPixelRatio(); arcs.forEach((a, i) => { const q = (t * .3 + i / 7) % 1, n = a.geometry.index.count; const from = floor(clamp(q * 1.6 - .6) * n / 36) * 36, to = floor(clamp(q * 1.6) * n / 36) * 36; a.geometry.setDrawRange(from, to - from) }) } }
    }
  }

  // ---- the visit
  const loader = new T.TextureLoader(), cache = new Map(), load = name => { if (!cache.has(name)) cache.set(name, loader.loadAsync(`${options.base || ''}telas/${name}.webp?v=bcce5c65`).then(x => { x.colorSpace = T.NoColorSpace; x.generateMipmaps = true; x.minFilter = T.LinearMipmapLinearFilter; x.anisotropy = 4; gl.initTexture(x); return x })); return cache.get(name) }
  const blank = new T.DataTexture(new Uint8Array([8, 10, 14, 255]), 1, 1); blank.needsUpdate = true
  const all = items.map(({ id, spot, color, count, video }, n) => ({ id, spot, n, color, count, video, face: spot.closest('.face'), K: { value: 0 }, A: { value: blank }, B: { value: blank }, M: { value: 0 }, way: { value: 0 }, shine: { value: -1 }, time: { value: 0 }, edge: { value: new T.Color() }, look: [0, 0], aim: [0, 0], shown: 0, now: 0, since: 0, load, hold: false }))
  function build(own) {
    if (own.act) return; own.near = (x, y) => own.touch ? exp(-((x - own.touch[0]) ** 2 + (y - own.touch[1]) ** 2) * 60) : 0
    const made = ACTS[own.id](own); own.d = made.d; own.act = made.act; own.group = new T.Group(); own.group.add(own.d.body); if (own.d.root) own.group.add(own.d.root); own.dust = dust(own, own.d.W, own.d.H); own.d.face.add(own.dust); own.group.visible = false; world.add(own.group)
  }
  function fetch_(own) {
    if (own.asked) return; own.asked = true
    if (own.video) { const v = own.video, x = new T.VideoTexture(v); x.colorSpace = T.NoColorSpace; own.film = v; load('tuxstyle-0').then(p => { own.A.value = own.B.value = p }).catch(() => {}); v.addEventListener('playing', () => { own.A.value = own.B.value = x }, { once: true }); return }
    if (!own.count) return
    load(own.id + '-0').then(x => { own.A.value = own.B.value = x; own.pictures = [x]; range(own.count - 1).reduce((p, i) => p.then(() => load(`${own.id}-${i + 1}`)).then(y => own.pictures.push(y)), Promise.resolve()).catch(() => {}) }).catch(() => {})
  }
  let W = 0, H = 0, ratio = 1, empty = false; const size = () => { if (innerWidth === W && abs(innerHeight - H) < 130 && W) return; W = innerWidth; H = innerHeight; const r = min(devicePixelRatio || 1, small ? 2 : 1.75) * ratio; gl.setPixelRatio(r); gl.setSize(W, H, false); canvas.style.height = H + 'px'; camera.aspect = W / H; camera.position.z = H / 2 / Math.tan(15 * PI / 180); camera.updateProjectionMatrix() }
  size(); addEventListener('resize', size); document.body.append(canvas)
  const style = () => all.forEach(o => { const p = document.createElement('i'), h = {}; p.style.color = 'var(--hl)'; o.face.append(p); const c = getComputedStyle(p).color.match(/[\d.]+/g); p.remove(); o.edge.value.setRGB(...c.slice(0, 3).map(v => v / 255)); o.edge.value.getHSL(h); o.edge.value.setHSL(h.h, max(.75, h.s), .56) })
  style()
  for (const o of all) {
    const e = o.spot, move = v => { const b = e.getBoundingClientRect(); o.aim = [((v.clientX - b.x) / b.width - .5) * 2, ((v.clientY - b.y) / b.height - .5) * 2]; o.touch = [o.aim[0] / 2 * 1.05, -o.aim[1] / 2 * .7] }
    e.addEventListener('pointermove', move, { passive: true }); e.addEventListener('pointerdown', move, { passive: true }); for (const n of ['pointerleave', 'pointercancel', 'pointerup']) e.addEventListener(n, v => { if (n !== 'pointerup' || v.pointerType !== 'mouse') { o.aim = [0, 0]; o.touch = null } })
  }
  let last = 0, clock = 0, slow = 0, shownFrames = 0
  /** One frame of everything that is in sight. False: nothing is. */
  function frame(now, still) {
    const dt = min(.05, (now - last) / 1000 || 0), raw = now - last; last = now; clock += still ? 0 : dt; let any = false
    for (const o of all) {
      const b = o.spot.getBoundingClientRect(), f = o.near_ = b.top < H * 2.2 && b.bottom > -H; if (f) { build(o); fetch_(o) }
      if (!o.act) continue
      const c = b.top + b.height / 2, goal = still ? 1 : clamp((H * 1.02 - c) / (H * .34)) * (1 - soft(clamp((b.height * .42 - (b.bottom - b.height * .12)) / (b.height * .55))))
      o.shown += (goal - o.shown) * (still ? 1 : 1 - exp(-dt * 7)); if (abs(goal - o.shown) < .002) o.shown = goal; o.K.value = o.shown
      const on = b.bottom > -b.height * .3 && b.top < H * 1.1 && o.shown > .004; o.group.visible = on; if (!on) continue; any = true
      o.time.value = clock; const s = min(b.width / o.d.wide, b.height / o.d.high); o.group.position.set(b.x + b.width / 2 - W / 2, H / 2 - c, 0); o.group.scale.setScalar(s * (.86 + .14 * out(o.shown)))
      const side = b.x + b.width / 2 > W / 2 ? 1 : -1; o.group.rotation.y = W > 860 ? (1 - out(o.shown)) * side * 1.2 : 0; o.group.rotation.x = (1 - out(o.shown)) * -.7
      o.look[0] += (o.aim[0] - o.look[0]) * .08; o.look[1] += (o.aim[1] - o.look[1]) * .08
      const u = o.dust.material.uniforms; o.dust.visible = o.shown < .995; u.dot.value = s * o.d.W / (small ? 66 : 92) * gl.getPixelRatio(); u.fly.value.set(W > 860 ? -side * .9 : 0, c < H * .4 ? .5 : -.6, .5)
      // the screens take turns, each time in another way
      if (o.pictures?.length > 1) { const since = clock - o.since; if (o.M.value > 0 || since > 3.4 && !o.hold && o.shown > .98) { if (!o.M.value) { o.next = (o.now + 1) % o.pictures.length; o.B.value = o.pictures[o.next]; o.way.value = floor(Math.random() * 3); o.start = clock } o.M.value = max(.0001, clamp((clock - o.start) / 1.1)); if (o.M.value >= 1) { o.now = o.next; o.A.value = o.pictures[o.now]; o.M.value = 0; o.since = clock } } else if (o.home && o.now !== 0 && !o.M.value) { o.now = 0; o.A.value = o.pictures[0]; o.since = clock } }
      o.shine.value = (clock * .28 + o.n * .3) % 2.2 - .4
      o.act(clock + o.n * 1.7, o.shown, 0)
    }
    if (any || !empty) gl.render(world, camera); empty = !any
    // a device that cannot keep the pace gets a coarser picture
    if (any && raw > 0 && raw < 200) { shownFrames++; slow += (raw - slow) * .05; if (shownFrames > 80 && slow > 26 && ratio > .55) { ratio *= .8; W = 0; size(); shownFrames = 0; slow = 16 } }
    return any
  }
  // everything is prepared while the page rests, one device at a time
  const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 80)))(f, { timeout: 2500 })
  const queue = [...all], prepare = () => idle(() => { const o = queue.shift(); if (!o) return; build(o); o.group.visible = true; const v = o.K.value; o.K.value = 1; gl.compileAsync?.(o.group, camera, world).catch(() => {}); o.K.value = v; o.group.visible = false; prepare() }); prepare()
  return { frame, style, all, gl, get ratio() { return ratio } }
}
