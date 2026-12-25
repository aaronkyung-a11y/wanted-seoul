// ───────────────────────── v0.3: 난간·신호등·공항·추격 회사 본사·부산 ─────────────────────────
const HQ = { x: -20, z: 120, w: 16, h: 60 }, PLANE = { x: -326, z: 150 }, AIRBOX = { x: -286, z: 150 }, SAFE = { x: 186, z: 722 }, ARENA = { x: 186, z: 668, y: 0, hx: 16, hz: 10 }, DROP = { x: -168, z: 508 };
const signals = [], RAILC = C(0xe9ecef);
// 난간: 위에 올라가 걸을 수 있음. ax 0=z방향으로 김, 1=x방향으로 김
function rail(x, z, ax, L, y, h, c = RAILC, w = .3) {
  const n = max(1, round(L / 2)); for (let i = 0; i <= n; i++) { const o = -L / 2 + i * L / n; B(x + (ax ? o : 0), y, z + (ax ? 0 : o), .14, h - .14, .14, { c: c.map(v => v * .85), nc: 1 }); }
  for (const q of [.45, .75]) B(x, y + h * q, z, ax ? L : .08, .08, ax ? .08 : L, { c: c.map(v => v * .85), nc: 1 }); B(x, y + h - .14, z, ax ? L : w, .14, ax ? w : L, { c, nc: 1 });
  const b_ = addCol(x - (ax ? L : w) / 2, y, z - (ax ? w : L) / 2, x + (ax ? L : w) / 2, y + h, z + (ax ? w : L) / 2); b_.beam = ax + 1; return b_;
}
const guard = softly((x, z, ax, L) => { if (!isGuardable(x, z, ax, L)) return; rail(x, z, ax, L, 0, 1.16, C(0x7fb98f), .24); });
function isGuardable(x, z, ax, L) { for (let o = -L / 2; o <= L / 2; o += 2) { const k = cellAt(x + (ax ? o : 0), z + (ax ? 0 : o)); if (k < 0 || G_.own[k] || G_.type[k] != T.WALK) return false; for (const q of cols) if (q.x0 < x + (ax ? o : 0) + .7 && q.x1 > x + (ax ? o : 0) - .7 && q.z0 < z + (ax ? 0 : o) + .7 && q.z1 > z + (ax ? 0 : o) - .7) return false; } return true; }
// 신호등: 기둥 발판으로 올라가 가로대 위를 걸음
const signal1 = softly((px, pz, sx, sz) => {
  const g = C(0x4a525c), y = 5.6; B(px, 0, pz, .34, y + .25, .34, { c: g }); const ri = roofs.length;
  for (const ax of [1, 0]) { const L = 9.6, x = px + (ax ? sx * L / 2 : 0), z = pz + (ax ? 0 : sz * L / 2), w = .42; B(x, y, z, ax ? L : w, .24, ax ? w : L, { c: g, nc: 1, bot: 1 }); B(x, y + .24, z, ax ? L : .16, .03, ax ? .16 : L, { c: YEL, nc: 1 }); const c = addCol(x - (ax ? L : w) / 2, y, z - (ax ? w : L) / 2, x + (ax ? L : w) / 2, y + .24, z + (ax ? w : L) / 2); c.beam = ax + 1; c.roof = ri;
    const hx = px + (ax ? sx * 7.4 : 0), hz = pz + (ax ? 0 : sz * 7.4); B(hx, y - .95, hz, ax ? 2.3 : .5, .85, ax ? .5 : 2.3, { c: C(0x1b1e24), nc: 1, bot: 1 }); signals.push({ x: hx, y: y - .52, z: hz, ax }); }
  roofs.push({ x0: px - 1, x1: px + 1, z0: pz - 1, z1: pz + 1, y: y + .24 }); ladder(px - sx * .58, pz, -sx, 0, 0, y + .24, ri);
});
function signal(cx, cz) { for (const s of [1, -1]) { const px = cx + s * 7, pz = cz - s * 7, k = cellAt(px, pz), q = cellAt(px + s * 2, pz); if (k < 0 || G_.own[k] || G_.own[q] || G_.type[k] != T.WALK) continue; if (cols.some(c => c.x0 < px + 1.6 && c.x1 > px - 1.6 && c.z0 < pz + .9 && c.z1 > pz - .9)) continue; signal1(px, pz, -s, s); } }

