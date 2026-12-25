// ───────────────────────── 서울과 부산 (1칸 = 2m, x→동쪽, z→남쪽). 서울 z<224, 부산 z>440 ─────────────────────────
const CS = 2, GW = 440, GH = 482, X0 = -640, Z0 = -224, NC = GW * GH, VOID = 255;
const G_ = { type: new Uint8Array(NC), h: new Int8Array(NC), own: new Uint8Array(NC), br: new Uint8Array(NC), nav: new Uint8Array(NC) };
const T = { ALLEY: 0, ROAD: 1, WALK: 2, PLAZA: 3, BED: 4, GRASS: 5, PAL: 6, ROCK: 7, DECK: 8, CREEK: 9, STONE: 10 };
const cx_ = x => floor((x - X0) / CS), cz_ = z => floor((z - Z0) / CS);
const cellAt = (x, z) => { const a = cx_(x), b = cz_(z); return a < 0 || b < 0 || a >= GW || b >= GH ? -1 : b * GW + a; };
function area(x0, z0, x1, z1, f) {
  const a = max(0, cx_(x0)), b = min(GW, ceil((x1 - X0) / CS)), c = max(0, cz_(z0)), d = min(GH, ceil((z1 - Z0) / CS));
  for (let j = c; j < d; j++) for (let i = a; i < b; i++) f(j * GW + i, X0 + i * CS + 1, Z0 + j * CS + 1);
}
const paint = (x0, z0, x1, z1, t, own = 1) => area(x0, z0, x1, z1, k => { G_.type[k] = t; G_.own[k] = own; });
const isFree = (x0, z0, x1, z1) => { let ok = true; area(x0, z0, x1, z1, k => { if (G_.own[k] || G_.h[k]) ok = false; }); return ok; };

// 충돌 상자 + 공간 해시
const HS = 8, HX = 110, HZ = 121, hash = Array.from({ length: HX * HZ }, () => []), cols = [];
function addCol(x0, y0, z0, x1, y1, z1, tag) {
  const c = { x0, y0, z0, x1, y1, z1, tag };
  const a = clamp(floor((x0 - X0) / HS), 0, HX - 1), b = clamp(floor((x1 - X0) / HS), 0, HX - 1), d = clamp(floor((z0 - Z0) / HS), 0, HZ - 1), e = clamp(floor((z1 - Z0) / HS), 0, HZ - 1);
  for (let j = d; j <= e; j++) for (let i = a; i <= b; i++) hash[j * HX + i].push(c);
  if (!tag) cols.push(c); return c;
}
function reCol(c) { const a = clamp(floor((c.x0 - X0) / HS), 0, HX - 1), b = clamp(floor((c.x1 - X0) / HS), 0, HX - 1), d = clamp(floor((c.z0 - Z0) / HS), 0, HZ - 1), e = clamp(floor((c.z1 - Z0) / HS), 0, HZ - 1); for (let j = d; j <= e; j++) for (let i = a; i <= b; i++) hash[j * HX + i].push(c); }
function delCol(c) { for (const h of hash) { const i = h.indexOf(c); if (i >= 0) h.splice(i, 1); } }

// 상자 하나 그리기. o: {s:옆면, t:윗면, c:색, tc:윗면색, rep, nc:충돌없음, lo:아래 어둡게, bot:밑면}
function box(x0, y0, z0, x1, y1, z1, o) {
  const s = o.s || 'paint', t = o.t || s, c = o.c || W3, tc = o.tc || (o.t ? W3 : c), rs = o.rep || REP[s] || 2, rt = REP[t] || 2, lo = o.lo || 1, u = o.u || 0;
  const b = bat(s), v0 = (y0 + (o.v || 0)) / rs, v1 = (y1 + (o.v || 0)) / rs, w = (x1 - x0) / rs, d = (z1 - z0) / rs;
  b.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], u, v0, u + w, v1, c, lo);
  b.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], u, v0, u + w, v1, c, lo);
  b.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], u, v0, u + d, v1, c, lo);
  b.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], u, v0, u + d, v1, c, lo);
  bat(t).quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], x0 / rt, -z1 / rt, x1 / rt, -z0 / rt, tc);
  if (o.bot) b.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], 0, 0, w, d, c.map(v => v * .6));
  if (!o.nc) addCol(x0, y0, z0, x1, y1, z1);
}
const B = (x, y, z, w, h, d, o) => box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, o);
const REP = { shop: 8, stonew: 4, tile: 2, sign: 1 };

// 벽면에 붙는 판(간판·전단·전광판). face 0:+z 1:-z 2:+x 3:-x
function wall(face, bx, off, y, w, h, uv, mat, dep = .18, back = C(0x22252b)) {
  const [x0, z0, x1, z1] = bx, m = bat(mat); let a, b, c, d, n;
  if (face < 2) {
    const cx = (x0 + x1) / 2 + off, l = cx - w / 2, r = cx + w / 2, z = face ? z0 : z1, s = face ? -1 : 1, Z = z + s * dep;
    box(l, y, min(z, Z), r, y + h, max(z, Z), { c: back, nc: 1 }); const q = Z + s * .02; n = [0, 0, s];
    if (!face) { a = [l, y, q]; b = [r, y, q]; c = [r, y + h, q]; d = [l, y + h, q]; } else { a = [r, y, q]; b = [l, y, q]; c = [l, y + h, q]; d = [r, y + h, q]; }
  } else {
    const cz = (z0 + z1) / 2 + off, l = cz - w / 2, r = cz + w / 2, x = face == 2 ? x1 : x0, s = face == 2 ? 1 : -1, X = x + s * dep;
    box(min(x, X), y, l, max(x, X), y + h, r, { c: back, nc: 1 }); const q = X + s * .02; n = [s, 0, 0];
    if (face == 2) { a = [q, y, r]; b = [q, y, l]; c = [q, y + h, l]; d = [q, y + h, r]; } else { a = [q, y, l]; b = [q, y, r]; c = [q, y + h, r]; d = [q, y + h, l]; }
  }
  m.quad(a, b, c, d, n, ...uv, W3);
}
// 돌출 세로 간판(양면)
function vsign(face, bx, off, y, i) {
  const [x0, z0, x1, z1] = bx, h = 4.6, w = 1.15, uv = uvV(i), m = bat('sign');
  if (face < 2) {
    const s = face ? -1 : 1, z = (face ? z0 : z1) + s * .25, Z = z + s * w, x = (x0 + x1) / 2 + off, a = min(z, Z), b = max(z, Z);
    box(x - .12, y, a, x + .12, y + h, b, { c: C(0x30343c), nc: 1 });
    m.quad([x + .14, y, b], [x + .14, y, a], [x + .14, y + h, a], [x + .14, y + h, b], [1, 0, 0], ...uv, W3); m.quad([x - .14, y, a], [x - .14, y, b], [x - .14, y + h, b], [x - .14, y + h, a], [-1, 0, 0], ...uv, W3);
  } else {
    const s = face == 2 ? 1 : -1, x = (face == 2 ? x1 : x0) + s * .25, X = x + s * w, z = (z0 + z1) / 2 + off, a = min(x, X), b = max(x, X);
    box(a, y, z - .12, b, y + h, z + .12, { c: C(0x30343c), nc: 1 });
    m.quad([a, y, z + .14], [b, y, z + .14], [b, y + h, z + .14], [a, y + h, z + .14], [0, 0, 1], ...uv, W3); m.quad([b, y, z - .14], [a, y, z - .14], [a, y + h, z - .14], [b, y + h, z - .14], [0, 0, -1], ...uv, W3);
  }
}

