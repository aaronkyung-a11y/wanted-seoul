// ───────────────────────── 렌더러·하늘·재질 ─────────────────────────
let renderer, scene, camera, sun, hemi, sky, sunQ, moonQ, stars, clouds, water, sea, lagoon, poolMat, beacon, shadowsOn = true, quality = 2;
const FAR = 520, L = m => new THREE.MeshLambertMaterial(m);
function makeMaterials() {
  const mt = (name, cv, rep, o = {}) => { MATS[name] = L({ map: ctex(cv), vertexColors: true, ...o }); if (rep) REP[name] = rep; };
  const lines = (c, step, dir) => (x, w, h) => { x.fillStyle = c; for (let i = 0; i < w; i += step) dir ? x.fillRect(i, 0, 1, h) : x.fillRect(0, i, w, 1); };
  mt('paint', noiseTile(0xf6f6f6, 7)); mt('conc', noiseTile(0xb9bcbf, 9)); mt('stone', noiseTile(0xa9a69e, 16, 16, lines('rgba(0,0,0,.16)', 8))); mt('stonew', noiseTile(0xc9c2b2, 14, 16, (x) => { x.fillStyle = 'rgba(60,50,40,.35)'; for (let j = 0; j < 4; j++) { x.fillRect(0, j * 4, 16, 1); for (let i = 0; i < 2; i++) x.fillRect((i * 8 + (j % 2) * 4) % 16, j * 4, 1, 4); } }), 4);
  mt('roof', noiseTile(0xeeeeee, 12)); mt('wood', noiseTile(0xa9784a, 14, 16, lines('rgba(50,25,5,.35)', 4))); mt('metal', noiseTile(0xc3c9d0, 6, 16, (x) => { x.fillStyle = 'rgba(70,80,95,.35)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); }));
  mt('tile', noiseTile(0x59636d, 10, 16, lines('rgba(10,15,20,.45)', 4, 1)), 2); mt('bark', noiseTile(0x6b4a2f, 16)); mt('leafG', noiseTile(0x5a9a44, 26)); mt('leafY', noiseTile(0xe8b52c, 24)); mt('leafP', noiseTile(0x33683c, 18)); mt('leafP2', noiseTile(0xf0a5bd, 18));
  mt('hill', noiseTile(0x5f8a55, 20), 8); mt('rockw', noiseTile(0x9b988f, 18), 8);
  mt('fence', canvas(32, 32, x => { x.fillStyle = '#f0f1ee'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#3f9c6d'; x.fillRect(0, 6, 32, 9); x.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 32; i += 8) x.fillRect(i, 0, 1, 32); }), 4);
  mt('hanokw', canvas(32, 32, x => { x.fillStyle = '#efe6d2'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#6b4427'; x.fillRect(0, 0, 3, 32); x.fillRect(16, 0, 2, 32); x.fillRect(0, 0, 32, 3); x.fillRect(0, 26, 32, 2); x.fillStyle = '#d9c7a0'; x.fillRect(19, 6, 11, 18); x.strokeStyle = '#7a5231'; for (let i = 0; i < 4; i++) { x.fillStyle = '#7a5231'; x.fillRect(19 + i * 3, 6, 1, 18); x.fillRect(19, 6 + i * 5, 11, 1); } }), 4);
  mt('tileo', noiseTile(0xc4623a, 18, 16, (x) => { x.fillStyle = 'rgba(70,20,5,.32)'; for (let i = 0; i < 16; i += 4) x.fillRect(i, 0, 1, 16); x.fillStyle = 'rgba(255,200,150,.18)'; for (let i = 2; i < 16; i += 4) x.fillRect(i, 0, 1, 16); }), 2); mt('brickt', noiseTile(0xb5613f, 14, 16, (x) => { x.fillStyle = 'rgba(60,20,8,.28)'; for (let j = 0; j < 8; j++) x.fillRect(0, j * 2, 16, 1); }), 3);
  mt('diam', canvas(32, 32, x => { for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const d = abs((i % 16) - 8) + abs((j % 16) - 8); x.fillStyle = d < 3 ? '#c9806a' : d < 6 ? '#f0d5c4' : d == 8 ? '#d89a86' : '#f3e4d6'; x.fillRect(i, j, 1, 1); } }), 5);
  // 바닥
  mt('alley', noiseTile(0x9a958d, 9, 16, (x) => { x.fillStyle = 'rgba(0,0,0,.09)'; for (let j = 0; j < 4; j++) { x.fillRect(0, j * 4, 16, 1); x.fillRect((j % 2) * 4, j * 4, 1, 4); x.fillRect((j % 2) * 4 + 8, j * 4, 1, 4); } }));
  mt('road', noiseTile(0x565a60, 7)); mt('walk', noiseTile(0xb0a99e, 8, 16, (x) => { x.fillStyle = 'rgba(90,70,50,.22)'; for (let i = 0; i < 16; i += 8) { x.fillRect(i, 0, 1, 16); x.fillRect(0, i, 16, 1); } }));
  mt('plaza', noiseTile(0xc2bbae, 7, 16, (x) => { x.fillStyle = 'rgba(80,70,60,.2)'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16); })); mt('bed', noiseTile(0x5a7466, 12)); mt('grass', noiseTile(0x6b9a4e, 13)); mt('dirt', noiseTile(0x8f6d48, 16, 16, (x) => { x.fillStyle = '#6b9a48'; x.fillRect(0, 0, 16, 4); x.fillRect(3, 4, 3, 2); x.fillRect(10, 4, 4, 1); }));
  mt('pal', noiseTile(0xdcc9a2, 9)); mt('rock', noiseTile(0xa09c92, 18)); mt('creek', noiseTile(0x5fb3cf, 16)); MATS.mark = L({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 });
  // 빛나는 것
  MATS.glow = L({ color: 0xfff0c8, emissive: 0xffdf9a, emissiveIntensity: .3 }); MATS.neon = L({ color: 0x46d3ff, emissive: 0x2ec5ff, emissiveIntensity: .4 }); MATS.blue = L({ color: 0x1766c9, emissive: 0x1766c9, emissiveIntensity: .35 });
  signTex = ctex(signCanvas, false); MATS.sign = L({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0 });
  ledTex = new THREE.CanvasTexture(ledCanvas); ledTex.magFilter = THREE.NearestFilter; ledTex.minFilter = THREE.LinearFilter; ledTex.generateMipmaps = false; MATS.led = new THREE.MeshBasicMaterial({ map: ledTex });
  const S = (n, o) => { const t = windowTex(o); MATS['w_' + n] = L({ map: t.map, emissiveMap: t.em, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true }); REP['w_' + n] = t.rep; };
  S('cream', { wall: '#d9cdb6', frame: '#8f8470', glass: ['#53687a', '#5e7587', '#47596a'], k: 'win' }); S('grey', { wall: '#a9aeb4', frame: '#6d747c', glass: ['#48596a', '#546879', '#3c4a58'], k: 'win' });
  S('brick', { wall: '#a4543c', frame: '#e3d8c6', glass: ['#4e5f6d', '#5c6f7e'], k: 'win' }); S('brick2', { wall: '#c98d63', frame: '#7b5236', glass: ['#4e5f6d', '#637888'], k: 'win' }); S('mint', { wall: '#8fbfae', frame: '#e9efe9', glass: ['#48616a', '#587580'], k: 'win' });
  S('office', { wall: '#c3c8cc', frame: '#8a939b', glass: ['#3f5c77', '#4a6a87', '#38536c'], k: 'band' }); S('glass', { wall: '#6fa3c4', frame: '#4b7896', glass: ['#7fb6d6', '#6fa8ca', '#8cc3e0', '#639bbd'], k: 'curtain' }); S('glass2', { wall: '#7ab8b0', frame: '#4b8a86', glass: ['#86c9c0', '#74b9b2', '#98d6cd'], k: 'curtain' });
  S('dark', { wall: '#39444f', frame: '#222b34', glass: ['#465666', '#3c4a59', '#51637a'], k: 'curtain' }); S('apt', { wall: '#e8e6df', frame: '#9aa2a8', glass: ['#6f8798', '#7d95a6', '#5f7686'], k: 'apt' }); S('apt2', { wall: '#d6dbe0', frame: '#8f9aa5', glass: ['#64809a', '#7690a8'], k: 'apt' });
  S('ven', { wall: '#f7f1e6', frame: '#fbf7ee', glass: ['#3f5663', '#4a6472', '#35495a'], k: 'ven', lit: .5 }); S('arc', { wall: '#efe7d6', frame: '#cfc4ad', glass: ['#4a4640', '#57524a', '#3f3b36'], k: 'arc', lit: .7 }); S('house', { wall: '#f6f4ef', frame: '#ffffff', glass: ['#5f7f92', '#6d8b9c'], k: 'win' }); S('gold', { wall: '#c9973c', frame: '#8f6420', glass: ['#dba94a', '#cf9b3c', '#e8bb60', '#b9852f'], k: 'curtain' }); S('sky', { wall: '#b9d3e4', frame: '#8fb0c6', glass: ['#c3dcec', '#b1cee1', '#d2e6f2'], k: 'curtain', lit: .5 });
  MATS.ladder = new THREE.MeshLambertMaterial({ map: ctex(canvas(16, 16, x => { x.fillStyle = '#f5c518'; for (const y of [2, 10]) x.fillRect(0, y, 16, 3); x.fillStyle = '#c99c0c'; for (const y of [5, 13]) x.fillRect(0, y, 16, 1); })), alphaTest: .5, side: THREE.DoubleSide, emissive: 0x7a5f00, emissiveIntensity: .35 });
  // 1층 상가
  const lit = [], sh = (night) => canvas(64, 32, x => {
    x.fillStyle = night ? '#000' : '#8b8f94'; x.fillRect(0, 0, 64, 32);
    for (let i = 0; i < 4; i++) { const X = i * 16, g = ['#7fa2b5', '#e9c98e', '#93a9a0', '#d8b6a0'][i], nl = ['#ffe2a8', '#fff2d2', '#ffcf80', '#e8f3ff'][i]; x.fillStyle = night ? nl : g; x.fillRect(X + 1, 5, 14, i % 2 ? 26 : 20); if (!night) { x.fillStyle = '#4a4f55'; x.fillRect(X, 0, 16, 4); x.fillRect(X, 0, 1, 32); x.fillRect(X + (i % 2 ? 8 : 6), 5, 1, 26); x.fillStyle = ['#c8402f', '#2f6fb0', '#e0a92e', '#3f8f5a'][i]; x.fillRect(X, 1, 16, 3); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(X + 3, 8, 3, 6); } else { x.fillStyle = '#4a3a20'; x.fillRect(X + 7, 5, 1, 26); } }
  });
  MATS.shop = L({ map: ctex(sh(0)), emissiveMap: ctex(sh(1)), emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true });
}
const glowMats = () => Object.keys(MATS).filter(k => k.startsWith('w_') || k == 'shop' || k == 'sign').map(k => MATS[k]);
let glowList;

const MESH = {};
function meshify() {
  for (const k in BATCH) { if (!BATCH[k] || !BATCH[k].i.length) continue; const nm = k.slice(2), m = new THREE.Mesh(BATCH[k].geo(), MATS[nm]); m.castShadow = !/^(alley|road|walk|plaza|bed|grass|pal|creek|mark|led|hill|rockw)$/.test(nm); m.receiveShadow = nm != 'led' && nm != 'ladder'; m.matrixAutoUpdate = false; m.frustumCulled = /[WME]/.test(k[0]); scene.add(m); MESH[k] = m; BATCH[k] = null; }
}
function setRegion(r) { G.reg = r; for (const k in MESH) if (k[0] != 'H') MESH[k].visible = k[0] == r || r == 'V' && /[WME]/.test(k[0]); water.visible = r == 'S'; sea.visible = r == 'B'; lagoon.visible = r == 'V'; showHQ(); }
// 본사 건물: hq 0(땅속)~1(다 솟음)
function showHQ() { const y = -(1 - (G.hq || 0)) * 74; for (const k in MESH) if (k[0] == 'H') { MESH[k].visible = G.reg == 'S' && G.hq > 0; MESH[k].matrix.makeTranslation(0, y, 0); MESH[k].matrixWorldNeedsUpdate = true; } }
function initRender(cv) {
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xbfd9ea, 90, FAR); camera = new THREE.PerspectiveCamera(62, 1, .2, 900);
  hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a7f70, .6); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, .8); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); const s = sun.shadow.camera; s.left = s.bottom = -42; s.right = s.top = 42; s.near = 10; s.far = 260; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
  makeMaterials(); buildWorld();
  meshify();
  glowList = glowMats();
  // 한강 물
  const wt = ctex(noiseTile(0x4f94b8, 10, 32, (x) => { for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(215,240,255,${.12 + R() * .22})`; x.fillRect(floor(R() * 32), floor(R() * 32), 2 + floor(R() * 5), 1); } })); wt.repeat.set(1, 1);
  const wg = new THREE.PlaneGeometry(1500, 58); wg.rotateX(-PI / 2); { const u = wg.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 1500 / 10, u.getY(i) * 5.8); }
  water = new THREE.Mesh(wg, L({ map: wt, transparent: true, opacity: .88 })); water.position.set(0, -1.2, 64); water.receiveShadow = true; scene.add(water);
  { const g = new THREE.PlaneGeometry(1600, 700); g.rotateX(-PI / 2); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 160, u.getY(i) * 70); sea = new THREE.Mesh(g, water.material); sea.position.set(0, -1.2, 956); sea.receiveShadow = true; scene.add(sea);
    const g2 = new THREE.PlaneGeometry(2200, 2200); g2.rotateX(-PI / 2); const v = g2.attributes.uv; for (let i = 0; i < 4; i++) v.setXY(i, v.getX(i) * 220, v.getY(i) * 220); lagoon = new THREE.Mesh(g2, L({ map: wt, transparent: true, opacity: .9, color: 0xa6e6d2 })); lagoon.position.set(-220, -1.2, 400); lagoon.receiveShadow = true; scene.add(lagoon); }
  // 가로등 빛웅덩이
  const pb = new Batch(); for (const [x, z] of lamps) { const r = 4.2; pb.quad([x - r, .05, z + r], [x + r, .05, z + r], [x + r, .05, z - r], [x - r, .05, z - r], [0, 1, 0], 0, 0, 1, 1, W3); }
  const pt = new THREE.CanvasTexture(canvas(32, 32, x => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const d = max(abs(i - 7.5), abs(j - 7.5)) * .6 + hypot(i - 7.5, j - 7.5) * .4; const a = max(0, 1 - d / 8) ** 1.6; x.fillStyle = `rgba(255,205,120,${a})`; x.fillRect(i * 2, j * 2, 2, 2); } })); pt.magFilter = THREE.NearestFilter;
  poolMat = new THREE.MeshBasicMaterial({ map: pt, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); const pm = new THREE.Mesh(pb.geo(), poolMat); pm.frustumCulled = false; scene.add(pm);
  // 하늘
  sky = new THREE.Mesh(new THREE.SphereGeometry(700, 16, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){float t=floor(pow(clamp(p.y*1.5+.06,0.,1.),.7)*22.)/22.;gl_FragColor=vec4(mix(b,a,t),1.);}' })); sky.renderOrder = -10; scene.add(sky);
  const q = (s, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: c, fog: false, transparent: true, depthWrite: false })); m.renderOrder = -9; scene.add(m); return m; }; sunQ = q(58, 0xfff3c0); moonQ = q(36, 0xe8eefc);
  { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 260; i++) { const a = R() * TAU, e = .08 + R() * 1.3; p.push(cos(a) * cos(e) * 650, sin(e) * 650, sin(a) * cos(e) * 650); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); stars.renderOrder = -9; scene.add(stars); }
  { const b = new Batch(); for (let i = 0; i < 26; i++) { const x = rr(-420, 420), z = rr(-420, 420), y = rr(120, 165); for (let j = 0; j < 4; j++) { const w = rr(16, 40), d = rr(14, 30), X = x + rr(-20, 20), Z = z + rr(-14, 14), h = rr(4, 8); BATCH['S:cl'] = b; box(X - w / 2, y, Z - d / 2, X + w / 2, y + h, Z + d / 2, { s: 'cl', nc: 1, bot: 1 }); } } delete BATCH['S:cl']; clouds = new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, fog: false, vertexColors: true })); clouds.frustumCulled = false; scene.add(clouds); }
  // 송출 지점 빛기둥
  const bc = new THREE.CanvasTexture(canvas(4, 64, (x) => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(60,230,255,0)'); g.addColorStop(1, 'rgba(90,240,255,.85)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); }));
  const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0); const bm = new THREE.MeshBasicMaterial({ map: bc, transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false });
  beacon = new THREE.Mesh(bg, [bm, bm, new THREE.MeshBasicMaterial({ visible: false }), new THREE.MeshBasicMaterial({ visible: false }), bm, bm]); beacon.visible = false; scene.add(beacon);
  initCubes(); setTime(.2); drawMiniBase(); setRegion('S');
}
// ── 하루의 빛: 0 새벽 → .1~.45 낮 → .58 노을 → .7~.95 밤
const SKY = [[0, 0x6f8fc4, 0xf6b48a, 0xffc79a, .66, .6, .4], [.06, 0x4f9fe0, 0xcfe6f2, 0xfff1d8, .8, .62, 0], [.46, 0x3f93de, 0xcbe5f3, 0xffffff, .82, .62, 0], [.57, 0x5b78c0, 0xffb070, 0xffb163, .84, .58, .3], [.65, 0x3a3f7c, 0xe0705f, 0xff8a5c, .55, .54, .8], [.73, 0x101a3c, 0x35406e, 0x9db4ff, .38, .56, 1], [.95, 0x0d1634, 0x2d3a68, 0x9db4ff, .38, .56, 1], [1, 0x6f8fc4, 0xf6b48a, 0xffc79a, .66, .6, .4]];
const cA = new THREE.Color(), cB = new THREE.Color(); let night = 0;
function setTime(t) {
  let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < t) i++; const a = SKY[i], b = SKY[i + 1], f = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), m = (k, o) => o.set(a[k]).lerp(cB.set(b[k]), f);
  m(1, sky.material.uniforms.a.value); m(2, sky.material.uniforms.b.value); scene.fog.color.copy(sky.material.uniforms.b.value); m(3, sun.color); sun.intensity = lerp(a[4], b[4], f); hemi.intensity = lerp(a[5], b[5], f); night = lerp(a[6], b[6], f);
  hemi.color.set(0xdfeeff).lerp(cA.set(0x7f95e6), night); hemi.groundColor.set(0x8a7f70).lerp(cA.set(0x45406a), night);
  for (const m of glowList) m.emissiveIntensity = (m === MATS.sign ? .85 : m === MATS.shop ? .55 : .72) * night; MATS.glow.emissiveIntensity = .2 + night; MATS.neon.emissiveIntensity = .4 + night; poolMat.opacity = night * .55; stars.material.opacity = max(0, night * 1.4 - .5);
  clouds.material.color.copy(sky.material.uniforms.b.value).lerp(cA.set(0xffffff), .7 - night * .6); clouds.material.opacity = .82 - night * .45; water.material.color.setScalar(1).lerp(cA.set(0x6f86c8), night); lagoon.material.color.set(0xa6e6d2).lerp(cA.set(0x5f7fc0), night);
}

// ───────────────────────── 움직이는 네모들 (한 번에 그리기) ─────────────────────────
const MAXC = 5200; let cubeMesh, cM, cC, cS, cG, cn = 0; const ROWS = 128;
function initCubes() {
  const g = new THREE.BoxGeometry(1, 1, 1), uv = g.attributes.uv, tile = [1, 1, 3, 3, 0, 2]; for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setX(i, (tile[f] + .02 + uv.getX(i) * .96) / 4); uv.setY(i, .02 + uv.getY(i) * .96); }
  cS = new Float32Array(MAXC); cG = new Float32Array(MAXC); g.setAttribute('aSkin', new THREE.InstancedBufferAttribute(cS, 1).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aGlow', new THREE.InstancedBufferAttribute(cG, 1).setUsage(THREE.DynamicDrawUsage));
  const t = new THREE.CanvasTexture(skinCanvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; const m = L({ map: t });
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute float aSkin,aGlow;varying float vGlow;\n' + s.vertexShader.replace('#include <uv_vertex>', `vUv=vec2(uv.x,1.-(aSkin+1.-uv.y)/${ROWS}.);vGlow=aGlow;`);
    s.fragmentShader = 'varying float vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vGlow;');
  };
  cubeMesh = new THREE.InstancedMesh(g, m, MAXC); cM = cubeMesh.instanceMatrix.array; cubeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); cC = new Float32Array(MAXC * 3).fill(1); cubeMesh.instanceColor = new THREE.InstancedBufferAttribute(cC, 3).setUsage(THREE.DynamicDrawUsage); cubeMesh.castShadow = cubeMesh.receiveShadow = true; cubeMesh.frustumCulled = false; scene.add(cubeMesh);
}
// 기준틀 b: 3×3 회전 + 위치
const b = new Float64Array(12);
function base(x, y, z, yaw, pitch = 0, roll = 0, piv = 0, sc = 1) {
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
  b[0] = (cy * cr + sy * sp * sr) * sc; b[1] = cp * sr * sc; b[2] = (-sy * cr + cy * sp * sr) * sc; b[3] = (-cy * sr + sy * sp * cr) * sc; b[4] = cp * cr * sc; b[5] = (sy * sr + cy * sp * cr) * sc; b[6] = sy * cp * sc; b[7] = -sp * sc; b[8] = cy * cp * sc;
  b[9] = x - b[3] * piv; b[10] = y + piv * sc - b[4] * piv; b[11] = z - b[5] * piv;
}
// 관절(px,py,pz)에서 rx,rz만큼 돌고 (ox,oy,oz)만큼 떨어진 상자
function cube(px, py, pz, rx, rz, ox, oy, oz, sx, sy, sz, skin = 0, r = 1, g = 1, bb = 1, glow = 0) {
  if (cn >= MAXC) return; const a = cos(rx), s = sin(rx), c = cos(rz), d = sin(rz), r0 = c, r1 = a * d, r2 = s * d, r3 = -d, r4 = a * c, r5 = s * c, r7 = -s, r8 = a;
  const x = px + r0 * ox + r3 * oy, y = py + r1 * ox + r4 * oy + r7 * oz, z = pz + r2 * ox + r5 * oy + r8 * oz, k = cn * 16;
  cM[k] = (b[0] * r0 + b[3] * r1 + b[6] * r2) * sx; cM[k + 1] = (b[1] * r0 + b[4] * r1 + b[7] * r2) * sx; cM[k + 2] = (b[2] * r0 + b[5] * r1 + b[8] * r2) * sx; cM[k + 3] = 0;
  cM[k + 4] = (b[0] * r3 + b[3] * r4 + b[6] * r5) * sy; cM[k + 5] = (b[1] * r3 + b[4] * r4 + b[7] * r5) * sy; cM[k + 6] = (b[2] * r3 + b[5] * r4 + b[8] * r5) * sy; cM[k + 7] = 0;
  cM[k + 8] = (b[3] * r7 + b[6] * r8) * sz; cM[k + 9] = (b[4] * r7 + b[7] * r8) * sz; cM[k + 10] = (b[5] * r7 + b[8] * r8) * sz; cM[k + 11] = 0;
  cM[k + 12] = b[9] + b[0] * x + b[3] * y + b[6] * z; cM[k + 13] = b[10] + b[1] * x + b[4] * y + b[7] * z; cM[k + 14] = b[11] + b[2] * x + b[5] * y + b[8] * z; cM[k + 15] = 1;
  cS[cn] = skin; cG[cn] = glow; cC[cn * 3] = r; cC[cn * 3 + 1] = g; cC[cn * 3 + 2] = bb; cn++;
}
const cb = (x, y, z, sx, sy, sz, c, glow = 0, skin = 0) => cube(x, y, z, 0, 0, 0, 0, 0, sx, sy, sz, skin, c[0], c[1], c[2], glow);   // 회전 없는 상자(중심)

// ── 스킨: [앞|옆|뒤|위] 16×16 픽셀
let skinCanvas; const skinRow = {}; let nrow = 0;
function drawSkins() {
  skinCanvas = canvas(64, 16 * ROWS, () => { }); const x = skinCanvas.getContext('2d');
  const row = (name, f) => { const y = nrow * 16; skinRow[name] = nrow++; x.save(); x.translate(0, y); x.beginPath(); x.rect(0, 0, 64, 16); x.clip(); f((c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }); x.restore(); };
  row('white', p => p('#fff', 0, 0, 64, 16));
  const head = (name, o) => row(name, p => {
    const s = o.skin || '#f0c39c', h = o.hair || '#241b18', d = o.sd || '#dba67e'; p(s, 0, 0, 64, 16); p(h, 48, 0, 16, 16);
    p(h, 16, 0, 16, o.long ? 14 : 7); p(h, 16, 7, o.long ? 10 : 4, o.long ? 8 : 3); p(h, 32, 0, 16, o.long ? 16 : 11); p(d, 23, 8, 2, 3);  // 옆·뒤·귀
    p(h, 0, 0, 16, 4); if (o.cut == 1) { p(h, 0, 4, 16, 2); p(h, 0, 6, 2, 3); p(h, 14, 6, 2, 3); } else if (o.cut == 2) { p(h, 0, 4, 9, 2); p(h, 0, 6, 3, 1); p(h, 14, 4, 2, 4); } else if (o.cut == 3) { p(h, 0, 4, 2, 12); p(h, 14, 4, 2, 12); p(h, 2, 4, 12, 1); } else if (o.cut == 4) { p(s, 0, 2, 16, 2); p(h, 0, 0, 16, 2); } else { p(h, 0, 4, 2, 3); p(h, 14, 4, 2, 3); p(h, 5, 4, 4, 1); }
    const ey = 8, ec = o.eye || '#2a1c14'; p('#fff', 3, ey, 3, 2); p('#fff', 10, ey, 3, 2); p(ec, 4, ey, 2, 2); p(ec, 10, ey, 2, 2); p(h, 3, ey - 2, 3, 1); p(h, 10, ey - 2, 3, 1); p(d, 7, 10, 2, 1); p('#e79a86', 2, 11, 2, 1); p('#e79a86', 12, 11, 2, 1); p(o.lip || '#a3543f', 6, 13, 4, 1);
    if (o.angry) { p(h, 5, ey - 1, 1, 1); p(h, 10, ey - 1, 1, 1); p('#fff', 6, 12, 4, 1); }
    if (o.beard) { p(h, 3, 12, 10, 1); p(h, 4, 14, 8, 2); p(h, 3, 13, 2, 3); p(h, 11, 13, 2, 3); }
    if (o.shade) { p('#0b0b10', 1, ey - 1, 6, 3); p('#0b0b10', 9, ey - 1, 6, 3); p('#0b0b10', 7, ey - 1, 2, 1); p('#4d5a70', 2, ey - 1, 2, 1); p('#4d5a70', 10, ey - 1, 2, 1); p('#0b0b10', 24, ey - 1, 8, 1); }
    if (o.glass) { p('#222', 2, ey - 1, 5, 1); p('#222', 9, ey - 1, 5, 1); p('#222', 2, ey + 2, 5, 1); p('#222', 9, ey + 2, 5, 1); p('#222', 7, ey, 2, 1); p('#222', 2, ey, 1, 2); p('#222', 13, ey, 1, 2); }
    if (o.mask) { p(o.mask, 1, 10, 14, 5); p(o.mask, 24, 10, 8, 4); }
    if (o.helm) { p(o.helm, 0, 0, 64, 6); p(o.helm, 16, 0, 32, 13); p(o.helm, 0, 0, 2, 14); p(o.helm, 14, 0, 2, 14); p('#fff', 7, 0, 2, 5); p(o.vis || '#26313f', 2, 6, 12, 5); p('#7f93ab', 3, 7, 4, 1); if (o.full) p(o.helm, 2, 11, 12, 5); }
  });
  head('hero', { hair: '#1f1a24', cut: 2, eye: '#1b3a5c' }); head('c0', { hair: '#2a201c', cut: 0 }); head('c1', { hair: '#3a2a20', cut: 3, long: 1, lip: '#c4453f' }); head('c2', { hair: '#8d8d8d', cut: 4, glass: 1 }); head('c3', { hair: '#5a3a22', cut: 1 }); head('c4', { hair: '#141414', cut: 4, beard: 1 }); head('c5', { hair: '#b0532d', cut: 3, long: 1, lip: '#c4453f' }); head('c6', { hair: '#d9d9d9', cut: 1, glass: 1 }); head('c7', { hair: '#241b18', cut: 1, glass: 1 });
  head('rider', { helm: '#19a7a0', full: 1 }); head('bounty', { hair: '#101010', cut: 1, mask: '#22252b', angry: 1 }); head('emp', { hair: '#1c1c22', cut: 0 }); head('mgr', { hair: '#2a2430', cut: 2, glass: 1, lip: '#8d3f3f' }); head('gond', { hair: '#3a2a20', cut: 4, beard: 1 }); head('masq', { skin: '#f6f1e4', sd: '#e2d9c4', hair: '#15131a', cut: 2, eye: '#0b0b10', lip: '#c8161d' }); head('jojo', { hair: '#6b3f28', cut: 3, long: 1, lip: '#d0524c' }); head('yejin', { hair: '#17131a', cut: 3, long: 1, lip: '#d8656a', eye: '#2a1c14' }); head('bu', { hair: '#1d1a1c', cut: 4, eye: '#2a1c14' }); head('swat', { helm: '#4a2597', vis: '#cdbcf5' }); head('agent', { hair: '#0c0c10', cut: 2, shade: 1 }); head('fbi', { hair: '#17191f', cut: 0, shade: 1, lip: '#8d4a3c' });
  head('p1', { hair: '#5a3a22', cut: 1, eye: '#2a1c14' }); head('p2', { hair: '#17131a', cut: 3, long: 1, lip: '#d8656a' }); head('p3', { hair: '#8a5a2e', cut: 0, eye: '#2f5a3c' }); head('p4', { hair: '#3a2440', cut: 3, long: 1, lip: '#c4457a' });
  const torso = (name, c, o = {}) => row(name, p => { p(c, 0, 0, 64, 16); p('rgba(0,0,0,.14)', 0, 14, 48, 2); p('rgba(0,0,0,.1)', 16, 0, 16, 16);
    if (o.shirt) { p(o.shirt, 5, 0, 6, 9); p(o.tie || c, 7, 0, 2, 9); p('rgba(0,0,0,.35)', 7, 9, 1, 7); } if (o.stripe) for (let i = 2; i < 16; i += 4) p(o.stripe, 0, i, 48, 2); if (o.zip) { p(o.zip, 7, 0, 2, 16); } if (o.puff) for (let i = 3; i < 16; i += 4) p('rgba(0,0,0,.22)', 0, i, 48, 1);
    if (o.vest) { p(o.vest, 0, 2, 48, 11); p('#fff', 5, 4, 6, 6); p(o.vest, 6, 5, 4, 4); p('#fff', 7, 6, 2, 2); p('#fff', 36, 3, 8, 8); p(o.vest, 37, 4, 6, 6); p('#fff', 39, 6, 2, 2); } if (o.bag) { p(o.bag, 2, 0, 2, 16); p(o.bag, 12, 0, 2, 16); } if (o.hood) { p('rgba(0,0,0,.16)', 3, 10, 10, 5); p('#fff', 5, 1, 1, 5); p('#fff', 10, 1, 1, 5); p('rgba(0,0,0,.16)', 34, 0, 12, 6); } if (o.pocket) { p('rgba(0,0,0,.3)', 2, 9, 4, 4); p('rgba(0,0,0,.3)', 10, 9, 4, 4); p('rgba(0,0,0,.3)', 2, 3, 4, 3); } });
  torso('t_hero', '#f5c518', { hood: 1, bag: '#26355c' }); for (const [i, c] of ['#3fa9f5', '#e8483f', '#3fb56b', '#a77bf0'].entries()) torso('t_p' + (i + 1), c, { hood: 1, bag: '#26355c' }); torso('t0', '#3f6fb5', {}); torso('t1', '#c94f4f', { stripe: '#e9e2d6' }); torso('t2', '#e8e4da', { zip: '#8d8779' }); torso('t3', '#2f3640', { puff: 1 }); torso('t4', '#4f8a5b', { hood: 1 }); torso('t5', '#d87fa0', {}); torso('t6', '#8a6b4d', { shirt: '#efe9dd', tie: '#7a2f2f' }); torso('t7', '#6b5aa0', { stripe: '#4c3f7d' });
  torso('t_rider', '#19a7a0', { zip: '#0d5b57', bag: '#f3f3f3' }); torso('t_bounty', '#3b2c25', { pocket: 1, zip: '#c9a24a' }); torso('t_emp', '#6a35cf', { vest: '#5b2bb5' }); torso('t_mgr', '#3a2566', { shirt: '#fff', tie: '#9b6bff' }); torso('t_gond', '#f4f4f4', { stripe: '#24407a' }); torso('t_masq', '#2a1838', { zip: '#d9b04a' }); torso('t_jojo', '#f08a7a', { shirt: '#fff6ea', tie: '#fff6ea' }); torso('t_yejin', '#7cc4ee', { hood: 1 }); torso('t_bu', '#2f4a6b', { zip: '#e8e4da' }); torso('t_swat', '#4a2597', { vest: '#36207a' }); torso('t_agent', '#15151b', { shirt: '#fff', tie: '#15151b' }); row('t_fbi', p => { p('#1b2440', 0, 0, 64, 16); p('#121829', 0, 2, 48, 11); p('rgba(0,0,0,.2)', 0, 14, 48, 2); for (const o of [0, 32]) for (const [a, b_, w, h] of [[2, 5, 1, 5], [3, 5, 2, 1], [3, 7, 1, 1], [6, 5, 1, 5], [7, 5, 2, 1], [7, 7, 2, 1], [7, 9, 2, 1], [9, 6, 1, 1], [9, 8, 1, 1], [12, 5, 1, 5]]) p('#ffd23f', o + a, b_, w, h); });
  const arm = (name, c, len = 11, skin = '#f0c39c') => row(name, p => { p(skin, 0, 0, 64, 16); p(c, 0, 0, 48, len); p(c, 48, 0, 16, 16); p('rgba(0,0,0,.18)', 0, len - 1, 48, 1); });
  arm('a_hero', '#f5c518', 12); for (const [i, c] of ['#3fa9f5', '#e8483f', '#3fb56b', '#a77bf0'].entries()) arm('a_p' + (i + 1), c, 12); arm('a0', '#3f6fb5', 6); arm('a1', '#c94f4f', 11); arm('a2', '#e8e4da', 12); arm('a3', '#2f3640', 12); arm('a4', '#4f8a5b', 12); arm('a5', '#d87fa0', 5); arm('a6', '#8a6b4d', 12); arm('a7', '#6b5aa0', 11); arm('a_rider', '#19a7a0', 12, '#26282c'); arm('a_bounty', '#3b2c25', 12, '#26282c'); arm('a_emp', '#6a35cf', 9); arm('a_mgr', '#3a2566', 13); arm('a_gond', '#f4f4f4', 7); arm('a_masq', '#2a1838', 13); arm('a_jojo', '#f08a7a', 11); arm('a_yejin', '#7cc4ee', 12); arm('a_bu', '#2f4a6b', 11); arm('a_swat', '#4a2597', 12, '#15171b'); arm('a_agent', '#15151b', 13); arm('a_fbi', '#1b2440', 12, '#15171b');
  const leg = (name, c, shoe) => row(name, p => { p(c, 0, 0, 64, 16); p('rgba(0,0,0,.2)', 0, 11, 48, 1); p(shoe, 0, 12, 48, 4); p('rgba(255,255,255,.35)', 0, 15, 48, 1); });
  leg('l_hero', '#3a5a94', '#f4f4f4'); leg('l0', '#2f3d5c', '#e8e8e8'); leg('l1', '#4a4038', '#2a2320'); leg('l2', '#8a8f96', '#c24a3a'); leg('l3', '#26282e', '#111'); leg('l_beige', '#d8c39a', '#7a4a28'); leg('l_navy', '#1d2a48', '#0e0e12'); leg('l_swat', '#2b303a', '#0f1013');
  heroFaceCanvas = canvas(16, 16, x => x.drawImage(skinCanvas, 0, skinRow.hero * 16, 16, 16, 0, 0, 16, 16));
}