// ── 김포공항: 서울 서쪽
function buildAirport() {
  const { type, own } = G_, wh = C(0xf0f2f4); area(-400, 94, -240, 222, k => { type[k] = T.PLAZA; own[k] = 1; }); paint(-398, 178, -240, 212, T.ROAD); paint(-398, 172, -240, 178, T.GRASS); paint(-398, 212, -240, 222, T.GRASS); paint(-262, 150, -240, 162, T.ROAD);
  for (let x = -392; x < -250; x += 9) flat(x, 194.6, x + 5, 195.4, WH); for (let i = 0; i < 6; i++) { flat(-394, 184 + i * 3.8, -386, 186 + i * 3.8, WH); flat(-262, 184 + i * 3.8, -254, 186 + i * 3.8, WH); } for (const z of [179, 211]) flat(-396, z - .2, -244, z + .2, WH);
  for (const [a, b_, c, d] of [[-400, 94, -398, 222], [-398, 94, -240, 96], [-398, 220, -240, 222]]) box(a, 0, b_, c, 2.6, d, { s: 'fence', rep: 4 });
  B(-256, 0, 122, 18, 9, 38, { s: 'w_glass', t: 'roof', tc: C(0xc9ced3) }); B(-256, 9, 122, 22, 1, 42, { c: wh, nc: 1 }); for (const f of [2, 3]) wall(f, [-265, 103, -247, 141], 0, 5.6, 17, 3, uvN('김포공항'), 'sign', .3); wall(0, [-265, 103, -247, 141], 0, 5.6, 14, 3, uvN('김포공항'), 'sign', .3);
  B(-250, 0, 170, 5, 20, 5, { c: wh }); B(-250, 20, 170, 9, 3.4, 9, { s: 'w_dark', nc: 1, bot: 1 }); B(-250, 23.4, 170, 10, .7, 10, { c: C(0xd8232a), nc: 1 });
  for (const z of [112, 138]) { B(-386, 0, z, 18, 9, 20, { s: 'metal' }); B(-386, 9, z, 19, .8, 21, { c: C(0x5a7fa8), nc: 1 }); wall(2, [-395, z - 10, -377, z + 10], 0, 5.4, 9, 2.2, uvN('항공우편'), 'sign', .2); }
  // 우편 컨베이어 → 화물기 뒷문
  for (let i = 0; i < 10; i++) { const x = -289 - i * 2.05, y = .5 + i * .22; B(x, 0, 150, 2.05, y, 1.8, { c: C(0x2b2f36), nc: 1 }); for (const s of [-1, 1]) B(x, y, 150 + s * 1, 2.05, .3, .18, { c: YEL, nc: 1 }); } addCol(-309, 0, 149, -291, 1.6, 151);
  addCol(-344, 1.4, 147.4, -309, 7, 152.6); for (const [x, z] of [[-290, 146], [-288, 145], [-292, 154.4], [-284, 145.4]]) B(x, 0, z, 1.5, 1.4, 1.5, { c: C(0xc79a63) }); B(-286, 0, 146.4, 4, .1, 1, { c: YEL, nc: 1 });
  board(-262, 5, 90 + 74.5, 9.6, 5.4, 2, { hi: 1 });
}
// ── 주식회사 잡았네모 본사: 현상금 1억을 넘기면 땅에서 솟는다
function buildHQ() {
  REGN = 'H'; const { x, z, w, h } = HQ, pu = C(0x6a35cf); B(x, 0, z, w + 2, 5, w + 2, { c: pu, nc: 1, lo: .7 }); B(x, 5, z, w, h - 5, w, { s: 'w_dark', t: 'roof', c: [1.25, .95, 1.75], nc: 1 }); for (const a of [-1, 1]) for (const c of [-1, 1]) B(x + a * w / 2, 5, z + c * w / 2, 1.2, h - 4, 1.2, { c: pu, nc: 1 });
  B(x, h, z, w + 1.4, 1.2, w + 1.4, { c: pu, nc: 1 }); for (let f = 0; f < 4; f++) { wall(f, [x - w / 2, z - w / 2, x + w / 2, z + w / 2], 0, h - 9, 14, 4.6, uvN('잡았네모'), 'sign', .7); wall(f, [x - w / 2 - 1, z - w / 2 - 1, x + w / 2 + 1, z + w / 2 + 1], 0, 1.6, 9, 2.4, uvN('잡았네모'), 'sign', .3); }
  B(x, h + 1.2, z, 8, 8, 8, { c: C(0xf4f4f8), nc: 1 }); B(x, h + 3.2, z, 4, 4, 8.3, { c: pu, nc: 1 }); B(x, h + 3.2, z, 8.3, 4, 4, { c: pu, nc: 1 }); REGN = 'S';
}