const VR = [-212, -140, -40, 20, 124, 188], HR = [-148, -96, -50, 28, 100, 156, 208], BR = [-140, -40, 124, 188];
const DIST = {
  hongdae: { L: [10, 14], h: [8, 17], st: ['brick', 'mint', 'cream', 'brick2'], sg: .95, led: 0 },
  jongno: { L: [14, 20], h: [14, 34], st: ['cream', 'office', 'grey', 'brick2'], sg: .8, led: .3 },
  hanok: { L: [12, 16], h: [4, 4], st: [], sg: 0, hanok: 1 },
  station: { L: [16, 24], h: [20, 44], st: ['office', 'grey', 'glass'], sg: .6, led: .3 },
  myeong: { L: [10, 14], h: [12, 26], st: ['cream', 'mint', 'grey', 'brick2', 'office'], sg: 1, led: .4 },
  itaewon: { L: [10, 14], h: [7, 14], st: ['brick', 'brick2', 'cream'], sg: .7, led: 0 },
  dongdae: { L: [14, 20], h: [14, 38], st: ['grey', 'office', 'glass', 'cream'], sg: .9, led: .35 },
  yeouido: { L: [18, 26], h: [34, 70], st: ['glass', 'dark', 'office'], sg: .3, led: .2 },
  apt: { L: [22, 30], h: [36, 54], st: ['apt', 'apt2'], sg: .2, apt: 1 },
  gangnam: { L: [16, 24], h: [30, 78], st: ['glass', 'dark', 'glass2', 'office'], sg: .6, led: .5 }
};
function distOf(x, z) {
  if (z < 34) {
    if (x < -140) return z < -50 ? 'hongdae' : 'itaewon';
    if (z < -96) return x > 20 && x < 124 ? 'hanok' : 'jongno';
    if (z < -50) return x > 124 ? 'dongdae' : 'jongno';
    return x < -40 ? 'station' : x < 20 ? 'myeong' : 'itaewon';
  }
  if (x < -140) return 'yeouido'; if (x < 20) return 'apt'; if (x < 188) return 'gangnam'; return 'apt';
}
const DNAME = { hongdae: '홍대', jongno: '종로', hanok: '북촌 한옥마을', station: '서울역', myeong: '명동', itaewon: '용산', dongdae: '동대문', yeouido: '여의도', apt: '한강변 아파트', gangnam: '강남' };
function placeName(x, z) {
  if (G.reg == 'V') return venName(x, z); if (G.reg == 'A') return '어느아파트 101동'; if (z > 436) return busanName(x, z); if (x < -240) return '김포공항'; if (abs(x - HQ.x) < 14 && abs(z - HQ.z) < 14 && G.co) return '잡았네모 본사';
  if (z > 36 && z < 92) return '한강'; if (hypot(x - 72, z + 11) < 40) return '남산'; if (z < -152 && x > -86 && x < 6) return '경복궁'; if (x > -60 && x < -20 && z < -100) return '광화문광장';
  if (z > 100 && x > 188) return '잠실'; if (x > 118 && z < -42) return '동대문'; if (x < -140 && z > -50 && z < 34) return '마포'; return DNAME[distOf(x, z)];
}

// 옥상·사다리·짚라인·전광판 목록. 노란색 = 타거나 오를 수 있는 것
const roofs = [], ladders = [], boards = [], YEL = C(0xf5c518);
const ZIPS = [{ a: [-176, 14.6, 37.4], b: [-176, 2.6, 93] }, { a: [156, 14.6, 90.6], b: [156, 2.6, 35] }, { a: [72, 13.2, 3.4], b: [72, 2.6, 93] }, { a: [50.5, 13.2, -4], b: [26.5, 2.6, -4] }];
function ladder(x, z, nx, nz, y0, y1, roof) {   // (x,z)=매달린 위치, n=벽 바깥쪽
  const wx = x - nx * .42, wz = z - nz * .42, m = bat('ladder'), H = y1 - y0 + .9, hw = .42, tx = abs(nz), tz = abs(nx), A = [wx - tx * hw, y0, wz - tz * hw], B_ = [wx + tx * hw, y0, wz + tz * hw], up = p => [p[0], p[1] + H, p[2]];
  m.quad(A, B_, up(B_), up(A), [nx, 0, nz], 0, 0, 1, H, W3); for (const s of [-1, 1]) B(wx + tx * hw * s, y0, wz + tz * hw * s, .1, H, .1, { c: YEL, nc: 1 });
  const l = { x, z, nx, nz, y0, y1, roof }; ladders.push(l); if (roof !== undefined) roofs[roof].lad = l; return l;
}
function zipTower(x, z, ld) { for (const a of [-1.6, 1.6]) for (const c of [-1.6, 1.6]) { B(x + a, 0, z + c, .22, 12.3, .22, { c: YEL, nc: 1 }); } for (let y = 3; y < 12; y += 3) { for (const s of [-1.6, 1.6]) { B(x, y, z + s, 3.2, .14, .14, { c: YEL, nc: 1 }); B(x + s, y, z, .14, .14, 3.2, { c: YEL, nc: 1 }); } }
  B(x, 12, z, 3.8, .3, 3.8, { s: 'wood', nc: 1, bot: 1 }); roofs.push({ x0: x - 1.9, x1: x + 1.9, z0: z - 1.9, z1: z + 1.9, y: 12.3 }); addCol(x - 1.9, 12, z - 1.9, x + 1.9, 12.3, z + 1.9).roof = roofs.length - 1; ladder(x + 2.4 * ld, z, ld, 0, 0, 12.3, roofs.length - 1); }
// 전광판: f 0:+z 1:-z 2:+x 3:-x 쪽을 봄
function board(x, y, z, w, h, f, o = {}) {
  const t = .5, dx = f < 2 ? w : t, dz = f < 2 ? t : w, m = bat('led'), q = t / 2 + .03; B(x, y, z, dx + (f < 2 ? .5 : 0), h + .5, dz + (f < 2 ? 0 : .5), { c: C(0x1b1e25), bot: 1 });
  const l = -w / 2, r = w / 2, a = y + .25, b_ = a + h; if (f < 2) { m.quad([x + l, a, z + q], [x + r, a, z + q], [x + r, b_, z + q], [x + l, b_, z + q], [0, 0, 1], 0, 0, 1, 1, W3); m.quad([x + r, a, z - q], [x + l, a, z - q], [x + l, b_, z - q], [x + r, b_, z - q], [0, 0, -1], 0, 0, 1, 1, W3); } else { m.quad([x + q, a, z + r], [x + q, a, z + l], [x + q, b_, z + l], [x + q, b_, z + r], [1, 0, 0], 0, 0, 1, 1, W3); m.quad([x - q, a, z + l], [x - q, a, z + r], [x - q, b_, z + r], [x - q, b_, z + l], [-1, 0, 0], 0, 0, 1, 1, W3); }
  const ry = o.ry === undefined ? 0 : o.ry; for (const s of [-1, 1]) { const pw = o.pw || .36, px = x + (f < 2 ? s * w * pw : 0), pz = z + (f < 2 ? 0 : s * w * pw); B(px, ry, pz, .35, y - ry, .35, { c: C(0x3c434d), nc: ry > 0 }); } boards.push({ x, y, z, w, h, f, ry, hi: o.hi, off: 0, reg: REGN });
}
function placeRoofThings(from = 0) {
  const { nav, h, type } = G_, ok = (x, z) => { const k = cellAt(x, z); return k >= 0 && !nav[k] && !h[k]; };
  roofs.forEach((r, i) => {   // 사다리
    if (i < from || r.lad || r.y > 27.5 || r.nol) return; const w = r.x1 - r.x0, d = r.z1 - r.z0, c = []; for (let f = 0; f < 4; f++) { const L = f < 2 ? w : d; for (let q = 3; q < L - 2; q += 2) { const px = f < 2 ? r.x0 + q : f == 2 ? r.x1 + 1 : r.x0 - 1, pz = f < 2 ? (f ? r.z0 - 1 : r.z1 + 1) : r.z0 + q; if (ok(px, pz) && ok(f < 2 ? px : px + (f == 2 ? 2 : -2), f < 2 ? pz + (f ? -2 : 2) : pz)) c.push([f, px, pz]); } }
    if (!c.length) return; const [f, px, pz] = pick(c), n = [[0, 1], [0, -1], [1, 0], [-1, 0]][f]; ladder(f < 2 ? px : (f == 2 ? r.x1 : r.x0) + n[0] * .55, f < 2 ? (f ? r.z0 : r.z1) + n[1] * .55 : pz, n[0], n[1], 0, r.y, i);
  });
  const used = [];   // 옥상 전광판
  for (const r of roofs.slice(from).map((r, i) => [r, R()]).sort((a, c) => a[1] - c[1]).map(a => a[0])) {
    if (used.length >= (from ? 7 : 22) || !r.hut || !r.lad || r.y > 21) continue; const w = r.x1 - r.x0, d = r.z1 - r.z0, x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2; if (used.some(u => hypot(u[0] - x, u[1] - z) < 40)) continue; let g = -1; for (let f = 0; f < 4; f++) { const k = cellAt(f < 2 ? x : f == 2 ? r.x1 + 9 : r.x0 - 9, f < 2 ? (f ? r.z0 - 9 : r.z1 + 9) : z); if ((f < 2 ? w : d) >= 9 && k >= 0 && type[k] == T.ROAD) g = f; } if (g < 0) continue;
    const L = min(10, (g < 2 ? w : d) - 1); used.push([x, z]); board(g < 2 ? x : g == 2 ? r.x1 - .7 : r.x0 + .7, r.y + 1, g < 2 ? (g ? r.z0 + .7 : r.z1 - .7) : z, L, L * .5625, g, { ry: r.y });
  }
}