// ───────────────────────── 부산 ─────────────────────────
const BV = [-120, -40, 40, 120, 176], BH = [486, 540, 594, 650];
const DB = {
  seomyeon: { L: [14, 20], h: [22, 46], st: ['glass', 'office', 'cream', 'dark'], sg: .9, led: .35, sn: ['서면', '돼지국밥', '밀면'] }, nampo: { L: [10, 14], h: [9, 19], st: ['cream', 'mint', 'brick2', 'grey'], sg: 1, led: .2, sn: ['남포동', '씨앗호떡', '부산어묵', '회센터'] },
  gwangan: { L: [12, 16], h: [10, 22], st: ['mint', 'cream', 'glass2', 'brick2'], sg: .95, led: .2, sn: ['광안리커피', '회센터', '밀면'] }, haeundae: { L: [14, 20], h: [26, 60], st: ['glass', 'glass2', 'office'], sg: .6, led: .3, sn: ['해운대횟집', '광안리커피'] }, sasang: { L: [14, 20], h: [9, 18], st: ['grey', 'brick', 'cream'], sg: .7, led: 0, sn: ['부산역', '부산어묵', '돼지국밥'] } };
const distB = (x, z) => x > 126 ? 'haeundae' : x > 40 ? (z > 540 ? 'gwangan' : 'haeundae') : z > 594 ? 'nampo' : x > -40 ? 'seomyeon' : z > 540 ? 'nampo' : 'sasang';
function busanName(x, z) { if (x > 154 && z > 690) return '어느아파트'; if (z > 640 && x > 48 && x < 156) return '광안대교'; if (z > 598 && x > 46 && x < 156) return '광안리 바다'; if (x < -128 && z > 544) return '감천문화마을'; if (x < -128) return '김해 들판'; if (abs(x + 80) < 32 && abs(z - 622) < 22) return '용두산'; if (z > 602 && x < 40) return '자갈치'; if (x > 126) return '해운대'; return { seomyeon: '서면', nampo: '남포동', gwangan: '광안리', haeundae: '수영', sasang: '사상' }[distB(x, z)]; }
function landB(x, z) { // 0 이하면 땅, 양수면 바다로 나간 칸 수
  const lim = x < 50 ? 664 : x < 154 ? 606 : 760, d = floor((z - lim) / 2) + 1; if (d <= 0) return 0; const ramp = x >= 50 && x < 154 || abs(((x + 400) % 44) - 22) < 4; return ramp ? d : 99;
}
function buildBusan() {
  const { type, h, own, br, nav } = G_, c0 = cols.length, r0 = roofs.length, wh = C(0xf2f4f6);
  area(-220, 440, 220, 742, (k, x, z) => {
    type[k] = T.ALLEY; own[k] = 0; h[k] = 0; const d = landB(x, z);
    if (d > 0) { type[k] = d > 6 ? T.BED : x > 50 && x < 154 ? T.PAL : T.STONE; h[k] = -min(7, d); own[k] = 1; } else if (z > 594 && x > 50 && x < 154) { type[k] = T.PAL; own[k] = 1; }
    if (z < 464) { const t = 464 - z, m = 1 + .5 * sin(x * .04 + 2) + .3 * sin(x * .1); h[k] = clamp(floor((3 + t * 1.3) * m), 3, 120); type[k] = h[k] > 38 ? T.ROCK : T.GRASS; own[k] = 1; }
    if (x < -130 && z > 548 && z < 650 && d <= 0) { h[k] = min(42, floor((-130 - x) * .5) + 1); own[k] = 1; if (x < -210) { h[k] += floor((-210 - x) * 1.6); type[k] = T.GRASS; } }
    if (x < -130 && z > 650 && d <= 0) own[k] = 1;
  });
  // 도로·보도
  const V_ = [[-120, 466, 660], [-40, 466, 660], [40, 466, 660], [120, 466, 600], [176, 466, 650]];
  for (const [x, a, b_] of V_) area(x - 10, a, x + 10, b_, k => { if (!own[k]) type[k] = T.WALK; }); for (const z of BH) area(-220, z - 10, 220, z + 10, k => { if (!own[k]) type[k] = T.WALK; });
  for (const [x, a, b_] of V_) paint(x - 6, a, x + 6, b_, T.ROAD); for (const z of BH) paint(z == 594 || z == 650 ? -126 : -218, z - 6, z == 650 ? 50 : 218, z + 6, T.ROAD); paint(154, 644, 218, 656, T.ROAD);
  area(48, 642, 156, 658, k => { type[k] = T.ROAD; h[k] = 0; br[k] = own[k] = 1; });
  // 예약: 김해 들판·용두산·자갈치·엘시티·광장·등대섬
  paint(-216, 498, -130, 530, T.GRASS); paint(196, 498, 218, 584, T.PLAZA); paint(156, 658, 218, 690, T.PLAZA); area(156, 604, 218, 640, k => { type[k] = T.GRASS; own[k] = 1; }); paint(-30, 606, 30, 642, T.PLAZA); paint(154, 690, 220, 742, T.ALLEY); paint(180, 690, 192, 726, T.PLAZA); paint(158, 694, 176, 706, T.GRASS); paint(196, 694, 216, 706, T.GRASS);
  area(-110, 604, -50, 640, (k, x, z) => { const e = min(30 - abs(x + 80), 18 - abs(z - 622)); type[k] = T.GRASS; own[k] = 1; h[k] = clamp(floor(e / 2) * 2, 0, 10); if (h[k] >= 10) type[k] = T.PLAZA; });
  for (const s of STATIONS_B) paint(s.x - 3, s.z - 4, s.x + 3, s.z + 4, T.WALK);
  // 감천문화마을: 비탈에 쌓인 파스텔 집
  const PAS = [0xf2a7b5, 0x8fd0e8, 0xf7d774, 0xa6dbb0, 0xf4b98a, 0xc4b3ea, 0xf6f1e6, 0x7fb7e6].map(C);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { const x = -139 - i * 10, z = 555 + j * 10 + (i % 2) * 2; if (R() < .08) { pine(x, z, h[cellAt(x, z)] / 2); continue; } let hi = 0, lo = 99; area(x - 3, z - 3, x + 3, z + 3, k => { hi = max(hi, h[k] / 2); lo = min(lo, h[k] / 2); }); const c = pick(PAS), t = hi + pick([2.6, 3, 3.6]); box(x - 3, lo, z - 3, x + 3, t, z + 3, { s: 'w_house', t: 'roof', c, tc: pick(PAS), v: 24 - lo + floor(R() * 3) * 3, u: floor(R() * 8) / 8 }); for (const q of [[x - 3, z - 3, x + 3, z - 2.7], [x - 3, z + 2.7, x + 3, z + 3]]) box(q[0], t, q[1], q[2], t + .4, q[3], { c: wh, nc: 1 }); if (R() < .5) B(x + 1.5, t, z + 1, 1.2, 1.2, 1.2, { c: C(0x3b82c4) }); if (R() < .4) wall(2, [x - 3, z - 3, x + 3, z + 3], 0, t - 1.6, 3.6, .9, uvN('감천문화마을'), 'sign', .08); }
  // 용두산 부산타워
  B(-80, 5, 622, 9, 4, 9, { s: 'w_cream', t: 'roof' }); B(-80, 9, 622, 3.6, 34, 3.6, { c: wh, nc: 1, lo: .85 }); for (const a of [-1.9, 1.9]) for (const c of [-1.9, 1.9]) B(-80 + a, 9, 622 + c, .7, 34, .7, { c: C(0xdfe5ea), nc: 1 }); B(-80, 43, 622, 8, 1.4, 8, { c: wh, nc: 1, bot: 1 }); B(-80, 44.4, 622, 9.6, 3, 9.6, { s: 'w_dark', nc: 1, bot: 1 }); B(-80, 47.4, 622, 10.4, .6, 10.4, { s: 'neon', nc: 1 }); B(-80, 48, 622, 7, 1.6, 7, { c: wh, nc: 1 }); B(-80, 49.6, 622, 3.6, 2, 3.6, { c: C(0xd8232a), nc: 1 }); B(-80, 51.6, 622, .4, 7, .4, { c: wh, nc: 1 });
  // 자갈치시장: 갈매기 지붕
  B(0, 0, 624, 46, 9, 16, { s: 'w_office', t: 'roof', c: [.9, 1, 1.05] }); for (const x of [-15, 0, 15]) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) B(x + s * (6 - i * 1.3), 9 + (4 - i) * .9 + (i ? 0 : .4), 624, 1.5, .9, 17 - i * 1.4, { c: wh, nc: 1, bot: 1 }); wall(0, [-23, 616, 23, 632], 0, 5.2, 20, 3.4, uvN('자갈치시장'), 'sign', .3); wall(1, [-23, 616, 23, 632], 0, 5.2, 20, 3.4, uvN('자갈치시장'), 'sign', .3);
  for (let i = 0; i < 6; i++) { const x = -25 + i * 10; B(x, 0, 638, 3.6, 1, 1.8, { c: C(0xc9cdd2), nc: 1 }); addCol(x - 1.8, 0, 637, x + 1.8, 3, 639); for (const a of [-1, 1]) B(x + a * 1.8, 0, 638, .12, 2.6, .12, { c: C(0x777f88), nc: 1 }); B(x, 2.5, 638, 4.2, .3, 3, { c: pick([C(0x2f6fd0), C(0xf0592a), C(0x3fa54a)]), nc: 1, bot: 1 }); for (let q = 0; q < 4; q++) B(x - 1.2 + q * .8, 1, 638, .5, .22, 1, { c: pick([C(0xc3ccd6), C(0xe98a6a), C(0x6f8aa8)]), nc: 1 }); }
  const boat = (x, z, c) => { B(x, -1.5, z, 9, 1.8, 3.4, { c, nc: 1 }); B(x + 4.8, -.7, z, 1.8, 1.2, 2.2, { c, nc: 1 }); B(x - 1.5, .3, z, 3.4, 2.2, 2.4, { c: wh, nc: 1 }); B(x - 1.5, 1.3, z, 3.5, .7, 2.5, { s: 'w_dark', nc: 1 }); B(x + 1.4, .3, z, .2, 4.4, .2, { c: C(0x7a4a28), nc: 1 }); addCol(x - 4.5, -2, z - 1.7, x + 4.5, .3, z + 1.7); }; for (const [x, z, c] of [[-88, 670, 0x2f6fd0], [-30, 671, 0xd8432a], [-10, 676, 0x3f8f5a], [28, 670, 0x2f6fd0], [92, 690, 0xf2c12e], [120, 706, 0xd8432a]]) boat(x, z, C(c));
  // 광안대교: 케이블 위를 걸어 주탑까지
  const cab = x => x < 78 ? 1.4 + (x - 53) * .824 : x > 126 ? 1.4 + (151 - x) * .824 : 10 + 12 * ((x - 102) / 24) ** 2;
  for (const s of [-1, 1]) { rail(102, 650 + s * 7.7, 1, 104, 0, 1.35, C(0xdfe6ec)); const z = 650 + s * 9.2; for (let x = 53; x <= 151; x++) { const y = cab(x); B(x, y - .5, z, 1.06, .5, .62, { c: wh, nc: 1, bot: 1 }); const c = addCol(x - .53, y - .5, z - .31, x + .53, y, z + .31); c.beam = 2; if (x % 6 == 0) B(x, 0, z, .1, y - .4, .1, { c: C(0xb9c4cf), nc: 1 }); if (x % 4 == 0) B(x, y - .75, z, .3, .22, .3, { s: 'neon', nc: 1, bot: 1 }); } for (const x of [53, 151]) B(x, -2, z, 2, 3.4, 1.2, { c: C(0xc3ccd6), nc: 1 }); area(50, z - 1.4, 156, z + 1.4, () => { }); }
  for (const x of [78, 126]) { for (const s of [-1, 1]) { B(x, -4, 650 + s * 10.2, 2.4, 29, 1.4, { c: wh, nc: 1 }); addCol(x - 1.2, -4, 650 + s * 10.2 - .7, x + 1.2, 21.2, 650 + s * 10.2 + .7); } B(x, 13, 650, 2, 2, 20, { c: wh, nc: 1, bot: 1 }); B(x, 22.2, 650, 2.4, 1.6, 21.8, { c: wh, nc: 1, bot: 1 }); addCol(x - 1.2, 22.2, 639, x + 1.2, 23.8, 661); B(x, 23.8, 650, 1, .5, 21, { s: 'neon', nc: 1 }); } for (let x = 56; x < 154; x += 14) for (const s of [-1, 1]) B(x, -4, 650 + s * 5, 2, 3.1, 1.6, { s: 'conc', nc: 1 });
  // 해운대 초고층 세 동
  for (const [z, q] of [[506, 88], [540, 104], [574, 82]]) for (let i = 0; i < 4; i++) { const w = 15 - i * .8; B(207, i * q / 4, z, w, q / 4, w, { s: 'w_sky', t: 'roof', c: [.9, 1, 1.05], u: i / 8 }); }
  // 어느아파트: 세이프존은 101동 현관
  { const g = C(0x2f6b4f), ap = (x, z, w, d, H, n, f) => { B(x, 0, z, w, 4, d, { s: 'conc', c: [.9, .9, .88], nc: 1 }); B(x, 4, z, w, H, d, { s: 'w_apt', t: 'roof', tc: C(0x9aa0a6), nc: 1 }); B(x, 4 + H, z, w + .6, 1.2, d + .6, { c: C(0xd8a58f), nc: 1 }); B(x, 5.2 + H, z, 4, 2.6, 4, { c: wh, nc: 1 }); addCol(x - w / 2, 0, z - d / 2, x + w / 2, 5 + H, z + d / 2); for (const q of [0, 1, 2, 3]) wall(q, [x - w / 2, z - d / 2, x + w / 2, z + d / 2], 0, q == f ? 15 : H - 4, 8.6, 2.6, uvN(n), 'sign', .2); };
    ap(186, 731, 30, 10, 54, '101동', 1); ap(163, 722, 10, 26, 45, '102동', 2); ap(210, 722, 10, 26, 48, '103동', 3);
    B(186, 0, 725.4, 6, 3.6, 1, { c: g }); B(186, 0, 724.8, 3, 2.9, .3, { s: 'glow', nc: 1 }); B(186, 3.6, 723.8, 8, .4, 4.4, { c: wh, nc: 1, bot: 1 }); for (const s of [-1, 1]) B(186 + s * 3.6, 0, 722.2, .4, 3.6, .4, { c: wh }); wall(1, [183, 725, 189, 726], 0, 4.1, 5.6, 1.2, uvN('세이프존'), 'sign', 1.2);
    for (const [a, b_] of [[154, 181.4], [190.6, 219]]) { box(a, 0, 690, b_, 2.4, 691, { s: 'stonew' }); box(a, 2.4, 690.2, b_, 3.1, 690.8, { c: g }); } for (const x of [181, 191]) B(x, 0, 690.5, 1.6, 6.4, 1.6, { s: 'stonew' }); B(186, 6.4, 690.5, 12, 1.6, 1.8, { c: g, nc: 1, bot: 1 }); wall(1, [180, 689.6, 192, 691.4], 0, 6.5, 9, 1.4, uvN('어느아파트'), 'sign', .1); wall(0, [180, 689.6, 192, 691.4], 0, 6.5, 9, 1.4, uvN('어느아파트'), 'sign', .1); B(195, 0, 694, 3, 3, 3, { c: wh, t: 'roof', tc: g }); wall(3, [193.5, 692.5, 196.5, 695.5], 0, 2.1, 2.4, .6, uvN('경비실'), 'sign', .08);
    B(166, 0, 700, 1.4, 2.6, 1.4, { c: C(0xf2c12e), nc: 1 }); for (let i = 0; i < 4; i++) B(168 + i * .9, 1.9 - i * .5, 700, .95, .3, 1.2, { c: C(0xd8432a), nc: 1 }); B(161.5, 0, 698, .2, 2.6, .2, { c: C(0x2f6fd0), nc: 1 }); B(161.5, 0, 703, .2, 2.6, .2, { c: C(0x2f6fd0), nc: 1 }); B(161.5, 2.6, 700.5, .2, .2, 5.4, { c: C(0x2f6fd0), nc: 1 }); for (const z of [699.4, 701.6]) { B(161.5, .6, z, .9, .1, .5, { c: C(0xf2c12e), nc: 1 }); for (const a of [-.4, .4]) B(161.5 + a, .6, z, .05, 2, .05, { c: C(0x777777), nc: 1 }); }
    for (const [x, c] of [[199, 0xd9dadb], [203, 0x24272c], [207, 0xb52b2b], [211, 0xf2f3f4]]) { B(x, .3, 709.6, 1.9, .7, 4, { c: C(c), nc: 1 }); B(x, 1, 709.4, 1.6, .55, 2.1, { c: C(0x5b7f95), nc: 1 }); addCol(x - .95, 0, 707.6, x + .95, 1.5, 711.6); for (const a of [-.8, .8]) for (const q of [-1.3, 1.3]) B(x + a, 0, 709.6 + q, .3, .6, .6, { c: C(0x16181d), nc: 1 }); flat(x - 1.8, 706.6, x - 1.7, 712.6, WH); }
    for (const x of [178, 194]) for (const z of [700, 708, 716]) tree(x, z, 0, 'leafG'); for (const z of [704, 714]) { lamp(180, z, 1, 0); lamp(192, z, -1, 0); } rail(154.4, 716, 0, 50, 0, 1.2, wh); }
  for (let i = 0; i < 8; i++) { const w = 4.4 - i * .28; B(118, -2 + i * 2.2, 726, w, 2.2, w, { c: i % 2 ? wh : C(0xd8232a), nc: 1 }); } B(118, 15.6, 726, 3, 1.8, 3, { s: 'glow', nc: 1 }); B(118, 17.4, 726, 3.4, .8, 3.4, { c: C(0xd8232a), nc: 1 }); B(118, -3, 726, 12, 1.6, 10, { s: 'stone', nc: 1 });
  for (const x of [162, 210]) lamp(x, 684, 0, -1); for (const x of [170, 202]) B(x, 0, 687.6, 8, .5, 1, { c: C(0x8a7f70) });
  // 김해 들판: 터미널과 착륙 표시
  B(-203, 0, 516, 12, 7, 22, { s: 'w_glass', t: 'roof', tc: C(0xc9ced3) }); wall(2, [-209, 505, -197, 527], 0, 4, 12, 2.4, uvN('항공우편'), 'sign', .3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; flat(DROP.x + cos(a) * 7 - .7, DROP.z + sin(a) * 7 - .7, DROP.x + cos(a) * 7 + .7, DROP.z + sin(a) * 7 + .7, WH); }
  stationModels(STATIONS_B, 8);
  // 일반 건물
  fillBlocks([-126, ...BV.slice(0), 220], [[466, 486], [486, 540], [540, 594], [594, 650]], (x, z) => x < -120 ? null : DB[distB(x, z)], { x0: -126, x1: 194, z0: 468 });
  // 나무·가로등·난간·신호등
  const wf = (x, z) => { const k = cellAt(x, z); return k >= 0 && type[k] == T.WALK && !own[k]; };
  for (const x of BV) for (let z = 476; z < 660; z += 12) for (const s of [-1, 1]) if (wf(x + s * 7, z)) floor(z / 12) & 1 ? tree(x + s * 7.2, z, 0, 'leafG') : lamp(x + s * 7.2, z, -s, 0); for (const z of BH) for (let x = -210; x < 216; x += 12) for (const s of [-1, 1]) if (wf(x, z + s * 7)) floor(x / 12) & 1 ? tree(x, z + s * 7.2, 0, 'leafG') : lamp(x, z + s * 7.2, 0, -s);
  for (let i = 0; i < 40; i++) { const x = rr(-108, -52), z = rr(606, 638), k = cellAt(x, z); if (h[k] > 0 && h[k] < 10) (R() < .5 ? pine : tree)(x, z, h[k] / 2, 'leafP2'); } for (let i = 0; i < 14; i++) pine(rr(158, 216), rr(606, 636), 0); for (let i = 0; i < 10; i++) tree(rr(-214, -190), rr(500, 503), 0, 'leafG');
  for (const x of BV) for (const z of BH) { if (x > 100 && x < 150 && z > 600) continue; crossing(x, z); signal(x, z); } for (const x of BV) for (const z of [513, 567, 622]) for (const s of [-1, 1]) if (R() < .7) guard(x + s * 7, z, 0, 10); for (const z of BH) for (const x of [-80, 0, 80, 148]) for (const s of [-1, 1]) if (R() < .7) guard(x, z + s * 7, 1, 10);
  rail(76, 601.5, 1, 44, 0, 1.16, wh); rail(130, 601.5, 1, 36, 0, 1.16, wh);   // 광안리 산책로 난간
  for (const [x, a, b_] of V_) for (let z = a + 4; z < b_; z += 3) { if (nearX(z, BH)) continue; flat(x - .22, z, x - .08, z + 3, YL); flat(x + .08, z, x + .22, z + 3, YL); } for (const z of BH) for (let x = z > 590 ? -124 : -216; x < 214; x += 3) { if (nearX(x, BV) && !(x > 100 && x < 150 && z == 650)) continue; flat(x, z - .22, x + 3, z - .08, YL); flat(x, z + .08, x + 3, z + .22, YL); }
  board(-128.5, 5, 566, 9.6, 5.4, 2, { hi: 1 }); board(170, 5.2, 640.6, 9.6, 5.4, 1, { hi: 1 }); board(-168, 5, 532.5, 9.6, 5.4, 1, { hi: 1 });
  const fence = (a, c, d, e) => box(a, 0, c, d, 2.6, e, { s: 'fence', rep: 4 }); fence(-220, 464, -218, 548); fence(218, 464, 220, 742); fence(154, 740, 220, 742);
  // 배경: 금정산 자락, 양옆 산, 수평선의 섬과 배
  for (let i = 0; i < 70; i++) for (let j = 0; j < 7; j++) { const x = -276 + i * 8, z = 436 - j * 9, H = round((22 + 18 * Math.exp(-(((x + 60) / 70) ** 2)) * (1 + j * .3) + 7 * sin(x * .06 + j) + j * 2.6) / 2) * 2; B(x, 0, z, 8, H, 9, { s: H > 56 ? 'rockw' : 'hill', nc: 1, c: [.95 - j * .02, .97 - j * .02, 1] }); }
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const z = 444 + i * 9; if (s > 0 && z > 660) continue; const H = round((10 + 10 * sin(z * .05 + s) ** 2 + j * 7) / 2) * 2; B(s * (226 + j * 10), 0, z, 11, H, 9, { s: 'hill', nc: 1, c: [.93, .97, .98] }); }
  for (const [x, z, w, H] of [[320, 800, 26, 14], [342, 806, 16, 22], [366, 802, 14, 12], [-120, 860, 70, 26], [-160, 870, 50, 38], [-90, 868, 40, 16]]) B(x, -3, z, w, H, w * .7, { s: 'hill', nc: 1 }); for (const [x, z] of [[60, 880], [180, 940]]) { B(x, -2, z, 60, 8, 12, { c: C(0xb5342c), nc: 1 }); for (let i = 0; i < 5; i++) B(x - 20 + i * 9, 6, z, 8, 5, 10, { c: pick([C(0x2f6fd0), C(0xf2c12e), C(0x3f8f5a), C(0xe07b2f)]), nc: 1 }); B(x + 25, 6, z, 6, 11, 10, { c: wh, nc: 1 }); }
  groundMesh(332, GH); buildNav(-220, 440, 220, 742, c0); area(-220, 440, 220, 464, k => { nav[k] = 1; }); placeRoofThings(r0);
}