function building(x0, z0, x1, z1, D) {
  const w = x1 - x0, d = z1 - z0, bx = [x0, z0, x1, z1], h = round(rr(D.h[0], D.h[1]) / 3) * 3 + 1, SG = () => D.sn && R() < .4 ? uvN(pick(D.sn)) : uvH(floor(R() * 32));
  if (D.hanok) return hanokHouse(x0, z0, x1, z1);
  const st = pick(D.st), tint = pick([W3, W3, [.94, .92, .9], [1, .97, .9], [.88, .92, .97]]), u = floor(R() * 8) / 8, v = floor(R() * 8) * 3;
  const roof = R() < .55 ? C(0x4f9a6b) : pick([C(0x9aa0a6), C(0x8c8f94), C(0xb7b2a8)]);
  if (D.apt) box(x0, 0, z0, x1, 4, z1, { s: 'conc', c: [.8, .82, .85], lo: .7 }); else box(x0, 0, z0, x1, 4, z1, { s: 'shop', u: floor(R() * 4) / 4, lo: .8, nc: 1 });
  let a = [x0, z0, x1, z1], y = 4;
  const seg = h > 40 && min(w, d) > 13 ? 2 : 1, ri = roofs.length;
  if (!D.apt) { roofs.push({ x0, z0, x1, z1, y: h + .7, nol: seg > 1 }); if (seg > 1) addCol(x0, 0, z0, x1, round(h * .66 / 3) * 3 + 1.7, z1); (seg > 1 ? addCol(x0 + 2, 0, z0 + 2, x1 - 2, h + .7, z1 - 2) : addCol(x0, 0, z0, x1, h + .7, z1)).roof = ri; }
  for (let s = 0; s < seg; s++) {
    const t = seg == 1 ? h : s ? h : round(h * .66 / 3) * 3 + 1;
    box(a[0], y, a[1], a[2], t, a[3], { s: 'w_' + st, t: 'roof', c: tint, tc: roof, u, v, lo: .9, nc: 1 });
    box(a[0] - .25, t, a[1] - .25, a[2] + .25, t + .7, a[3] + .25, { s: 'conc', t: 'roof', tc: roof, nc: 1 });
    y = t; a = [a[0] + 2, a[1] + 2, a[2] - 2, a[3] - 2];
  }
  if (D.apt) { addCol(x0, 0, z0, x1, h, z1); return; }
  // 옥상: 물탱크·계단실·에어컨
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (h < 40) {
    const hx = cx + (w > 9 ? rr(-1, 1) : 0), hz = cz + (d > 9 ? rr(-1, 1) : 0); B(hx, h + .7, hz, 2.6, 2.4, 2.6, { s: 'conc', c: [.9, .9, .88] }); B(hx, h + .7, hz + 1.32, 1, 1.9, .06, { c: C(0x3f6f8f), nc: 1 }); roofs[ri].hut = [hx, hz + 2];
    for (const [a, b_, c_, d_] of [[x0, z0, x1, z0 + .25], [x0, z1 - .25, x1, z1], [x0, z0, x0 + .25, z1], [x1 - .25, z0, x1, z1]]) box(a, h + .7, b_, c_, h + 1.15, d_, { s: 'conc', nc: 1 });
    if (R() < .6 && w > 9 && d > 9) { const q = pick([C(0xf2c12e), C(0x3b82c4)]); B(cx - w * .3, h + 1.4, cz - d * .28, 1.8, 1.6, 1.8, { c: q, nc: 1 }); B(cx - w * .3, h + .7, cz - d * .28, 1.2, .8, 1.2, { c: C(0x777777), nc: 1 }); addCol(cx - w * .3 - .9, h + .7, cz - d * .28 - .9, cx - w * .3 + .9, h + 3, cz - d * .28 + .9); }
  } else B(cx, h + .7, cz, 5, 3, 5, { s: 'conc', nc: 1 });
  // 간판
  for (let f = 0; f < 4; f++) {
    const L = f < 2 ? w : d;
    if (R() < D.sg) {
      const n = max(1, floor(L / 6)), sw = L / n;
      for (let i = 0; i < n; i++) if (R() < .85) wall(f, bx, -L / 2 + sw * (i + .5), 3.35, min(5.2, sw - .8), 1.25, SG(), 'sign');
      if (h > 9) for (let i = 0; i < n; i++) if (R() < D.sg * .5) wall(f, bx, -L / 2 + sw * (i + .5), 6.1 + (R() < .4 ? 3 : 0), min(4.4, sw - 1.2), 1.05, SG(), 'sign');
      if (h > 10 && R() < D.sg * .7) vsign(f, bx, (R() < .5 ? -1 : 1) * (L / 2 - .8), 5.2, floor(R() * 16));
    }
    if (R() < .3) for (let i = 0, o = rr(-L / 4, L / 4); i < 3; i++) wall(f, bx, o + i * 1.15, 1.1, 1, 1.35, uvP(), 'sign', .04);
    if (D.led && h > 20 && L >= 13 && R() < D.led) wall(f, bx, 0, R() < .5 ? 7.4 : 10.4, 11.5, 6.5, [0, 0, 1, 1], 'led', .7);
  }
}
const TILE = C(0x4a525b), DAN = C(0x2f8f78), DANR = C(0xb23a2a), COLR = C(0x9c3324);
function hanokRoof(x, y, z, w, d, n, st = 1.5) {
  B(x, y - .5, z, w - 2.4, .5, d - 2.4, { c: DAN, nc: 1, bot: 1 }); B(x, y - .9, z, w - 3.2, .4, d - 3.2, { c: DANR, nc: 1, bot: 1 });
  for (let i = 0; i < n; i++) { const a = w - i * st * 1.1, b = d - i * st; if (b < .8) break; B(x, y + i * .55, z, a, .6, b, { s: 'tile', c: i ? W3 : [.86, .86, .88], nc: 1, bot: !i }); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { B(x + a * (w / 2 - .5), y + .5, z + b * (d / 2 - .5), 1.4, .45, 1.4, { s: 'tile', nc: 1 }); B(x + a * (w / 2 - .1), y + .9, z + b * (d / 2 - .1), .8, .4, .8, { s: 'tile', nc: 1 }); }
  const t = y + n * .55, l = max(2, w - n * st * 1.1); B(x, t, z, l, .6, .8, { c: C(0xd9d5c8), nc: 1 }); for (const a of [-1, 1]) B(x + a * l / 2, t + .2, z, .7, 1, .9, { c: C(0x59626c), nc: 1 });
}
function hanokHouse(x0, z0, x1, z1) {
  const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  box(x0, 0, z0, x1, .5, z1, { s: 'stonew', nc: 1 }); box(x0 + .6, .5, z0 + .6, x1 - .6, 3.3, z1 - .6, { s: 'hanokw', rep: 4, nc: 1 }); addCol(x0, 0, z0, x1, 7.4, z1);
  hanokRoof(x, 3.6, z, w + 1.6, d + 1.6, min(6, floor(d / 3)), 1.9);
}
// 차로 들이받으면 부서지는 가로수·가로등: 어느 정점이 그 물건인지 기억해 둠
const softs = [];
function softly(f) { return (...a) => { const n = {}, c0 = cols.length, l0 = ladders.length, s0 = signals.length; for (const k in BATCH) if (BATCH[k]) n[k] = BATCH[k].p.length; f(...a); if (cols.length == c0) return; const o = { rg: [], cs: cols.slice(c0), ls: [...ladders.slice(l0), ...signals.slice(s0)], x: a[0], z: a[1], off: false }; for (const k in BATCH) if (BATCH[k] && BATCH[k].p.length > (n[k] || 0)) o.rg.push([k, n[k] || 0, BATCH[k].p.length]); for (const c of o.cs) c.soft = o; softs.push(o); }; }
const mid = v => floor(v / 2) * 2 + 1;   // 칸 한가운데로 맞춤(길찾기와 어긋나지 않게)
const tree = softly((x, z, y, k) => {
  x = mid(x); z = mid(z);
  const s = rr(.85, 1.2), m = k || (R() < .6 ? 'leafY' : 'leafG');
  B(x, y, z, .5, 2.6 * s, .5, { s: 'bark', nc: 1 }); addCol(x - .3, y, z - .3, x + .3, y + 2.6 * s, z + .3);
  B(x, y + 2.2 * s, z, 3 * s, 1.5 * s, 3 * s, { s: m, nc: 1, bot: 1, lo: .8 }); B(x, y + 3.7 * s, z, 2 * s, 1.2 * s, 2 * s, { s: m, nc: 1 });
});
const pine = softly((x, z, y) => { x = mid(x); z = mid(z); B(x, y, z, .4, 2, .4, { s: 'bark', nc: 1 }); addCol(x - .3, y, z - .3, x + .3, y + 4, z + .3); for (let i = 0; i < 3; i++) B(x, y + 1.4 + i * 1.1, z, 2.6 - i * .8, 1.1, 2.6 - i * .8, { s: 'leafP', nc: 1, bot: !i }); });
const lamps = [];
const lamp = softly((x, z, dx, dz) => {
  x = mid(x); z = mid(z);
  B(x, 0, z, .18, 5.4, .18, { c: C(0x3c434d), nc: 1 }); addCol(x - .15, 0, z - .15, x + .15, 5.4, z + .15);
  B(x + dx * .8, 5.4, z + dz * .8, dx ? 1.8 : .2, .14, dz ? 1.8 : .2, { c: C(0x3c434d), nc: 1 }); B(x + dx * 1.5, 5.22, z + dz * 1.5, .7, .2, .7, { s: 'glow', nc: 1, bot: 1 }); lamps.push([x + dx * 1.5, z + dz * 1.5]);
});
function gate(x, z, w, d, hb, arches, y = 0) {   // 석축 + 홍예 + 문루
  let l = -w / 2; const o = { s: 'stonew' };
  for (const [ax, aw, ah] of arches) { box(x + l, y, z - d / 2, x + ax - aw / 2, y + hb, z + d / 2, o); box(x + ax - aw / 2, y + ah, z - d / 2, x + ax + aw / 2, y + hb, z + d / 2, { ...o, bot: 1 }); l = ax + aw / 2; }
  box(x + l, y, z - d / 2, x + w / 2, y + hb, z + d / 2, o);
  B(x, y + hb, z, w + .4, .7, d + .4, { s: 'stonew', c: [.9, .88, .84], nc: 1 });
}
function pavilion(x, y, z, w, d, h, cw = 3) {
  B(x, y, z, w - 1.6, h, d - 1.6, { c: C(0x6e2d22), nc: 1 });
  const n = max(2, round(w / cw)); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) B(x - w / 2 + .4 + i * (w - .8) / n, y, z + s * (d / 2 - .4), .5, h, .5, { c: COLR, nc: 1 });
}
const poiLights = [];
let baseTime = 0;

function stationModels(list, o) {
  list.forEach((s, i) => {
    const y = 0; B(s.x, 0, s.z, 3.2, .06, 6, { c: C(0x1c1f24), nc: 1 }); for (const a of [-1, 1]) B(s.x + a * 1.7, 0, s.z, .2, 1.2, 6, { c: C(0x5b6570) }); B(s.x, 0, s.z - 3, 3.6, 2.8, .2, { c: C(0x5b6570) });
    B(s.x, 2.8, s.z, 4, .22, 6.6, { c: C(0x86cfe0), nc: 1, bot: 1 }); wall(0, [s.x - 2, s.z - 3.3, s.x + 2, s.z + 3.3], 0, 2.7, 3.8, .95, uvS(i + o), 'sign', .12); wall(1, [s.x - 2, s.z - 3.3, s.x + 2, s.z + 3.3], 0, 2.7, 3.8, .95, uvS(i + o), 'sign', .12);
    B(s.x + 2.4, 0, s.z + 3, .25, 5, .25, { c: C(0x3c434d), nc: 1 }); B(s.x + 2.4, 4.4, s.z + 3, 1.3, 1.3, 1.3, { s: 'blue', nc: 1, bot: 1 });
  });
}
// 도로 사이 땅을 골목으로 나눠 건물 채우기
function lot(x0, z0, x1, z1, D, depth = 0) {
  const { type, own } = G_; if (x1 - x0 < 8 || z1 - z0 < 8) return;
  if (isFree(x0, z0, x1, z1)) {
    if (!D.hanok && !D.casa && R() < .05) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; area(x0, z0, x1, z1, k => { type[k] = T.GRASS; }); for (let i = 0; i < 3; i++) tree(x + rr(-3, 3), z + (i - 1) * 3.6, 0, 'leafG'); }
    else D.casa ? casa(x0, z0, x1, z1, D) : building(x0, z0, x1, z1, D);
    area(x0, z0, x1, z1, k => { own[k] = 2; });
  } else if (depth < 2) { const mx = round((x0 + x1) / 4) * 2, mz = round((z0 + z1) / 4) * 2; lot(x0, z0, mx - 2, mz - 2, D, depth + 1); lot(mx + 2, z0, x1, mz - 2, D, depth + 1); lot(x0, mz + 2, mx - 2, z1, D, depth + 1); lot(mx + 2, mz + 2, x1, z1, D, depth + 1); }
}
function fillBlocks(vx, hz, dist, e) {
  for (let i = 0; i < vx.length - 1; i++) for (let q = 0; q < hz.length; q++) {
    const [za, zb] = hz[q], x0 = i ? vx[i] + 10 : e.x0, x1 = i < vx.length - 2 ? vx[i + 1] - 10 : e.x1, z0 = q ? za + 10 : e.z0, z1 = zb - 10, D = dist((x0 + x1) / 2, (z0 + z1) / 2); if (!D) continue;
    const L = floor(rr(D.L[0], D.L[1]) / 2) * 2, Lz = floor(rr(D.L[0], D.L[1]) / 2) * 2, nx = max(1, floor((x1 - x0 + 4) / (L + 4))), nz = max(1, floor((z1 - z0 + 4) / (Lz + 4)));
    const sx = floor(((x1 - x0) - (nx - 1) * 4) / nx / 2) * 2, sz = floor(((z1 - z0) - (nz - 1) * 4) / nz / 2) * 2;
    for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) lot(x0 + a * (sx + 4), z0 + b * (sz + 4), a == nx - 1 ? x1 : x0 + a * (sx + 4) + sx, b == nz - 1 ? z1 : z0 + b * (sz + 4) + sz, D);
  }
}
// 바닥·절벽 메시 (줄 단위로 합침)
function groundMesh(j0, j1, i0 = 0, i1 = GW) {
  const { type, h, br } = G_, GN = ['alley', 'road', 'walk', 'plaza', 'bed', 'grass', 'pal', 'rock', 'wood', 'creek', 'stone'], SN = ['stone', 'stone', 'stone', 'stone', 'bed', 'dirt', 'stone', 'rock', 'wood', 'stone', 'stone'];
  const sh = (k) => type[k] == T.GRASS && h[k] > 0 ? [.8 + min(.25, h[k] * .012), .86 + min(.2, h[k] * .01), .8] : W3;
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1;) {
    const k = j * GW + i; let e = i + 1; while (e < i1 && type[j * GW + e] == type[k] && h[j * GW + e] == h[k]) e++;
    if (type[k] != VOID) { const x0 = X0 + i * CS, x1 = X0 + e * CS, z0 = Z0 + j * CS, z1 = z0 + CS, y = h[k] / 2; bat(GN[type[k]]).quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], x0 / 2, -z1 / 2, x1 / 2, -z0 / 2, sh(k)); } i = e;
  }
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const k = j * GW + i; if (type[k] == VOID) continue; const y = h[k] / 2, x0 = X0 + i * CS, x1 = x0 + CS, z0 = Z0 + j * CS, z1 = z0 + CS, m = SN[type[k]];
    const side = (n, a, b, nr) => { if (n < 0 || type[n] == VOID) return; let l = h[n] / 2; if (l >= y) return; if (br[k]) l = max(l, y - 1); bat(m).quad([a[0], l, a[1]], [b[0], l, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], nr, 0, l / 2, 1, y / 2, [.82, .82, .82]); };
    side(j < GH - 1 ? k + GW : -1, [x0, z1], [x1, z1], [0, 0, 1]); side(j ? k - GW : -1, [x1, z0], [x0, z0], [0, 0, -1]); side(i < GW - 1 ? k + 1 : -1, [x1, z1], [x1, z0], [1, 0, 0]); side(i ? k - 1 : -1, [x0, z0], [x0, z1], [-1, 0, 0]);
  }
}
const flat = (x0, z0, x1, z1, c) => bat('mark').quad([x0, .03, z1], [x1, .03, z1], [x1, .03, z0], [x0, .03, z0], [0, 1, 0], 0, 0, 1, 1, c), YL = C(0xf2b632), WH = [.95, .95, .95], nearX = (v, arr, r = 12) => arr.some(a => abs(a - v) < r);
const crossing = (x, z) => { for (const s of [-1, 1]) for (let i = -5; i <= 4; i++) { flat(x + i * 1.1, z + s * 8 - 1.2, x + i * 1.1 + .6, z + s * 8 + 1.2, WH); flat(x + s * 8 - 1.2, z + i * 1.1, x + s * 8 + 1.2, z + i * 1.1 + .6, WH); } };
function buildNav(x0, z0, x1, z1, from) {
  const { type, h, nav } = G_; area(x0, z0, x1, z1, k => { nav[k] = type[k] == VOID || type[k] == T.BED && h[k] <= -3 ? 1 : 0; });
  for (const c of cols.slice(from)) area(c.x0 - .6, c.z0 - .6, c.x1 + .6, c.z1 + .6, (k, x, z) => { if (x + .97 <= c.x0 || x - .97 >= c.x1 || z + .97 <= c.z0 || z - .97 >= c.z1) return; const g = h[k] / 2; if (c.y1 > g + 1.05 && c.y0 < g + 1.7) nav[k] = 1; });
}
function buildWorld() {
  const { type, h, own, br, nav } = G_; type.fill(VOID); own.fill(1); REGN = 'S'; area(-240, -224, 240, 224, k => { type[k] = T.ALLEY; own[k] = 0; });
  // ── 도로·보도
  const road = (x0, z0, x1, z1) => paint(x0, z0, x1, z1, T.ROAD);
  // 산: 북악산
  area(-240, -224, 240, -194, (k, x, z) => { const t = -194 - z, m = 1 + .55 * sin(x * .035 + 1) + .35 * sin(x * .09 + 2); h[k] = clamp(floor((3 + t * 1.15) * m), 3, 120); type[k] = h[k] > 40 ? T.ROCK : T.GRASS; own[k] = 1; });
  // 보도
  for (const x of VR) { area(x - 10, -154, x + 10, 34, k => { if (!own[k]) type[k] = T.WALK; }); area(x - 10, 94, x + 10, 224, k => { type[k] = T.WALK; }); }
  for (const z of HR) area(-240, z - 10, 240, z + 10, k => { if (!own[k]) type[k] = T.WALK; });
  // 남산
  area(26, -44, 118, 22, (k, x, z) => { const dx = max(0, abs(x - 72) - 22), dz = max(0, abs(z + 11) - 14), v = floor((9 - hypot(dx, dz) * .5 + .001) * 2); type[k] = T.GRASS; own[k] = 1; h[k] = max(0, v); if (v >= 18) type[k] = T.PLAZA; if (abs(x - 72) < 3 && v > 0 && v < 18) type[k] = T.DECK; });
  // 청계천
  for (const [a, b] of [[-18, 14], [26, 118]]) area(a, -78, b, -70, (k, x, z) => { const e = floor(min(x - a, b - x) / 2); h[k] = -min(5, e + 1); type[k] = abs(z + 74) < 2 ? T.CREEK : T.STONE; own[k] = 1; });
  // 한강
  area(-240, 34, 240, 94, (k, x, z) => { const e = z < 64 ? floor((z - 34) / 2) : floor((94 - z) / 2); type[k] = e < 2 ? T.GRASS : e < 5 ? T.STONE : T.BED; h[k] = e < 2 ? 0 : -min(7, e - 1); own[k] = 1; });
  // 도로
  for (const x of VR) { if (x != -40) road(x - 6, -154, x + 6, 34); else { road(-58, -154, -22, -90); road(-46, -102, -34, 34); } road(x - 6, 94, x + 6, 224); }
  for (const z of HR) road(-240, z - 6, 240, z + 6);
  for (const x of BR) area(x - 8, 34, x + 8, 94, (k) => { type[k] = T.ROAD; h[k] = 0; br[k] = 1; own[k] = 1; });
  paint(-47, -142, -33, -104, T.PLAZA);
  // ── 구역 예약
  paint(-84, -194, 4, -154, T.PAL); paint(-34, -86, -18, -62, T.PLAZA); paint(-190, -84, -162, -62, T.PLAZA); paint(-206, 106, -142, 150, T.GRASS); paint(56, 168, 90, 198, T.PLAZA);
  paint(194, 106, 236, 150, T.PLAZA); paint(130, -90, 182, -56, T.PLAZA); paint(-112, -16, -76, 18, T.PLAZA); paint(-70, -44, -48, -22, T.GRASS); paint(130, -122, 156, -102, T.GRASS); paint(-28, -14, 8, -2, T.PLAZA);
  paint(-180, 34, -170, 38, T.GRASS); paint(152, 90, 160, 94, T.GRASS); paint(HQ.x - 11, HQ.z - 11, HQ.x + 11, HQ.z + 11, T.PLAZA); for (const s of STATIONS) paint(s.x - 3, s.z - 4, s.x + 3, s.z + 4, T.WALK);

  // ── 경복궁
  gate(-40, -160, 30, 6, 6.4, [[-8, 3.4, 3.8], [0, 5, 4.8], [8, 3.4, 3.8]]);
  pavilion(-40, 7.1, -160, 24, 5, 2.8); hanokRoof(-40, 10.4, -160, 28, 9, 3, 1.8); pavilion(-40, 11.8, -160, 19, 3.4, 2.2); hanokRoof(-40, 14.6, -160, 23, 7.4, 4, 1.7);
  for (const [a, b] of [[-84, -55], [-25, 4]]) { box(a, 0, -161, b, 3.6, -159, { s: 'stonew' }); box(a, 3.6, -161.5, b, 4.1, -158.5, { s: 'tile', nc: 1 }); }
  for (const a of [-84, 2]) { box(a, 0, -194, a + 2, 3.6, -159, { s: 'stonew' }); box(a - .5, 3.6, -194, a + 2.5, 4.1, -159, { s: 'tile', nc: 1 }); }
  B(-40, 0, -182, 34, 1, 18, { s: 'stonew', t: 'stonew', c: [1.05, 1.03, 1] }); B(-40, 1, -182, 28, 1, 14, { s: 'stonew', c: [1.05, 1.03, 1] });
  pavilion(-40, 2, -182, 22, 11, 4.4, 3.4); addCol(-51, 2, -187.5, -29, 14, -176.5); hanokRoof(-40, 7, -182, 27, 16, 3, 2); pavilion(-40, 8.5, -182, 16, 8, 2.4); hanokRoof(-40, 11.6, -182, 21, 12, 5, 1.9);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) pine(-40 + s * (25 + i % 2 * 9), -190 + i * 8, 0);
  // ── 광화문광장: 이순신·세종대왕
  B(-40, 0, -106.5, 4, 1, 4, { s: 'stonew' }); B(-40, 1, -106.5, 2.6, 4.6, 2.6, { s: 'stonew' });
  { const bz = C(0x5b7f74), y = 5.6, z = -106.5; B(-40, y, z, 1.6, 2, 1.1, { c: bz, nc: 1 }); B(-40, y + 2, z, 2, 2, 1.2, { c: bz, nc: 1 }); B(-40, y + 4, z, .9, .9, .9, { c: bz, nc: 1 }); B(-40, y + 4.8, z, 1.3, .4, 1.3, { c: bz, nc: 1 }); B(-40, y + 5.2, z, .3, .6, .3, { c: bz, nc: 1 }); B(-38.7, y + .2, z + .6, .22, 4, .22, { c: C(0x7fa89a), nc: 1 }); B(-41.3, y + 2, z, .5, 1.8, .7, { c: bz, nc: 1 }); }
  B(-40, 0, -130, 6, 1, 6, { s: 'stonew' }); B(-40, 1, -130, 4.4, 2, 4.4, { s: 'stonew' });
  { const g = C(0xd6a63a), g2 = C(0xb98a26), y = 3, z = -130; B(-40, y, z - 1, 3.6, 4, .6, { c: g2, nc: 1 }); B(-40, y, z, 3.2, 1.4, 2.4, { c: g, nc: 1 }); B(-40, y + 1.4, z - .3, 2.2, 2.2, 1.4, { c: g, nc: 1 }); B(-40, y + 3.6, z - .3, 1, 1.1, 1, { c: g, nc: 1 }); B(-40, y + 4.7, z - .3, 1.2, .5, 1, { c: g2, nc: 1 }); B(-38.4, y + 2, z + .5, .8, .5, 1.4, { c: g, nc: 1 }); B(-41.4, y + 1.6, z + .5, .7, .5, 1.4, { c: g, nc: 1 }); }
  for (let i = 0; i < 5; i++) for (const s of [-6, 6]) B(-40 + s, 0, -138 + i * 7, .9, .55, 3, { c: C(0x8a7f70) });
  // ── 청계광장 소라탑
  for (let i = 0; i < 12; i++) { const a = i * .9, w = 3.4 - i * .25; B(-27 + cos(a) * .5, i * .95, -81 + sin(a) * .5, w, 1, w, { c: i % 2 ? C(0xd63a3f) : C(0x2f66c4), nc: i > 3 }); }
  // ── 숭례문 / 흥인지문
  gate(-59, -33, 16, 6, 4.6, [[0, 3.6, 3.6]]); pavilion(-59, 5.3, -33, 13, 4.6, 2.2, 2.4); hanokRoof(-59, 7.9, -33, 17, 8.4, 3, 1.8); pavilion(-59, 9.3, -33, 10, 3, 1.6, 2.4); hanokRoof(-59, 11.3, -33, 14, 7, 4, 1.6);
  gate(143, -112, 16, 6, 4.6, [[0, 3.6, 3.6]]); pavilion(143, 5.3, -112, 13, 4.6, 2.2, 2.4); hanokRoof(143, 7.9, -112, 17, 8.4, 3, 1.8); pavilion(143, 9.3, -112, 10, 3, 1.6, 2.4); hanokRoof(143, 11.3, -112, 14, 7, 4, 1.6);
  // ── 옛 서울역
  B(-94, 0, 0, 30, 9, 14, { s: 'w_brick', t: 'roof', tc: C(0x5a6b62), lo: .85 }); B(-94, 9, 0, 31, .8, 15, { c: C(0xe8e0cf), nc: 1 }); B(-94, 0, 1, 9, 12, 16, { s: 'w_brick2', t: 'roof', tc: C(0x5a6b62) });
  for (let i = 0; i < 5; i++) B(-94, 12 + i * 1.2, 1, 9 - i * i * .36, 1.2, 9 - i * i * .36, { c: C(0x4f8f7d), nc: 1 }); B(-94, 18, 1, .5, 3, .5, { c: C(0xd9cfa8), nc: 1 }); B(-94, 6.4, 9.1, 3, 3, .3, { c: C(0xf6f1e2), nc: 1 }); B(-94, 7.7, 9.3, .2, 1.2, .1, { c: C(0x222222), nc: 1 }); B(-93.6, 7.7, 9.3, .9, .2, .1, { c: C(0x222222), nc: 1 });
  // ── DDP (은색 곡면 → 네모로)
  for (let y = 0; y < 5; y++) for (let j = -5; j <= 5; j++) {
    const f = 1 - (y * .11) ** 2 * 1.6, a = 23 * f + (y == 2 ? 1.5 : 0), b = 11 * f, q = 1 - abs(j * 2 / b) ** 2.6; if (q <= 0) continue;
    const w = a * q ** (1 / 2.6), g = .86 + .1 * sin(j + y * 2); box(156 - w + y * 1.2, y * 2, -78 + j * 2 - 1, 156 + w + y * .6, y * 2 + 2, -78 + j * 2 + 1, { s: 'metal', c: [g, g * 1.01, g * 1.04] });
  }
  // ── 명동 노점 광장은 아래 소품에서
  // ── 홍대 버스킹 무대
  B(-176, 0, -81, 12, .8, 5, { s: 'wood' }); B(-176, .8, -83.2, 12, 5.4, .5, { c: C(0x2a2140) }); wall(0, [-181, -84, -171, -82.95], 0, 2.2, 8, 2.2, uvH(11), 'sign', .1); for (const s of [-1, 1]) B(-176 + s * 5, .8, -80.6, 1.2, 2.2, 1.2, { c: C(0x1b1b22) });
  // ── 여의도: 국회의사당·63빌딩
  B(-194, 0, 122, 24, 1, 18, { s: 'stonew' }); B(-194, 1, 122, 19, 8, 13, { s: 'w_cream', c: [1.05, 1.05, 1.05] }); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) B(-194 - 10 + i * 20 / 7, 1, 122 + s * 7.6, .8, 8, .8, { c: C(0xe9ebe6), nc: 1 });
  B(-194, 9, 122, 24, 1.2, 18, { c: C(0xdfe3dd), nc: 1 }); for (let i = 0; i < 5; i++) { const w = 12 * sqrt(1 - (i / 5) ** 2); B(-194, 10.2 + i * 1.1, 122, w, 1.1, w, { c: C(0x79b3a2), nc: 1 }); }
  for (let i = 0; i < 6; i++) B(-154, i * 11, 124, 18 - i * 1.3, 11, 13 - i * .7, { s: 'w_gold', t: 'roof', u: i / 8, lo: .92 });
  // ── 잠실 타워
  for (let i = 0; i < 10; i++) { const w = 21 - i * i * .15; B(214, i * 11, 124, w, 11, w, { s: 'w_sky', t: 'roof', c: [.95, .98, 1.02], lo: .95 }); } for (const s of [-1, 1]) B(214 + s * 2, 110, 124, 1.6, 13 + s, 5, { s: 'metal', nc: 1 });
  // ── 남산서울타워
  { const X = 72, Z = -19, y = 9, wh = C(0xf0f2f4), gy = C(0xaab2bb); B(X, y, Z, 12, 4, 9, { s: 'w_cream', t: 'roof' }); B(X, y + 4, Z, 7, 2, 7, { c: gy }); B(X, y + 6, Z, 3.4, 26, 3.4, { c: wh, lo: .85, nc: 1 });
    B(X, y + 30, Z, 7, 1.6, 7, { c: gy, nc: 1, bot: 1 }); B(X, y + 31.6, Z, 9.4, 2.6, 9.4, { s: 'w_dark', c: [1.1, 1.1, 1.2], nc: 1, bot: 1 }); B(X, y + 34.2, Z, 8, 1.2, 8, { c: wh, nc: 1 }); B(X, y + 35.4, Z, 6, 3, 6, { s: 'w_dark', nc: 1 }); B(X, y + 38.4, Z, 4, 1, 4, { c: wh, nc: 1 });
    B(X, y + 33.8, Z, 9.8, .4, 9.8, { s: 'neon', nc: 1 }); for (let i = 0; i < 7; i++) B(X, y + 39.4 + i * 2.6, Z, 1.5 - i * .15, 2.6, 1.5 - i * .15, { c: i % 2 ? wh : C(0xd8232a), nc: 1 }); B(X, y + 57.6, Z, .5, .5, .5, { s: 'neon', nc: 1 }); }
  // ── 다리 난간·아치
  for (const x of BR) {
    for (const s of [-1, 1]) { rail(x + s * 7.7, 64, 0, 60, 0, 1.35, C(0xcfd5da)); for (let i = 0; i < 6; i++) B(x + s * 5, -4, 40 + i * 10, 1.6, 3.1, 2, { s: 'conc', nc: 1 }); }
    if (x == -40) for (const s of [-1, 1]) for (const c of [49, 79]) for (let i = -7; i <= 7; i++) B(x + s * 7.7, 1.3 + (1 - (i / 7.5) ** 2) * 7, c + i * 1.9, .5, 1, 2, { c: C(0x3b7fb5), nc: 1 });
    if (x == 188) for (const s of [-1, 1]) for (const c of [54, 74]) { B(x + s * 7.7, 1.3, c, .8, 14, .8, { c: C(0xe4e7ea), nc: 1 }); }
    if (x == -140) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) B(x + s * 7.7, 1.3, 40 + i * 12, .4, 4, .4, { c: C(0xe07b2f), nc: 1 });
  }
  // ── 지하철 입구
  stationModels(STATIONS, 0);

  // ── 일반 건물 채우기
  fillBlocks([-240, ...VR, 240], [[-194, -148], [-148, -96], [-96, -50], [-50, 28], [100, 156], [156, 208]], (x, z) => DIST[distOf(x, z)], { x0: -236, x1: 236, z0: -190 });
  // ── 나무·가로등
  const walkFree = (x, z) => { const k = cellAt(x, z); return k >= 0 && type[k] == T.WALK && !own[k]; };
  for (const x of VR) for (let z = -138; z < 212; z += 12) { if (z > 30 && z < 98) continue; for (const s of [-1, 1]) if (walkFree(x + s * 7, z)) (floor(z / 12) & 1) ? tree(x + s * 7.2, z, 0) : lamp(x + s * 7.2, z, -s, 0); }
  for (const z of HR) for (let x = -230; x < 236; x += 12) for (const s of [-1, 1]) if (walkFree(x, z + s * 7)) (floor(x / 12) & 1) ? tree(x, z + s * 7.2, 0) : lamp(x, z + s * 7.2, 0, -s);
  for (let i = 0; i < 90; i++) { const x = rr(30, 114), z = rr(-42, 20), k = cellAt(x, z); if (abs(x - 72) < 5 || h[k] < 2 || h[k] >= 18) continue; R() < .5 ? pine(x, z, h[k] / 2) : tree(x, z, h[k] / 2); }
  for (let i = 0; i < 60; i++) { const x = rr(-230, 230), z = R() < .5 ? 36 : 92; if (BR.some(b => abs(b - x) < 11)) continue; tree(x, z, 0, 'leafG'); }
  for (let i = 0; i < 16; i++) tree(-200 + rr(-4, 54), pick([108, 134, 146]) + rr(0, 3), 0, R() < .5 ? 'leafG' : 'leafP2');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lamp(-40 + s * 6.4, -137 + i * 14, -s, 0);
  for (const [x, z] of [[53, 1], [91, 1], [53, -21], [91, -21]]) { B(x, 9, z, .18, 4.6, .18, { c: C(0x3c434d), nc: 1 }); B(x, 13.4, z, .8, .8, .8, { s: 'glow', nc: 1 }); }
  // ── 포장마차 (명동·을지로)
  for (const [x, z] of [[-24, -8], [-16, -8], [-4, -8], [4, -8], [-30, -66], [64, -60], [76, -60]]) {
    if (z < -20 && !isFree(x - 2, z - 2, x + 2, z + 2) && x > 0) continue;
    B(x, 0, z, 3.4, 1.1, 2, { c: C(0xc9cdd2), nc: 1 }); addCol(x - 1.7, 0, z - 1, x + 1.7, 3.2, z + 1); for (const a of [-1, 1]) for (const b of [-1, 1]) B(x + a * 1.7, 0, z + b * 1.2, .12, 2.6, .12, { c: C(0x777f88), nc: 1 });
    B(x, 2.5, z, 4.2, .3, 3.2, { c: C(0xf0592a), nc: 1, bot: 1 }); B(x, 2.8, z, 3, .4, 2.2, { c: C(0xf7f2e6), nc: 1 }); B(x, 2.2, z, .5, .25, .5, { s: 'glow', nc: 1, bot: 1 }); for (let i = 0; i < 4; i++) B(x - 1.2 + i * .8, 1.1, z, .5, .25, .7, { c: pick([C(0xd8432a), C(0xe9b949), C(0xb7743a)]), nc: 1 });
  }
  // ── 맵 가장자리: 공사장 펜스
  const fence = (x0, z0, x1, z1) => { box(x0, 0, z0, x1, 2.6, z1, { s: 'fence', rep: 4 }); };
  fence(-240, -194, -238, 34); fence(238, -194, 240, 34); fence(-240, 106, -238, 150); fence(-240, 162, -238, 224); fence(238, 94, 240, 224); fence(-240, 222, 240, 224);
  // ── 배경(맵 밖)
  for (let i = 0; i < 70; i++) for (let j = 0; j < 9; j++) { const x = -276 + i * 8, z = -228 - j * 9, p = 26 * Math.exp(-(((x + 40) / 60) ** 2)) + 16 * Math.exp(-(((x + 190) / 50) ** 2)) + 12 * Math.exp(-(((x - 130) / 70) ** 2)); const H = round((24 + p * (1 + j * .28) + 6 * sin(x * .07 + j) + j * 2.4) / 2) * 2; B(x, 0, z, 8, H, 9, { s: H > 58 ? 'rockw' : 'hill', t: H > 58 ? 'rockw' : 'hill', nc: 1, c: [.95 - j * .02, .97 - j * .02, 1 - j * .01] }); }
  const far = (x, z, w, d) => { const H = round(rr(5, 17)) * 3; B(x, 0, z, w, H, d, { s: 'w_' + pick(['apt', 'office', 'glass', 'apt2', 'grey']), t: 'roof', u: floor(R() * 8) / 8, nc: 1 }); };
  for (let z = -190; z < 230; z += 17) { if (z > 24 && z < 104) continue; for (const s of z > 80 ? [1] : [-1, 1]) for (let j = 0; j < 3; j++) far(s * (256 + j * 22), z + rr(-2, 2), 13, 12); }
  for (let x = -430; x < 290; x += 18) for (let j = 0; j < 2; j++) far(x + j * 7, 238 + j * 20, 13, 13);

  buildAirport(); groundMesh(0, 224);
  // ── 차선·횡단보도
  for (const x of VR) for (let z = x == -40 ? -84 : -140; z < 216; z += 3) { if (nearX(z, HR) || (z > 32 && z < 94 && !BR.includes(x))) continue; flat(x - .22, z, x - .08, z + 3, YL); flat(x + .08, z, x + .22, z + 3, YL); }
  for (const z of HR) for (let x = -238; x < 236; x += 3) { if (nearX(x, VR) || (z == -96 && x > -62 && x < -20) || (z == -148 && x > -62 && x < -20)) continue; flat(x, z - .22, x + 3, z - .08, YL); flat(x, z + .08, x + 3, z + .22, YL); }
  for (const s of [-1, 1]) for (let z = -138; z < -104; z += 5) flat(-40 + s * 12.5 - .08, z, -40 + s * 12.5 + .08, z + 2.6, WH);
  for (const x of VR) for (const z of HR) { if (x == -40 && z < -90) continue; crossing(x, z); signal(x, z); }
  for (const x of VR) for (const z of [[-122], [-74], [-18, 6], [128], [182]].flat()) for (const s of [-1, 1]) if (R() < .75) guard(x + s * 7, z, 0, 10); for (const z of HR) for (const x of [-176, -108, -72, 0, 56, 92, 156, 214]) for (const s of [-1, 1]) if (R() < .75) guard(x, z + s * 7, 1, 10);
  for (let i = -5; i <= 4; i++) flat(-40 + i * 1.1, -102.6, -40 + i * 1.1 + .6, -100, WH);

  // ── 광화문 앞 대형 전광판, 한강 짚라인 탑
  board(-51.6, 4.9, -106, 10.4, 5.85, 1, { hi: 1, pw: .5 }); board(-28.4, 4.9, -106, 10.4, 5.85, 1, { hi: 1, pw: .5 }); board(-206, 5, -52, 9.6, 5.4, 2, { hi: 1 }); board(48, 5, 200.5, 9.6, 5.4, 1, { hi: 1 });
  zipTower(-176, 36.6, 1); zipTower(156, 91.4, 1); for (const q of ZIPS.slice(2)) { B(q.a[0], 9, q.a[2], .3, 4.6, .3, { c: YEL }); B(q.a[0], 13.3, q.a[2], 1.2, .3, 1.2, { c: YEL, nc: 1 }); } for (const q of ZIPS) { B(q.b[0], 0, q.b[2] + (q.b[2] > 60 ? .8 : q.b[2] > 0 ? -.8 : 0), .3, 3.2, .3, { c: YEL }); }
  // ── 길찾기 격자
  buildNav(-400, -224, 240, 224, 0); area(-240, -224, 240, -194, k => { nav[k] = 1; });
  placeRoofThings(); buildHQ(); REGN = 'B'; buildBusan(); buildHome(); REGN = 'S';
}
