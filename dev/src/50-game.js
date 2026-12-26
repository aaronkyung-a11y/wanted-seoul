// ───────────────────────── 게임 상태 ─────────────────────────
const GRAV = 24;
const BOUNTY = [1e6, 5e6, 2e7, 6e7, 1.2e8, 3e8, 7e8, 2e9, 5e9, 1e10];
const bountyOf = d => { const b_ = G.ep == 2 ? BOUNTY2 : BOUNTY; return d <= b_.length ? b_[d - 1] : b_[b_.length - 1] * 2 ** (d - b_.length); };
const NEWS = ['용의자 이안, 노란 후드티 차림. 현상금 100만원', '목격 신고 폭주… 배달 라이더들도 추격 합류', '전문 현상금 사냥꾼, 서울로 집결', '정체불명의 비밀요원들, 곳곳에서 목격', '1억 돌파. 추격 전문 회사 "잡았네모" 설립', '잡았네모, 드론과 방패팀 투입. 주가 상한가', '"퇴근 대신 추격" 직장인 휴가 신청 급증', '현상금 20억. 시민 절반이 거리로', '미국 FBI, 방패 부대 열 명 급파', '현상금 100억. 이제 모두가 쫓고 있다'];
const newsOf = d => (G.ep == 2 ? NEWS2 : NEWS)[d - 1] || '현상금이 또 두 배로. 이제 모두가 쫓고 있습니다';
const DIFF = { easy: { n: '쉬움', cap: .65, grab: .6, sp: .92 }, normal: { n: '보통', cap: 1, grab: 1, sp: 1 }, hard: { n: '어려움', cap: 1.35, grab: 1.3, sp: 1.05 } };
const LM = [   // 부산행 송장을 뽑는 택배 지점
  { k: 'label', n: '청계천', x: -26, z: -72, f: '원자를 끝까지 쪼개면 마지막에 남는 건 점이 아니었다.' },
  { k: 'label', n: '강남', x: 72, z: 183, f: '지금까지 진짜 동그라미를 본 사람은 아무도 없다.' },
  { k: 'label', n: '동대문', x: 156, z: -60, f: '곡선이라 믿었던 것도 전부 쌓아 올린 계단이었다.' },
  { k: 'label', n: '홍대', x: -176, z: -72, f: '우주의 크기를 재면 언제나 딱 떨어지는 정수가 나온다.' }];
const TRUTH = '세상 모든 것은 네모다. 그리고 네모를 이해한 사람은, 무엇이든 쌓을 수 있다.';
const UPS = {
  kick: { n: '강철 발차기', d: '발차기가 더 세고 멀리 날림', i: 'kick' }, spin: { n: '회전 발차기', d: '발차기가 뒤에도 맞음 (두 명까지)', i: 'kick', m: 1 }, wave: { n: '장풍', d: '밀치기 범위 +35%', i: 'push' }, cool: { n: '빠른 손', d: '밀치기 대기 시간 -30%', i: 'push' },
  lung: { n: '강철 폐', d: '달리기 체력 +45%', i: 'run' }, fast: { n: '번개 다리', d: '이동 속도 +8%', i: 'run' }, dbl: { n: '이중 점프', d: '공중에서 한 번 더 점프', i: 'jump', m: 1 }, wall: { n: '벽돌공', d: '블록 벽이 넓어지고 대기 시간 -35%', i: 'wall' }, dodge: { n: '잔상', d: '회피 대기 시간 -30%, 체력을 덜 씀', i: 'dodge' }, slip: { n: '미꾸라지', d: '체포 게이지가 25% 천천히 참', i: 'free' }, park: { n: '파쿠르', d: '벽 차기 6번, 사다리와 난간 오르기 빨라짐', i: 'jump', m: 1 }, drive: { n: '운전 실력', d: '뺏어 탄 차의 기름과 내구도 +40%', i: 'car' }, food: { n: '한국인은 밥심', d: '음식 회복량 +60%', i: 'food' } };
// 추격자: 속도, 체력, 등장일
const HT = {
  c: { n: '시민', sp: 5.7, hp: 1, h: 0 }, r: { n: '배달 라이더', sp: 10.4, hp: 1, h: 'rider', t: 't_rider', a: 'a_rider', l: 'l3' }, b: { n: '현상금 사냥꾼', sp: 6.7, hp: 2, h: 'bounty', t: 't_bounty', a: 'a_bounty', l: 'l1' },
  g: { n: '곤돌라 사공', sp: 6.1, hp: 2, h: 'gond', t: 't_gond', a: 'a_gond', l: 'l3' }, k: { n: '가면 추격자', sp: 7.2, hp: 2, h: 'masq', t: 't_masq', a: 'a_masq', l: 'l3' },
  e: { n: '잡았네모 직원', sp: 6.5, hp: 2, h: 'emp', t: 't_emp', a: 'a_emp', l: 'l3' }, m: { n: '잡았네모 팀장', sp: 6.3, hp: 3, h: 'mgr', t: 't_mgr', a: 'a_mgr', l: 'l3' }, s: { n: '잡았네모 방패팀', sp: 5.9, hp: 3, h: 'swat', t: 't_swat', a: 'a_swat', l: 'l_swat' }, f: { n: 'FBI 방패 부대', sp: 6.4, hp: 2, h: 'fbi', t: 't_fbi', a: 'a_fbi', l: 'l3' }, a: { n: '비밀요원', sp: 7.5, hp: 3, h: 'agent', t: 't_agent', a: 'a_agent', l: 'l3' }, d: { n: '잡았네모 드론', sp: 8, hp: 1 } };
const mixOf = d => G.ep == 2 ? { c: max(1, 5 - d * .4), g: d > 1 ? 1.7 : .4, b: d > 2 ? 1.1 : 0, k: d > 2 ? .8 + d * .25 : 0, e: G.co ? 1.5 + d * .3 : 0, s: G.co && d > 4 ? 1.2 : 0, m: G.co && d > 4 ? .6 : 0 } : ({ c: max(1, 6 - d * .35), r: d > 1 ? 1.4 : 0, b: d > 2 ? 1.8 : 0, a: d > 3 ? .6 + d * .2 : 0, e: G.co ? 1.4 + d * .3 : 0, s: G.co && d > 5 ? 1 + d * .12 : 0, m: G.co && d > 5 ? .6 : 0 });
const ep2x = () => G.ep != 2 ? 1 : G.diff == 'easy' ? 1 : G.diff == 'hard' ? 3 : 2;
const hordeX = () => G.ep == 2 && G.diff == 'hard' ? 1 + .14 * crew.length : 1;   // 가족이 세진 만큼 어려움에서는 더 몰려온다
const capOf = d => min(46, hordeX() * (G.ep == 2 ? 3 + d * 5 : d < 2 ? 3 : 2 + d * 2.5) * DIFF[G.diff].cap) * teamCap();

const G = { ep: 1, got: [], tg: -1, fbn: 0, splash: 0, mode: 'title', day: 1, t: 0, pieces: 0, up: 0, ups: {}, diff: 'normal', kos: 0, time: 0, bounty: 1e6, shown: 1e6, endless: false, hunters: [], peds: [], cars: [], props: [], items: [], fx: [], rings: [], shots: [], marks: [], walls: [], drones: [], boss: null, combo: 0, comboT: 0, spawnT: 2, subT: 0, shake: 0, stop: 0, calm: 0, grabbers: 0, hintT: 0, clock: 0, tips: {} };
const P = { x: -40, y: 0, z: -117, vx: 0, vy: 0, vz: 0, yaw: PI, r: .32, h: 1.8, st: 100, gauge: 0, kickT: 9, pushT: 9, kickCd: 0, pushCd: 0, wallCd: 0, run: false, tired: false, ground: true, jumps: 0, phase: 0, sp: 0, fly: 0, down: 0, inv: 0, snare: 0, hide: 0, ride: 0, strug: 0, swim: false, air: 0, tum: 0, flash: 0, lT: 0, lx: 0, lz: 0, ls: 0, box: null, beam: null, beamT: 0, wob: 0, climb: null, man: null, zip: null, veh: null, roof: -1, roll: 0, wj: 0, peak: 0, pull: 0 };
const inp = { x: 0, y: 0, tap: {} };
const U = k => G.ups[k] || 0, pushMax = () => RL[role()].cd * .7 ** U('cool') * (hasCrew(2) ? .5 : 1);
const stMax = () => 100 * (1 + .45 * U('lung'));

// ── 몸 움직이기(충돌)
function gmax(x, z, r) { let m = -99; for (let i = -1; i < 2; i += 2) for (let j = -1; j < 2; j += 2) { const k = cellAt(x + i * r, z + j * r); if (k < 0 || G_.type[k] == VOID) return 99; const h = G_.h[k] / 2; if (h > m) m = h; } return m; }
const uBr = (e, k) => e && e.y < -.7 && G_.br[k] && G_.h[k] >= 2;   // 물에 있을 때 다리 밑
function gmaxU(e, x, z, r) { if (!e || !(e.y < -.7) || G.reg != 'V') return gmax(x, z, r); let m = -99; for (let i = -1; i < 2; i += 2) for (let j = -1; j < 2; j += 2) { const k = cellAt(x + i * r, z + j * r); if (k < 0 || G_.type[k] == VOID) return 99; const h = uBr(e, k) ? -2.5 : G_.h[k] / 2; if (h > m) m = h; } return m; }
function solid(x, z, r, lo, hi, me) {
  if (gmaxU(me, x, z, r) > lo) return true;
  const a = floor((x - r - X0) / HS), c = floor((x + r - X0) / HS), d = floor((z - r - Z0) / HS), e = floor((z + r - Z0) / HS);
  for (let j = max(0, d); j <= min(HZ - 1, e); j++) for (let i = max(0, a); i <= min(HX - 1, c); i++) for (const q of hash[j * HX + i]) if (q.x0 < x + r && q.x1 > x - r && q.z0 < z + r && q.z1 > z - r && q.y1 > lo && q.y0 < hi && !(q.beam && me && me.st == 'fly')) return true;
  if (me === P) for (const q of G.cars) if (q.c && q.c.x0 < x + r && q.c.x1 > x - r && q.c.z0 < z + r && q.c.z1 > z - r && q.c.y1 > lo && !(q.c.x0 < P.x + r && q.c.x1 > P.x - r && q.c.z0 < P.z + r && q.c.z1 > P.z - r)) return true;
  return false;
}
function floorY(x, z, r, top, me) {
  let m = gmaxU(me, x, z, r); const a = floor((x - r - X0) / HS), c = floor((x + r - X0) / HS), d = floor((z - r - Z0) / HS), e = floor((z + r - Z0) / HS);
  for (let j = max(0, d); j <= min(HZ - 1, e); j++) for (let i = max(0, a); i <= min(HX - 1, c); i++) for (const q of hash[j * HX + i]) if (q.x0 < x + r && q.x1 > x - r && q.z0 < z + r && q.z1 > z - r && q.y1 <= top && q.y1 > m) m = q.y1;
  if (me === P) for (const q of G.cars) if (q.c && q.c.x0 < x + r && q.c.x1 > x - r && q.c.z0 < z + r && q.c.z1 > z - r && q.c.y1 <= top && q.c.y1 > m) m = q.c.y1;
  return m;
}
const STEP = 1.05;
function moveBody(e, dx, dz, dt) {
  const n = max(1, ceil(max(abs(dx), abs(dz)) / .28)); let hit = false; const sx = dx / n, sz = dz / n, lo = e.y + (e.ground ? STEP : .35), hi = e.y + e.h;
  // 건물 모서리에 어깨가 살짝 걸리면 옆으로 비켜서 돌아간다(주인공만)
  const nip = ax => { for (const o of [.07, -.07, .2, -.2, .36, -.36, .55, -.55, .75, -.75]) { const x = e.x + (ax ? 0 : o), z = e.z + (ax ? o : 0), X = ax ? sx : 0, Z = ax ? 0 : sz; if (solid(x, z, e.r, lo, hi, e) || solid(x + X * 1.5, z + Z * 1.5, e.r, lo, hi, e)) continue; const s = clamp(o, -.07, .07); if (solid(e.x + (ax ? 0 : s), e.z + (ax ? s : 0), e.r, lo, hi, e)) continue; if (ax) e.z += s; else e.x += s; if (abs(o) < .1) { e.x += X; e.z += Z; } return true; } return false; }, as = e === P && P.ground;
  for (let i = 0; i < n; i++) {
    if (!solid(e.x + sx, e.z, e.r, lo, hi, e)) e.x += sx; else if (as && abs(sx) > abs(sz) * 1.3 && nip(1)) continue; else hit = true;
    if (!solid(e.x, e.z + sz, e.r, lo, hi, e)) e.z += sz; else if (as && abs(sz) > abs(sx) * 1.3 && nip(0)) continue; else hit = true;
  }
  const f = floorY(e.x, e.z, e.r, e.y + (e.ground ? STEP + .01 : .36), e);
  e.floor = f;
  if (e.ground && e.vy <= 0) { if (f >= e.y - 1.05) { e.y = f > e.y ? min(f, e.y + dt * 9 + (f - e.y) * .25) : max(f, e.y - dt * 14); } else e.ground = false; }
  if (!e.ground || e.vy > 0) { e.ground = false; e.vy -= GRAV * dt; const ny = e.y + e.vy * dt; if (e.vy > 0 && solid(e.x, e.z, e.r, max(e.y + .4, ny), ny + e.h)) { e.vy = 0; } else e.y = ny; if (e.y <= f && e.vy <= 0) { e.y = f; const v = e.vy; e.vy = 0; e.ground = true; e.landV = v; } }
  return hit;
}

// ── 흐름장 길찾기: 주인공에서 바깥으로 번지는 거리표
const FN = 100, fd = new Int16Array(FN * FN), fq = new Int32Array(FN * FN); let fx0 = 0, fz0 = 0, fT = 0;
function flow(px, pz) {
  const cp = chasePoint(); if (cp) { px = cp.x + cp.nx * .6; pz = cp.z + cp.nz * .6; }
  const cx = cx_(px), cz = cz_(pz); fx0 = cx - FN / 2; fz0 = cz - FN / 2; fd.fill(-1); let a = 0, z = 0; const s = (FN / 2) * FN + FN / 2; fd[s] = 0; fq[z++] = s; const { h, nav, type } = G_, wo = onWater();
  // 막힌 칸(차 위·벽 옆)에 서 있으면 주변 칸도 시작점으로
  while (a < z) {
    const c = fq[a++], i = c % FN, j = (c / FN) | 0, d = fd[c] + 1, gk = (j + fz0) * GW + i + fx0, hc = h[gk];
    for (let q = 0; q < 4; q++) { const ni = i + (q == 0) - (q == 1), nj = j + (q == 2) - (q == 3); if (ni < 0 || nj < 0 || ni >= FN || nj >= FN) continue; const n = nj * FN + ni; if (fd[n] >= 0) continue; const wx = ni + fx0, wz = nj + fz0; if (wx < 0 || wz < 0 || wx >= GW || wz >= GH) continue; const k = wz * GW + wx; if ((nav[k] && !(wo && type[k] == T.BED)) || (hc - h[k] > 2 && d > 1) || h[k] - hc > 7) continue; fd[n] = d; fq[z++] = n; }
  }
  flow.n = z;
}
const onWater = () => P.y < .3 && (P.swim || (P.veh && P.veh.boat) || (P.car && P.car.boat));
const fdAt = (x, z) => { const i = cx_(x) - fx0, j = cz_(z) - fz0; return i < 0 || j < 0 || i >= FN || j >= FN ? -1 : fd[j * FN + i]; };
function flowDir(e, o) {
  const onW = onWater();
  const i = cx_(e.x) - fx0, j = cz_(e.z) - fz0; if (i < 1 || j < 1 || i >= FN - 1 || j >= FN - 1) return false; const c = fd[j * FN + i]; let bst = c < 0 ? 9999 : c, bi = 0, bj = 0;
  for (let a = -1; a < 2; a++) for (let q = -1; q < 2; q++) { if (!a && !q) continue; const n = fd[(j + q) * FN + i + a]; if (n < 0 || onW && G_.nav[(j + q + fz0) * GW + i + a + fx0]) continue; if (a && q && (fd[j * FN + i + a] < 0 || fd[(j + q) * FN + i] < 0)) continue; const v = n + (a && q ? -.1 : 0); if (v < bst) { bst = v; bi = a; bj = q; } }
  if (!bi && !bj) return false; const tx = X0 + (i + fx0 + bi) * CS + 1, tz = Z0 + (j + fz0 + bj) * CS + 1, dx = tx - e.x, dz = tz - e.z, l = hypot(dx, dz) || 1; o.x = dx / l; o.z = dz / l; return true;
}
function clear(ax, az, bx, bz) { const d = hypot(bx - ax, bz - az), n = ceil(d); let ph = null; for (let i = 0; i <= n; i++) { const k = cellAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (k < 0 || G_.nav[k]) return false; const h = G_.h[k]; if (ph !== null && h - ph > 2) return false; ph = h; } return true; }

// ── 효과
const burst = (x, y, z, n, cols, sp = 5, sz = .16, up = 4) => { for (let i = 0; i < n && G.fx.length < 260; i++) { const a = rnd(TAU), s = rnd(.3, 1) * sp; G.fx.push({ x, y, z, vx: cos(a) * s, vz: sin(a) * s, vy: rnd(.3, 1) * up, s: sz * rnd(.6, 1.4), c: pickR(cols), t: 0, l: rnd(.4, .9), r: rnd(TAU) }); } };
const DUST = [C(0xd9d0c0), C(0xc4bbab), C(0xffffff)], SPARK = [C(0xffd23f), C(0xffffff), C(0xff8a3c)], CYAN = [C(0x46e3ff), C(0xb8f6ff), C(0xffffff)], RED = C(0xff3b30);
const ring = (x, y, z, r, c, l = .4) => G.rings.push({ x, y, z, r, c, l, t: 0 });
const tip = (k, s, t = 4) => { if (!G.tips[k]) { G.tips[k] = 1; UI.hint(s, t); } };

// ── 추격자 만들기
const pers = () => { const i = floor(rnd(8)); return { head: skinRow['c' + floor(rnd(8))], body: skinRow['t' + i], arm: skinRow['a' + i], leg: skinRow['l' + floor(rnd(4))] }; };
let NID = 0; const newId = () => { for (let i = 0; i < 91; i++) { NID = (NID + 1) % 91; if (!G.hunters.some(h => h.nid === NID)) break; } return NID; };
function mkHunter(k, x, z, look) {
  const t = HT[k], c = cellAt(x, z), o = { nid: newId(), k, x, z, y: c < 0 ? 0 : G_.h[c] / 2, vx: 0, vz: 0, vy: 0, yaw: 0, r: .32, h: 1.8, hp: t.hp, sp: t.sp * rnd(.93, 1.07) * DIFF[G.diff].sp * (1 + min(.12, (G.day - 1) * .012)), st: 'chase', t: 0, ground: true, phase: rnd(6), cd: rnd(1, 4), stuck: 0, ox: x, oz: z, tum: 0, stun: 0, shield: k == 's', ang: 0, jt: 0, jx: 0, jz: 0, sc: rnd(.95, 1.05) };
  Object.assign(o, look || (t.h ? { head: skinRow[t.h], body: skinRow[t.t], arm: skinRow[t.a], leg: skinRow[t.l] } : pers())); G.hunters.push(o); return o;
}
function spawnPoint(lo, hi) {   // 길로 이어진 곳 중 화면 밖
  for (let i = 0; i < 40; i++) { const n = fq[floor(rnd(flow.n))], d = fd[n]; if (d < lo || d > hi) continue; const x = X0 + (n % FN + fx0) * CS + 1, z = Z0 + (((n / FN) | 0) + fz0) * CS + 1, dx = x - P.x, dz = z - P.z, l = hypot(dx, dz); if (l < 20) continue; const f = (-sin(cam.yaw) * dx - cos(cam.yaw) * dz) / l; if (f > .55 && l < 46) continue; return [x, z]; } return null;
}
const lineOf = { c: ['저기 있다!', '현상금이다!', '잡으면 대박!', '거기 서!', '노란 후드티!'], r: ['배달보다 이게 낫지!', '비켜요 비켜!'], b: ['넌 내 돈이야.', '얌전히 와라.'], e: ['잡았네모입니다!', '이번 달 실적!', '성과급이다!'], m: ['실적 올려!', '오늘 안에 잡아!'], g: ['노 맛 좀 볼래!', '페르마! 거기 서!', '손님, 요금 내셔야지!'], k: ['가면은 우리가 원조지.', '후후후…'], s: ['방패팀 전진!'], a: ['목표 확인.', 'USB를 넘겨라.'] };
function convert(p) { const h = mkHunter('c', p.x, p.z, { head: p.head, body: p.body, arm: p.arm, leg: p.leg }); h.y = p.y; h.st = 'spot'; h.t = 0; h.yaw = atan2(P.x - h.x, P.z - h.z); UI.say(h, '!? ' + fmtB(G.bounty) + '!', 1.4); SFX.alert(); }

// ── 맞았을 때
function hitH(h, dx, dz, pw, up, dmg, src) {
  if (h.net) return netHit(h, dx, dz, pw, up, dmg, src);
  if (h.st == 'fly' || h.st == 'out' || h.st == 'rope') return false; delete h.tg; const l = hypot(dx, dz) || 1; dx /= l; dz /= l;
  if (h.shield && src == 'kick' && h.stun <= 0 && h.st != 'low') { const f = sin(h.yaw) * -dx + cos(h.yaw) * -dz; if (f > .2 && !U('kick')) { h.vx = dx * 5; h.vz = dz * 5; h.stun = .25; SFX.clang(); burst(h.x, h.y + 1.1, h.z, 5, SPARK, 4); UI.pop('팅!', h.x, h.y + 2, h.z); tip('shield', '방패는 발차기를 막는다. 밀치기로 먼저 무너뜨리자'); return false; } }
  if (h.st == 'grab') { G.grabbers--; }
  if (h.k == 'f' && src == 'car' && !P.veh) return false; if (h.k == 'f') {   // FBI: 방패가 첫 충격을 받아 낸다. 가족의 공격은 절반만 통한다
    if (/dog|cam|pot|bash|wall|body/.test(src)) { pw *= .4; up *= .6; dmg *= .28; } if (h.shield && src != 'kick' && src != 'car') { h.shield = false; h.stun = 1.3; h.vx = dx * pw * .5; h.vz = dz * pw * .5; for (let i = 0; i < 3; i++) burst(h.x, h.y + 1, h.z, 4, [C(0x1a2036), C(0xf5c518), C(0x2c333d)], 5, .25); SFX.clang(); UI.pop('방패 파괴!', h.x, h.y + 2.2, h.z); tip('fbs', '방패가 부서졌다! 지금 걷어차자', 3); return true; }
  }
  if (h.shield && src != 'kick') { h.shield = false; for (let i = 0; i < 3; i++) burst(h.x, h.y + 1, h.z, 4, [C(0x5b7187), C(0x2c333d)], 5, .25); }
  h.hp -= dmg; h.st = 'fly'; h.t = 0; h.vx = dx * pw; h.vz = dz * pw; h.vy = up; h.ground = false; h.y += .1; h.nb = src == 'kick' || src == 'slide' ? 1 : 0; h.spin = rnd(7, 12) * (Math.random() < .5 ? -1 : 1); h.yaw = atan2(-dx, -dz);
  if (h.k == 'r' && !h.foot) { h.foot = true; h.sp = 5.8 * DIFF[G.diff].sp; h.hp = max(h.hp, 1); G.props.push({ k: 'moto', x: h.x, y: h.y + .4, z: h.z, vx: dx * pw * .8, vz: dz * pw * .8, vy: up * .7, live: 1, ry: h.yaw, rx: 0, sx: rnd(-9, 9), l: 1.6 }); }
  return true;
}
function koCheck(h) { if (h.hp <= 0) { h.st = 'out'; h.t = 0; G.kos++; UI.say(h, pickR(['포기…', '아이고 허리야', '현상금 안 받아!', '항복!']), 1.1); } }
const comboUp = n => { G.combo += n; G.comboT = 2.6; if (G.combo > 2) UI.combo(G.combo); };

// ── 기술
const act = {
  kick() { if (P.cage > 0) return SFX.no(); if (P.box) return boxAct('kick'); if (P.veh && P.veh.k != 'moto') { SFX.horn(); for (const p of G.peds) if (hypot(p.x - P.x, p.z - P.z) < 14) p.fear = 1.6; return; } if (P.fly > 0 || P.down > 0 || P.kickCd > 0 || P.man || P.zip) return; P.kickT = 0; NET.kc = ((NET.kc || 0) + 1) % 100; P.kickCd = role() == 3 ? .58 : .5; P.kicked = false; role() == 1 ? SFX.bark() : SFX.swing(); let b = null, bd = 3.6; const see = (x, z, y) => { const d = hypot(x - P.x, z - P.z); if (d < bd && abs(y - P.y) < 3) { bd = d; b = [x, z]; } }; for (const h of foes()) if (h.st != 'fly' && h.st != 'out' && h.st != 'down') see(h.x, h.z, h.y); for (const p of G.props) if (!p.live && p.k != 'moto') see(p.x, p.z, p.y); for (const d of G.drones) if (!P.ground) see(d.x, d.z, d.y - 1.5); if (b && !P.veh && !P.climb) P.yaw = atan2(b[0] - P.x, b[1] - P.z); const f = (P.ground ? 4 : 7) + (role() == 1 ? 6 : 0); P.lx = sin(P.yaw) * f; P.lz = cos(P.yaw) * f; P.lT = .16; if (P.veh || P.climb) P.lT = 0; if (P.ride > 0) P.ride = min(P.ride, 0); },
  kickHit() {
    const fx = sin(P.yaw), fz = cos(P.yaw), air = !P.ground, fast = P.sp > 7.5, ro = role(), R_ = (air ? 2.8 : 2.25) + U('kick') * .2 + (ro == 1 ? .3 : ro == 4 ? .5 : 0), pw = ((air ? 11.5 : fast ? 10 : 7.6) + U('kick') * 2.4) * (ro == 3 ? 1.2 : ro == 4 ? .9 : 1); let n = 0; const dmg = ((air ? 1.25 : fast ? 1 : .7) + U('kick') * .45) * (ro == 3 ? 1.25 : ro == 4 ? .9 : 1), up = air || fast ? 5.6 : 4.2;
    let hn = 0; for (const h of foes().map(h => [hypot(h.x - P.x, h.z - P.z) - (h.st == 'grab' ? 2 : 0), h]).sort((a, c) => a[0] - c[0]).map(a => a[1])) { if (hn > 1) break; const dx = h.x - P.x, dz = h.z - P.z, d = hypot(dx, dz); if (d > R_ || abs(h.y - P.y) > 2.2) continue; if (!U('spin') && !P.veh && h.st != 'grab' && d > .8 && (dx * fx + dz * fz) / d < .15) continue; if (hitH(h, dx + fx * 1.5, dz + fz * 1.5, pw * rnd(.9, 1.1), up * rnd(.9, 1.15), dmg, 'kick')) { n++; hn++; UI.pop(pickR(ro == 1 ? ['왈!', '앙!', '콱!'] : ro == 4 ? ['땡!', '깡!', '텅!'] : ['퍽!', '빡!', '뻥!', '쾅!']), h.x, h.y + 2, h.z); burst(h.x, h.y + 1.1, h.z, 8, SPARK, 6); } }
    for (const p of G.props) { if (p.live || p.k == 'moto') continue; const dx = p.x - P.x, dz = p.z - P.z, d = hypot(dx, dz); if (d > R_ + .3 || abs(p.y - P.y) > 2 || (d > .8 && (dx * fx + dz * fz) / d < 0)) continue; kickProp(p, fx, fz, 14 + U('kick') * 3); n++; }
    for (const d of G.drones) { const q = hypot(d.x - P.x, d.z - P.z); if (q < 3.4 && abs(d.y - P.y - 1.2) < 2.6 && d.st != 'fall') { d.st = 'fall'; d.vx = fx * 9; d.vz = fz * 9; d.vy = 4; n++; G.kos++; UI.pop('격추!', d.x, d.y + 1, d.z); burst(d.x, d.y, d.z, 14, SPARK, 6); } }
    if (boardHit(fx, fz)) n++;
    if (n) { SFX.hit(); G.stop = .055 + min(.05, n * .012); G.shake = max(G.shake, .28 + n * .06); comboUp(n); buzz(18); }
  },
  push() {
    if (P.cage > 0) return SFX.no(); if (P.box) return boxAct('push');
    if (P.veh && P.veh.k != 'moto') return SFX.horn();
    if (G.grabbers > 0) { P.strug += .24; SFX.tug(); G.shake = max(G.shake, .1); if (P.strug >= 1 || P.pushCd <= 0) return act.shake(P.pushCd <= 0); return; }
    if (P.fly > 0 || P.down > 0 || P.pushCd > 0) { if (P.pushCd > 0) SFX.no(); return; } act.shake(true);
  },
  shake(full) {
    P.pushT = 0; NET.pc = ((NET.pc || 0) + 1) % 100; P.strug = 0; const bu = hasCrew(2), rp = full ? rolePush() : null, R_ = (full ? rp.R : 2.4) * (1 + .35 * U('wave')) * (bu ? 1.4 : 1); let n = 0;
    for (const h of foes()) { const dx = h.x - P.x, dz = h.z - P.z, d = hypot(dx, dz); if (d < R_ && abs(h.y - P.y) < 3) { if (hitH(h, dx || .1, dz, (full ? (G.ep == 2 ? 13.5 : 12) * (bu ? 1.35 : 1) * rp.pw : 7) * (1.25 - d / R_ * .5), full ? 6 : 4, full ? rp.d || (h.k == 'c' ? 1 : h.k == 'f' ? .5 : 0) : 0, 'push')) n++; h.stun = max(h.stun, rp ? rp.stun : 1); } }
    for (const p of G.props) if (!p.live && p.k != 'moto') { const dx = p.x - P.x, dz = p.z - P.z, d = hypot(dx, dz); if (d < R_) kickProp(p, dx / (d || 1), dz / (d || 1), 11); }
    G.grabbers = 0; for (const h of G.hunters) if (h.st == 'grab') { h.st = 'chase'; h.stun = 1; } P.inv = max(P.inv, .5);
    if (full) { SFX.push(); ring(P.x, P.y + .5, P.z, R_, C(0xffffff), .35); ring(P.x, P.y + 1.1, P.z, R_ * .8, C(0xf5c518), .3); G.shake = max(G.shake, .4); } else SFX.free(); if (n) { if (!full || rp.t) UI.pop(full ? '비켜!!' : '놔!', P.x, P.y + 2.6, P.z); comboUp(n); buzz(30); }
  },
  jump() {
    if (P.cage > 0) return SFX.no(); if (P.box) return boxAct('jump');
    if (P.veh) return leave(); if (P.fly > 0 || P.down > 0 || P.man) return; if (P.zip) { P.zip = null; P.vy = 4; P.ground = false; P.peak = P.y; return; }
    if (P.climb) { const l = P.climb; P.climb = null; P.vy = 7.5; P.ground = false; P.peak = P.y; P.lx = l.nx * 8; P.lz = l.nz * 8; P.lT = .38; P.yaw = atan2(l.nx, l.nz); SFX.jump(); return; }
    if (!P.ground && P.air >= .1 && wallJump()) return; if (P.swim) { P.vy = 6.5; P.ground = false; P.swim = false; return; } if (P.ground || P.air < .1) { P.vy = 8.7; P.ground = false; P.jumps = 0; P.y += .02; SFX.jump(); burst(P.x, P.y, P.z, 4, DUST, 2, .12, 1.5); } else if (U('dbl') && P.jumps < 1) { P.jumps = 1; P.vy = 8.4; SFX.jump(); burst(P.x, P.y, P.z, 6, CYAN, 2.5, .14, 1); } },
  run() { if (P.box || P.cage > 0) return SFX.no(); if (P.tired) return SFX.no(); P.run = !P.run; },
  wall() {
    if (P.cage > 0) return SFX.no(); if (P.box) return boxAct('wall');
    if (P.climb || P.zip || P.man) return SFX.no();
    if (!G.pieces) { UI.hint('첫 번째 송장을 뽑으면 열리는 기술', 2); return SFX.no(); } if (P.wallCd > 0 || P.fly > 0) return SFX.no();
    let n = null, bd = 16; for (const h of foes()) { if (h.st == 'out' || h.st == 'fly') continue; const d = hypot(h.x - P.x, h.z - P.z); if (d < bd) { bd = d; n = h; } }
    const a = n ? atan2(n.x - P.x, n.z - P.z) : P.yaw, q = round(a / (PI / 2)) * PI / 2, dx = round(sin(q)), dz = round(cos(q)), w = 3 + U('wall'), cx = round(P.x + dx * 2.1 - .5) + .5, cz = round(P.z + dz * 2.1 - .5) + .5, gy = P.floor === undefined ? P.y : max(gmax(P.x, P.z, .2), P.y - .5);
    buildWall(cx, cz, dx, dz, w, gy); nev('w', cx, cz, dx, dz, w, r1(gy)); P.wallCd = 10 * .65 ** U('wall'); SFX.block(); G.shake = max(G.shake, .15); buzz(20);
  }
};
function buildWall(cx, cz, dx, dz, w, gy) {
    const bl = [];
    for (let i = -w; i <= w; i++) { const x = cx + (dz ? i : 0), z = cz + (dx ? i : 0); for (let y = 0; y < 3; y++) bl.push([x, gy + y + .5, z, (abs(i) + y) * .035, pickR([C(0xf5c518), C(0xffd84a), C(0xe3b10f)])]); for (const h of G.hunters) if (abs(h.x - x) < .8 && abs(h.z - z) < .8) hitH(h, dx, dz, 8, 5, 0, 'wall'); }
    const o = { bl, t: 0, l: 7.5, nav: [] }, hx = dz ? w + .5 : .5, hz = dx ? w + .5 : .5; o.c = addCol(cx - hx, gy, cz - hz, cx + hx, gy + 3, cz + hz, 'wall'); area(cx - hx - .3, cz - hz - .3, cx + hx + .3, cz + hz + .3, k => { if (!G_.nav[k]) { G_.nav[k] = 1; o.nav.push(k); } }); G.walls.push(o); fT = 0;
}
const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };
function kickProp(p, dx, dz, pw) { p.live = 1; p.vx = dx * pw; p.vz = dz * pw; p.vy = rnd(3.5, 5.5); p.sx = rnd(-14, 14); p.sy = rnd(-10, 10); p.l = 4; p.hits = 0; noise(.1, 900, 300, .35); }

// ── 주인공이 맞거나 잡힐 때
function hurt(g, dx, dz, pw, why) { if (P.under) return false; if (P.pet) P.pet.t = 99; if (P.box) { if (P.box.m == 'ride' || P.box.m == 'chute') return false; unbox(); } if (P.veh) { if (why == 'car') return false; P.veh.hp -= g * 1.6; G.shake = max(G.shake, .4); SFX.clang(); return true; } if (P.zip || P.man || P.cage > 0) return false; if (P.climb) { P.climb = null; P.ground = false; } if (P.inv > 0 || P.fly > 0 || G.mode != 'play') return false; P.gauge += g * RL[role()].g * (1 - .25 * U('slip')) * (G.diff == 'easy' ? .75 : G.diff == 'hard' ? 1.2 : 1) * ep2x(); if (g) { G.why = why; P.flash = 1; } G.shake = max(G.shake, .5); buzz(45); if (pw) { const l = hypot(dx, dz) || 1; P.fly = .01; P.vx = dx / l * pw; P.vz = dz / l * pw; P.vy = 6; P.ground = false; P.y += .05; P.ride = 0; for (const h of G.hunters) if (h.st == 'grab') { h.st = 'chase'; h.stun = .8; } G.grabbers = 0; } return true; }

function updPlayer(dt) {
  if (P.petT > 0) P.petT -= dt; for (const k of ['kickCd', 'pushCd', 'slideCd', 'dgCd', 'wallCd', 'inv', 'snare', 'hide', 'ride', 'lT', 'roll']) if (P[k] > 0) P[k] = max(0, P[k] - dt); P.kickT += dt; P.pushT += dt; P.flash = max(0, P.flash - dt * 2.5);
  if (P.cage > 0) { P.sp = 0; G.grabbers = 0; P.fly = 0; moveBody(P, 0, 0, dt); if (P.y < -1.9) { P.y = -1.9; P.vy = 0; P.ground = true; } return; }
  if (P.kickT > .09 && !P.kicked) { P.kicked = true; act.kickHit(); }
  if (P.fly > 0) { P.dg = null; P.fly += dt; P.tum += dt * 9; moveBody(P, P.vx * dt, P.vz * dt, dt); if (P.ground && P.fly > .15) { P.fly = 0; P.down = .45; P.tum = 0; P.inv = 1.5; SFX.land(); burst(P.x, P.y, P.z, 8, DUST, 3); } return; }
  if (P.down > 0) { P.down -= dt; P.sp = 0; moveBody(P, 0, 0, dt); return; }
  let ix = inp.x, iy = inp.y, m = min(1, hypot(ix, iy)); if (m < .12) m = 0; const cy = cam.yaw, dx = cos(cy) * ix + sin(cy) * iy, dz = -sin(cy) * ix + cos(cy) * iy, l = hypot(dx, dz) || 1;
  if (P.under) { underStep(dt, m, dx / l, dz / l); return; } if (P.pet && petStep(dt, m)) return; if (dodgeStep(dt)) return; if (slideStep(dt) || P.under) return;
  if (P.box) { boxStep(dt, m, dx / l, dz / l); return; } if (P.ground || P.climb) { if (!P.climb) { P.roof = P.veh ? -1 : roofUnder(P); } } if (P.veh) { G.grabbers = 0; drive(dt, m, dx / l, dz / l); return; } if (P.zip) { zipStep(dt); return; }
  if (P.man) { const q = P.man; q.t += dt; if (q.to) { q.x = q.to.x; q.z = q.to.z; } const k = min(1, q.t / q.l), a = min(1, k * 1.6), c = max(0, (k - .35) / .65); P.y = lerp(q.y0, q.y + .02, a) + (q.arc ? sin(k * PI) * q.arc : 0); P.x = lerp(q.x0, q.x, c); P.z = lerp(q.z0, q.z, c); if (k >= 1) { P.man = null; P.ground = true; P.y = q.y; P.roof = roofUnder(P); if (q.then) q.then(); } return; }
  if (P.climb) { if (G.grabbers) { P.climb = null; P.ground = false; } else { climb(dt, m, dx / l, dz / l); return; } }
  if (m > .5 && !G.grabbers && P.lT <= 0) { const q = nearLadder(); if (q && (dx * -q.nx + dz * -q.nz) / l > .84) { P.ladT = (P.ladT || 0) + dt; if (P.ladT > .1 || !P.ground) { P.ladT = 0; grabLadder(q); return; } } else P.ladT = 0; }
  const water = P.y < -1.1 && P.floor < -2; P.swim = water;
  let v = P.run && !P.tired && m ? 8.9 : 5.7; if (P.ride > 0) v = 13; if (water) v = 3.4; v *= (1 + .08 * U('fast')) * RL[role()].sp; if (G.grabbers) v *= max(.22, .55 - G.grabbers * .13); if (P.snare > 0) v *= .35; v *= m > .75 ? 1 : m;
  if (P.run && m && !P.tired && P.ride <= 0) { P.st -= dt * 17 * RL[role()].st; if (P.st <= 0) { P.st = 0; P.tired = true; P.run = false; } } else { P.st = min(stMax(), P.st + dt * (m ? 13 : 24)); if (P.tired && P.st > 28) P.tired = false; }
  if (water) { P.gauge += dt * (G.reg == 'V' ? 1.1 : 2.2); tip('swim', '물에 빠졌다! 물가로 밀면 올라간다. 오래 있으면 추위로 체포 게이지가 찬다'); }
  P.sp = lerp(P.sp, v, 1 - Math.exp(-dt * 12)); if (!m) P.sp = lerp(P.sp, 0, 1 - Math.exp(-dt * 14)); let mx = m ? dx / l * P.sp : 0, mz = m ? dz / l * P.sp : 0; if (P.lT > 0) { mx = mx * .5 + P.lx; mz = mz * .5 + P.lz; }
  if (m && P.kickT > .28) P.yaw += angDiff(P.yaw, atan2(dx, dz)) * min(1, dt * 14); if (P.car && P.car.c) { mx += P.car.vx; mz += P.car.vz; }
  { const o = { mx, mz }; balance(dt, m, dx / l, dz / l, v, o); mx = o.mx; mz = o.mz; } if (m > .5 && !G.grabbers && P.ride <= 0 && vaultRail(dx / l, dz / l)) return;
  const wasG = P.ground, y0 = P.y; P.landV = 0; const hitW = moveBody(P, mx * dt, mz * dt, dt); if (hitW && m > .5 && !G.grabbers && P.ride <= 0 && (P.lT <= 0 || P.vy < 2) && tryMantle(dx / l, dz / l)) return; P.car = null; if (P.ground) for (const c of G.cars) if (c.c && c.c.x0 < P.x && c.c.x1 > P.x && c.c.z0 < P.z && c.c.z1 > P.z && abs(c.c.y1 - P.y) < .1) P.car = c;
  if (water && P.floor < -2 && y0 < -1.5) { P.y = lerp(y0, -1.95 + sin(G.time * 3) * .06, .15); P.vy = 0; P.ground = true; }
  P.air = P.ground ? 0 : P.air + dt; if (!wasG && P.ground && !water) landed(P.landV); if (!wasG && P.ground && P.landV < -6) { SFX.land(); burst(P.x, P.y, P.z, 5, DUST, 2.5, .12, 1.5); }
  P.phase += P.sp * dt * 1.55; const s = floor(P.phase / PI); if (s != P.ls && P.ground && P.sp > 2) { P.ls = s; if (P.ride <= 0) SFX.step(); }
  // 잡힌 상태
  let gr = 0; for (const h of G.hunters) if (h.st == 'grab') gr++; G.grabbers = gr;
  if (gr) { P.gauge += dt * (8.5 + 5.5 * min(5, gr)) * ep2x() * DIFF[G.diff].grab * RL[role()].g * (1 - .25 * U('slip')); P.strug = max(0, P.strug - dt * .35); G.why = 'grab'; } else P.strug = 0;
  if (P.gauge >= 100) { P.gauge = 100; caught(); }
}

// ── 추격자 움직임
const tmp = { x: 0, z: 0 };
function updHunters(dt) {
  const H = G.hunters, cpt = chasePoint(); let near = 0;
  for (let i = H.length - 1; i >= 0; i--) {
    const h = H[i], t = HT[h.k], dx = P.x - h.x, dz = P.z - h.z, d = hypot(dx, dz) || .01, dy = P.y - h.y; h.t += dt; if (h.stun > 0) h.stun -= dt; h.cd -= dt; if (d < 14 && h.st != 'out' && h.sr != 1) near++;
    if (h.y < -1.15 && h.st != 'out' && wetAt(h.x, h.z)) { splash(h, h.st == 'fly'); continue; }
    if (h.st == 'fly') { h.tum += h.spin * dt; h.vx *= 1 - dt * .6; h.vz *= 1 - dt * .6; const hit = moveBody(h, h.vx * dt, h.vz * dt, dt); if (hit && hypot(h.vx, h.vz) > 6) { h.vx *= -.3; h.vz *= -.3; SFX.land(); } for (const o of H) if (o !== h && o.st != 'fly' && o.st != 'out' && o.st != 'down' && abs(o.x - h.x) < .8 && abs(o.z - h.z) < .8 && hypot(h.vx, h.vz) > 6) { if (h.nb) { o.stun = max(o.stun, .5); h.vx *= .8; h.vz *= .8; continue; } hitH(o, h.vx, h.vz, hypot(h.vx, h.vz) * .6, 4, 0, 'body'); comboUp(1); h.vx *= .7; h.vz *= .7; }
      if (h.ground && h.t > .2) { if (h.landV < -15) { h.hp = 0; SFX.big(); } h.st = 'down'; h.t = 0; h.tum = 0; burst(h.x, h.y, h.z, 5, DUST, 2.5); koCheck(h); } continue; }
    if (h.st == 'out') { if (h.wet) { h.y = -1.72 + sin(h.t * 4) * .09; if (h.t > 3.6) { burst(h.x, -1.1, h.z, 10, WATER, 3, .2, 4); H.splice(i, 1); } continue; } if (h.t > 1.3) { burst(h.x, h.y + .4, h.z, 12, DUST, 3, .18); H.splice(i, 1); } continue; }
    if (h.st == 'down') { if (h.t > (h.k == 'c' ? 1.8 : 1.3)) { h.st = 'chase'; h.t = 0; } continue; }
    if (h.st == 'lad') { ladderHunters(h, dt); continue; }
    if (h.k == 'f') { fbStep(h, dt); continue; } if (h.tg !== undefined && famHunt(h, dt)) continue;
    if (d > 105) { H.splice(i, 1); continue; }
    if (h.st == 'spot') { h.yaw = atan2(dx, dz); if (h.t > .8) { h.st = 'chase'; UI.say(h, pickR(lineOf.c), 1.2); } continue; }
    if (h.st == 'grab') { if (P.fly > 0 || P.veh || P.zip || P.man || P.climb) { h.st = 'chase'; h.stun = .8; continue; } h.ang += dt * .3; const gx = P.x + cos(h.ang) * .72, gz = P.z + sin(h.ang) * .72; h.x = lerp(h.x, gx, .3); h.z = lerp(h.z, gz, .3); h.y = lerp(h.y, P.y, .3); h.yaw = atan2(P.x - h.x, P.z - h.z); h.phase += dt * 12; continue; }
    if (h.st == 'wind') { h.yaw = atan2(dx, dz); const w = h.k == 'a' || h.k == 'k' ? .28 : h.k == 'g' ? .5 : .36; if (h.k == 'g' && h.t > w) { SFX.swing(); if (d < 3 && abs(dy) < 1.9 && !P.zip && hurt(8, dx, dz, 9, 'g')) { SFX.hit(); UI.pop('철썩!', P.x, P.y + 2, P.z); G.catcher = h; } h.st = 'chase'; h.stun = 1; continue; } if (h.t > w) { if (d < (h.k == 'e' ? 2.5 : 1.75) && abs(dy) < 2.3 && P.inv <= 0 && P.fly <= 0 && P.hide <= 0 && !P.under && !(P.slide > 0) && !P.veh && !P.zip && !P.man && !P.beam && G.grabbers < 5) { h.st = 'grab'; h.ang = atan2(h.z - P.z, h.x - P.x); G.grabbers++; SFX.grab(); buzz(25); G.catcher = h; tip('grab', '붙잡혔다! 밀치기를 연타해서 뿌리치자', 5); } else { h.st = 'chase'; h.stun = .45; } } continue; }
    if (h.st == 'net') { h.yaw = atan2(dx, dz); if (h.t > .55) { const f = 17; G.shots.push({ x: h.x, y: h.y + 1.2, z: h.z, vx: dx / d * f, vz: dz / d * f, t: 0 }); SFX.net(); h.st = 'chase'; h.stun = .4; h.cd = rnd(5, 8); } continue; }
    if (h.st == 'dash') { h.vx = h.dx * 17; h.vz = h.dz * 17; moveBody(h, h.vx * dt, h.vz * dt, dt); h.phase += dt * 22; if (d < 1.3 && abs(dy) < 1.6 && P.inv <= 0 && P.fly <= 0 && !P.under && !(P.slide > 0) && !P.veh && !P.zip && !P.beam && G.grabbers < 5) { h.st = 'grab'; h.ang = atan2(h.z - P.z, h.x - P.x); G.grabbers++; SFX.grab(); G.catcher = h; } else if (h.t > .42) { h.st = 'chase'; h.stun = .6; h.cd = rnd(3.5, 6); } continue; }
    if (h.st == 'dwind') { h.yaw = atan2(dx, dz); if (h.t > .42) { h.st = 'dash'; h.t = 0; h.dx = dx / d; h.dz = dz / d; SFX.swing(); } continue; }
    // 추격
    if (h.sr) { searchStep(h, dt); continue; }
    let sp = h.sp, ok; const hid = P.hide > 0 || !!P.under && !P.under.seen; if (h.stun > 0) sp = 0;
    if (!h.ground || aloft(h)) { if (d < 1.55 && abs(dy) < 2.2 && !hid && h.stun <= 0 && h.ground && P.fly <= 0 && P.inv <= 0 && !P.under && !P.veh && !P.zip && !P.man && !P.beam && G.grabbers < 5) { h.st = 'wind'; h.t = 0; } else roofMove(h, dt, dx, dz, d, hid ? 0 : sp); continue; }
    if (cpt && !hid && h.stun <= 0) { const q = hypot(cpt.x + cpt.nx * .6 - h.x, cpt.z + cpt.nz * .6 - h.z); if (q < 1.5) { if (h.k == 'r') h.foot = true; let busy = false; for (const o of H) if (o.st == 'lad' && o.lad === cpt && o.y < h.y + 2) busy = true; if (!busy && !(P.climb === cpt && P.y < cpt.y0 + 2)) { h.st = 'lad'; h.lad = cpt; h.t = 0; continue; } sp = 0; } }
    if (hid) { sp *= .25; if (h.t > 2) { h.t = 0; h.jx = rnd(-1, 1); h.jz = rnd(-1, 1); if (d < 22 && Math.random() < .4) UI.say(h, pickR(P.cage > 0 ? ['잡았다!', '현상금은 내 거다', '도망 못 가지!'] : ['어디 갔지?', '방금 있었는데?', '사라졌다!']), 1.2); } tmp.x = h.jx; tmp.z = h.jz; ok = true; }
    else if (h.jt > 0) { h.jt -= dt; tmp.x = h.jx; tmp.z = h.jz; ok = true; }
    else if (d < 10 && clear(h.x, h.z, P.x, P.z)) { const a = h.k == 'r' ? .12 : .22; tmp.x = dx + mvx * a; tmp.z = dz + mvz * a; const l = hypot(tmp.x, tmp.z) || 1; tmp.x /= l; tmp.z /= l; ok = true; }
    else ok = flowDir(h, tmp); if (!ok) { tmp.x = dx / d; tmp.z = dz / d; if (onWater() && d < 40) { sp = 0; if (Math.random() < dt * .25) UI.say(h, pickR(['배 가져와!', '수영은 안 배웠는데', '거기서 나와!']), 1.4); } }
    if (h.k == 'r' && !h.foot) {   // 오토바이: 관성 있음
      if (h.stun <= 0) { h.vx += tmp.x * dt * 17; h.vz += tmp.z * dt * 17; } const v = hypot(h.vx, h.vz), mxv = hid ? 3 : h.sp * (d < 9 ? 1.12 : 1); if (v > mxv) { h.vx *= mxv / v; h.vz *= mxv / v; } h.vx *= 1 - dt * .7; h.vz *= 1 - dt * .7; const hx = h.x, hz = h.z; if (moveBody(h, h.vx * dt, h.vz * dt, dt)) { h.vx *= .8; h.vz *= .8; } if (v > 1) h.yaw += angDiff(h.yaw, atan2(h.vx, h.vz)) * min(1, dt * 9); h.phase += v * dt; stuck(h, dt);
      if (d < 1.35 && v > 5.5 && abs(dy) < 1.2 && !hid && !P.zip) { if (hurt(0, h.vx, h.vz, 8, 'r')) { SFX.hit(); UI.pop('쿵!', P.x, P.y + 2, P.z); h.vx *= -.3; h.vz *= -.3; h.stun = 1; G.catcher = h; } } continue;
    }
    if (h.k == 'e' || h.k == 's') for (const o of H) if (o.k == 'm' && o.st == 'chase' && abs(o.x - h.x) < 12 && abs(o.z - h.z) < 12) { sp *= 1.17; break; }
    if (d < (h.k == 'e' ? 2.2 : h.k == 'g' ? 2.5 : 1.55) && abs(dy) < 2.2 && !hid && h.stun <= 0) { if (P.fly <= 0 && P.inv <= 0 && !P.under && !P.veh && !P.zip && !P.man && !P.beam && G.grabbers < 5) { h.st = 'wind'; h.t = 0; } sp = P.veh ? sp : 0; }
    else if (d < 2.6 && G.grabbers > 3 || P.beam && d < 1.2) sp *= .3;
    if (!hid && h.stun <= 0 && h.cd <= 0 && abs(dy) < 2) { if (h.k == 'b' && d > 5 && d < 14 && clear(h.x, h.z, P.x, P.z)) { h.st = 'net'; h.t = 0; UI.say(h, '그물 간다!', .8); continue; } if ((h.k == 'a' || h.k == 'k') && d > 3 && d < 9 && clear(h.x, h.z, P.x, P.z)) { h.st = 'dwind'; h.t = 0; continue; } }
    if (d > 26) sp *= 1.2; // 멀면 조금 빨리 따라붙음
    // 서로 밀어내기
    let sx = 0, sz = 0; for (const o of H) { if (o === h || o.st == 'out' || o.st == 'down') continue; const ax = h.x - o.x, az = h.z - o.z, q = ax * ax + az * az; if (q < 1.1 && q > .0001) { const w = (1.1 - q) * 1.6; sx += ax * w; sz += az * w; } }
    const k = 1 - Math.exp(-dt * 8); h.vx = lerp(h.vx, tmp.x * sp + sx * 2, k); h.vz = lerp(h.vz, tmp.z * sp + sz * 2, k);
    moveBody(h, h.vx * dt, h.vz * dt, dt); const v = hypot(h.vx, h.vz); if (v > .6 && h.stun <= 0) h.yaw += angDiff(h.yaw, atan2(tmp.x, tmp.z)) * min(1, dt * 10); h.phase += v * dt * 1.6; if (sp > 1) stuck(h, dt);
  }
  G.near = near;
}
function stuck(h, dt) { h.stuck += dt; if (h.stuck > .9) { if (hypot(h.x - h.ox, h.z - h.oz) < .7) { h.jt = .5; const a = rnd(TAU); h.jx = cos(a); h.jz = sin(a); h.fail = (h.fail || 0) + 1; if (h.fail > 5 && hypot(h.x - P.x, h.z - P.z) > 12) h.gone = true; } else h.fail = 0; h.ox = h.x; h.oz = h.z; h.stuck = 0; } }
let mvx = 0, mvz = 0, lpx = 0, lpz = 0;

function spawner(dt) {
  G.hunters = G.hunters.filter(h => !h.gone); G.spawnT -= dt; if (G.spawnT > 0 || G.calm > 0 || P.cage > 0) return; const alive = G.hunters.filter(h => h.st != 'out' && h.tg === undefined && h.k != 'f').length, cap = capOf(G.day) * (G.boss ? .45 : 1) * (G.dark > 0 ? .5 : 1); if (alive >= cap) return;
  const m = mixOf(G.day); let s = 0; for (const k in m) s += m[k]; let r = rnd(s), k = 'c'; for (const q in m) { r -= m[q]; if (r <= 0) { k = q; break; } } const p = spawnPoint(G.ep == 2 ? 10 : 12, G.ep == 2 ? 22 : G.day < 3 ? 30 : 26); if (!p) { G.spawnT = .3; return; }
  const grp = k == 's' || k == 'e' ? 2 : 1; for (let i = 0; i < grp; i++) { const h = mkHunter(k, p[0] + rnd(-.8, .8), p[1] + rnd(-.8, .8)); if (G.lost) { h.sr = 1; h.srN = 1; h.srT = rnd(.2, 1); } else if (!i && Math.random() < .5) setTimeout(() => G.mode == 'play' && UI.say(h, pickR(lineOf[k]), 1.3), 900); }
  G.spawnT = (G.ep == 2 ? max(.4, 1.9 - G.day * .3) / hordeX() ** 2 : max(.45, 3.1 - G.day * .28)) * rnd(.7, 1.3) / DIFF[G.diff].cap * (G.lost ? 1.8 : 1);
}

// ── 시민
function updPeds(dt) {
  const A = G.peds; while (A.length < 20) { const p = pedPoint(A.boot ? 34 : 6); if (!p) break; A.push({ x: p[0], z: p[1], y: G_.h[cellAt(p[0], p[1])] / 2, ...pers(), yaw: 0, dir: floor(rnd(4)), t: rnd(3), sp: rnd(1.2, 2), phase: rnd(6), r: .3, h: 1.8, vy: 0, ground: true, look: 0, fear: 0, sc: rnd(.9, 1.04) }); } A.boot = 1;
  for (let i = A.length - 1; i >= 0; i--) {
    const p = A[i], dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz); if (d > 78) { A.splice(i, 1); continue; } p.t -= dt;
    if (d < 15 && !hidden_() && G.calm <= 0 && !(G.dark > 0) && !P.veh && P.roof < 0 && !P.box) { const al = G.hunters.length; if (al < capOf(G.day) * 1.15 && Math.random() < dt * min(.5, .035 * G.day ** 1.25) && sight(p.x, p.y + 1.6, p.z, P.x, P.y + 1.3, P.z)) { A.splice(i, 1); convert(p); continue; } if (d < 5 && G.combo > 1 && p.fear <= 0) { p.fear = 2.5; if (Math.random() < .4) UI.say(p, pickR(['꺅!', '으악!', '대박, 찍어 찍어', '저 사람 뉴스에!']), 1.1); } }
    let vx, vz; if (p.fear > 0) { p.fear -= dt; vx = -dx / d * 5; vz = -dz / d * 5; } else { if (p.t <= 0) { p.t = rnd(2, 6); if (Math.random() < .4) p.dir = floor(rnd(4)); } vx = [1, 0, -1, 0][p.dir] * p.sp; vz = [0, 1, 0, -1][p.dir] * p.sp; const k = cellAt(p.x + vx * .8, p.z + vz * .8); if (k < 0 || G_.nav[k] || (G_.type[k] == T.ROAD && !G_.br[k] && Math.random() < .02) || abs(G_.h[k] / 2 - p.y) > 1.1) { p.dir = floor(rnd(4)); vx = vz = 0; } }
    if (moveBody(p, vx * dt, vz * dt, dt)) p.dir = floor(rnd(4)); const v = hypot(vx, vz); if (v > .2) p.yaw += angDiff(p.yaw, atan2(vx, vz)) * min(1, dt * 8); p.phase += v * dt * 2;
  }
}
function pedPoint(lo) { for (let i = 0; i < 30; i++) { const a = rnd(TAU), r = rnd(lo, 60), x = P.x + cos(a) * r, z = P.z + sin(a) * r, k = cellAt(x, z); if (k < 0 || G_.nav[k] || G_.h[k] || (G_.type[k] != T.WALK && G_.type[k] != T.PLAZA && G_.type[k] != T.ALLEY && G_.type[k] != T.PAL)) continue; return [x, z]; } return null; }

// ── 자동차
const CARK = [{ k: 'car', w: 2, l: 4.2, h: 1.5 }, { k: 'car', w: 2, l: 4.2, h: 1.5 }, { k: 'taxi', w: 2, l: 4.2, h: 1.5 }, { k: 'bus', w: 2.4, l: 9, h: 3 }, { k: 'truck', w: 2.2, l: 5.4, h: 2.3 }], VANC = { k: 'van', w: 2.1, l: 4.8, h: 2.2 };
const CCOL = [0xf2f3f4, 0x24272c, 0x8b9299, 0xb52b2b, 0x2d5fa8, 0xd9dadb].map(C);
function placeCar(c, near) {
  if (!SEG[G.reg].length) return false;
  for (let i = 0; i < 30; i++) {
    const sg = pickR(SEG[G.reg]), v = sg.v, dir = Math.random() < .5 ? 1 : -1, line = sg.line, rg = [sg.a, sg.b]; const s = rnd(rg[0], rg[1]), x = v ? line - dir * 3 : s, z = v ? s : line + dir * 3, d = hypot(x - P.x, z - P.z); if (d > 95 || d < near) continue; if (!v && (line == -148 || line == -96) && abs(x + 40) < 30) continue; if (G.cars.some(q => q !== c && hypot(q.x - x, q.z - z) < 12)) continue;
    const t = G.co && Math.random() < .14 ? VANC : pickR(CARK); Object.assign(c, { free: false, yaw: undefined, air: false, rx: 0, v, dir, line, rg, s, x, z, y: 0, k: t.k, w: t.w, l: t.l, h: t.h, col: t.k == 'van' ? C(0x6a35cf) : t.k == 'taxi' ? C(0xf08a24) : t.k == 'bus' ? pickR([C(0x2f6fd0), C(0x3fa54a)]) : t.k == 'truck' ? C(0x3b82c4) : pickR(CCOL), sp: rnd(8, 12), cur: 8, horn: 0, vx: 0, vz: 0 }); return true;
  } return false;
}
function updCars(dt) {
  if (G.reg == 'V' && !G.cars.some(c => c.boat && !c.idle)) bootBoats(); for (const c of G.cars) if (c.boat) updBoat(c, dt); if (G.cars.some(c => c.dead_)) G.cars = G.cars.filter(c => !c.dead_);
  G.lt = (G.lt || 0) + dt; const phV = G.lt % 16 < 8, A = G.cars; for (let i = A.length - 1; i >= 0; i--) if (A[i].free && !updFree(A[i], dt)) { burst(A[i].x, A[i].y + .8, A[i].z, 12, DUST, 4, .25); A.splice(i, 1); } while (A.length < 15) { const c = {}; if (!placeCar(c, G.boot ? 62 : 18)) break; A.push(c); }
  for (const c of A) {
    if (c.free || c.boat) continue;
    if (hypot(c.x - P.x, c.z - P.z) > 110 || c.s < c.rg[0] - 1 || c.s > c.rg[1] + 1) { c.c = null; if (!placeCar(c, 62)) { c.x = 9999; continue; } }
    let tgt = c.sp; if (c.hold > 0) { c.hold -= dt; tgt = 0; } const fwd = (x, z) => ((c.v ? z : x) - c.s) * c.dir, lat = (x, z) => abs((c.v ? x : z) - (c.v ? c.x : c.z)), half = c.l / 2;
    for (const cr of c.v ? CROSS[G.reg].H : CROSS[G.reg].V) { const q = (cr - c.s) * c.dir - 9 - half; if (q > -1 && q < 9 && c.v != phV) tgt = min(tgt, q < 1.2 ? 0 : q * 1.2); }
    for (const o of A) if (o !== c && !o.boat && o.x < 999) { const f = fwd(o.x, o.z), lw = lat(o.x, o.z); if (f > 0 && f < half + 8 && lw < (c.w + (o.v == c.v ? o.w : o.l)) / 2 + .2) tgt = min(tgt, max(0, f - half - (o.v == c.v ? o.l : o.w) / 2 - 1.5) * 1.5); }
    const pf = fwd(P.x, P.z), pl = lat(P.x, P.z); if (pf > 0 && pf < half + 9 && pl < c.w / 2 + .6 && P.y < 1.5) { tgt = min(tgt, max(0, pf - half - 2) * 1.4); c.horn -= dt; if (!P.veh && G.pieces) tip('steal', '멈춘 차 옆에서 뺏어 타기 버튼을 누르면 빼앗을 수 있다', 4); if (c.horn <= 0 && pf < half + 6) { SFX.horn(); c.horn = 2.5; } }
    c.cur += clamp(tgt - c.cur, -dt * 13, dt * 6); c.cur = max(0, c.cur); c.s += c.cur * c.dir * dt; c.vx = c.v ? 0 : c.cur * c.dir; c.vz = c.v ? c.cur * c.dir : 0; if (c.v) c.z = c.s; else c.x = c.s; const w = c.v ? c.w : c.l, l = c.v ? c.l : c.w; c.c = { x0: c.x - w / 2, x1: c.x + w / 2, z0: c.z - l / 2, z1: c.z + l / 2, y0: 0, y1: c.h };
    if (c.cur > 3) { const q = c.c; if (P.x > q.x0 - .4 && P.x < q.x1 + .4 && P.z > q.z0 - .4 && P.z < q.z1 + .4 && P.y < c.h - .4) { if (hurt(6, c.vx + (P.x - c.x) * .4, c.vz + (P.z - c.z) * .4, 8, 'car')) { SFX.big(); UI.pop('빵!', P.x, P.y + 2, P.z); c.cur = 0; } }
      for (const h of G.hunters) if (h.x > q.x0 - .3 && h.x < q.x1 + .3 && h.z > q.z0 - .3 && h.z < q.z1 + .3 && h.y < 1.4 && h.st != 'fly' && h.st != 'out') { if (hitH(h, c.vx + (h.x - c.x) * .5, c.vz + (h.z - c.z) * .5, 10, 7, 1, 'car')) { UI.pop('쾅!', h.x, h.y + 2, h.z); SFX.hit(); } c.cur *= .75; } }
    else { const q = c.c; for (const h of G.hunters) if (h.x > q.x0 - .3 && h.x < q.x1 + .3 && h.z > q.z0 - .3 && h.z < q.z1 + .3 && h.y < 1.4 && h.st == 'chase') { const a = min(h.x - q.x0, q.x1 - h.x), e = min(h.z - q.z0, q.z1 - h.z); if (a < e) h.x += (h.x < c.x ? -1 : 1) * dt * 6; else h.z += (h.z < c.z ? -1 : 1) * dt * 6; } }
  } G.boot = 1;
}

// ── 걷어찰 수 있는 소품 / 줍는 물건
const PK = ['cone', 'cone', 'box', 'box', 'bag', 'chair', 'sign'];
const walkCells = { S: [], B: [] };
function seedThings() {
  for (let k = 0; k < NC; k++) { if (G_.nav[k] || G_.h[k] || G_.br[k]) continue; const t = G_.type[k]; if (t == T.WALK || t == T.ALLEY || t == T.PLAZA) walkCells[k > 330 * GW ? 'B' : 'S'].push(k); }
  G.props = []; G.items = []; const at = (k, f = 1) => [X0 + (k % GW) * CS + f, Z0 + ((k / GW) | 0) * CS + f];
  for (const [r, np, nm, it] of [['S', 260, 16, { food: 34, hat: 9, kick: 13 }], ['B', 150, 9, { food: 20, hat: 6, kick: 7 }]]) {
    for (let i = 0; i < np; i++) { const [x, z] = at(pickR(walkCells[r]), rnd(.4, 1.6)); G.props.push({ k: pickR(PK), x, z, y: 0, ry: rnd(TAU), rx: 0, live: 0 }); }
    for (let i = 0, n = 0; i < 400 && n < nm; i++) { const k = pickR(walkCells[r]), [x, z] = at(k); if (G_.type[k] == T.WALK && !G.props.some(p => p.k == 'moto' && hypot(p.x - x, p.z - z) < 45)) { G.props.push({ k: 'moto', x, z, y: 0, ry: pickR([0, PI / 2, PI, -PI / 2]), rx: 0, live: 0 }); n++; } }
    for (const k in it) for (let i = 0; i < it[k]; i++) { const o = { k, on: true, t: 0, reg: r }; reItem(o); G.items.push(o); }
  }
  G.props.push({ k: 'moto', x: -52, z: -99, y: 0, ry: 2.6, rx: 0, live: 0 }, { k: 'moto', x: -150, z: 506, y: 0, ry: 1.57, rx: 0, live: 0 }); const fx = (k, x, z) => G.items.push({ k, on: true, t: 0, x, z, y: 0, fix: 1 }); for (const [x, z] of [[-24, -5], [-4, -5], [4, -5], [-52, -110], [-15, 641], [5, 641], [160, 664], [212, 664]]) fx('food', x, z); fx('kick', -32, -94); fx('kick', -140, 512); fx('hat', 158, 646);
}
function reItem(i) { const k = pickR(walkCells[i.reg]); i.x = X0 + (k % GW) * CS + 1; i.z = Z0 + ((k / GW) | 0) * CS + 1; i.y = 0; }
function updThings(dt) {
  for (let i = G.props.length - 1; i >= 0; i--) { const p = G.props[i]; if (!p.live) { if (p.life !== undefined && (p.life -= dt) < 0) { burst(p.x, p.y + .4, p.z, 10, DUST, 3); G.props.splice(i, 1); continue; } if (abs(p.x - P.x) < .55 && abs(p.z - P.z) < .55 && abs(p.y - P.y) < .8 && P.sp > 4 && p.k != 'moto') kickProp(p, sin(P.yaw), cos(P.yaw), 6); continue; }
    p.l -= dt; p.vy -= GRAV * dt; const nx = p.x + p.vx * dt, nz = p.z + p.vz * dt; if (solid(nx, p.z, .25, p.y + .3, p.y + .6)) p.vx *= -.45; else p.x = nx; if (solid(p.x, nz, .25, p.y + .3, p.y + .6)) p.vz *= -.45; else p.z = nz; p.y += p.vy * dt; const f = gmax(p.x, p.z, .2); if (p.y < f) { p.y = f; p.vy *= -.35; p.vx *= .7; p.vz *= .7; p.sx = (p.sx || 0) * .6; } p.rx += (p.sx || 0) * dt; p.ry += (p.sy || 0) * dt; const v = hypot(p.vx, p.vz);
    if (v > 5) for (const h of foes()) if (abs(h.x - p.x) < .8 && abs(h.z - p.z) < .8 && abs(h.y + .9 - p.y) < 1.5 && h.st != 'fly' && h.st != 'out') { if (hitH(h, p.vx, p.vz, 8, 5, 1, 'prop')) { p.hits = (p.hits || 0) + 1; SFX.hit(); UI.pop('스트라이크!', h.x, h.y + 2, h.z); burst(h.x, h.y + 1, h.z, 6, SPARK, 5); comboUp(1); } p.vx *= .55; p.vz *= .55; }
    if (p.l < 0) { if (p.k == 'moto') { p.live = 0; p.rx = 0; p.vx = p.vz = 0; p.life = 16; } else { p.live = 0; p.rx = 0; p.vx = p.vz = 0; } } }
  for (const i of G.items) { if (!i.on) { i.t -= dt; if (i.t <= 0) { i.on = true; if (!i.fix) reItem(i); } continue; } if (!P.box && abs(i.x - P.x) < 1.2 && abs(i.z - P.z) < 1.2 && abs(i.y - P.y) < 1.6) { i.on = false; i.t = 35; if (i.k == 'food') { P.gauge = max(0, P.gauge - 28 * (1 + .6 * U('food'))); P.st = stMax(); P.tired = false; SFX.eat(); UI.pop(G.reg == 'V' ? '젤라토! 체포 게이지 회복' : '김밥! 체포 게이지 회복', P.x, P.y + 2.4, P.z); } else if (i.k == 'hat') { P.hide = 8; for (const h of G.hunters) if (h.st == 'grab') h.st = 'chase'; SFX.item(); UI.pop(G.reg == 'V' ? '가면 변장! 8초간 아무도 못 알아봄' : '변장! 8초간 아무도 못 알아봄', P.x, P.y + 2.4, P.z); } else { P.ride = 11; SFX.item(); UI.pop('킥보드 탑승!', P.x, P.y + 2.4, P.z); } burst(P.x, P.y + 1, P.z, 10, SPARK, 4); } }
  for (let i = G.shots.length - 1; i >= 0; i--) { const s = G.shots[i]; s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; const k = cellAt(s.x, s.z); if (s.t > 1.2 || k < 0 || G_.nav[k]) { G.shots.splice(i, 1); continue; } if (abs(s.x - P.x) < .8 && abs(s.z - P.z) < .8 && P.y < s.y + .1 && P.y + 1.8 > s.y && P.inv <= 0) { P.snare = 1.8; P.run = false; P.ride = 0; P.gauge += 4; SFX.grab(); UI.pop('그물!', P.x, P.y + 2.2, P.z); G.shots.splice(i, 1); } }
  for (let i = G.walls.length - 1; i >= 0; i--) { const w = G.walls[i]; w.t += dt; if (w.t > w.l) { delCol(w.c); for (const k of w.nav) G_.nav[k] = 0; for (const q of w.bl) if (Math.random() < .5) burst(q[0], q[1], q[2], 1, [q[4]], 2, .3, 2); G.walls.splice(i, 1); fT = 0; } }
  for (let i = G.marks.length - 1; i >= 0; i--) { const m = G.marks[i]; m.t += dt; if (m.t > m.l) { if (m.k == 'none') { G.marks.splice(i, 1); continue; } const d = hypot(P.x - m.x, P.z - m.z); if (m.k == 'zap') { SFX.zap(); burst(m.x, m.y + .3, m.z, 14, CYAN, 5); if (d < m.r && P.y < m.y + 2 && hurt(8, 0, 0, 0, 'd')) { P.snare = 1.1; } } else { SFX.big(); G.shake = max(G.shake, .4); burst(m.x, m.y + .4, m.z, 16, [C(0x8b95a1), C(0xc9d0d8)], 6, .3); if (d < m.r) hurt(12, P.x - m.x, P.z - m.z, 7, 'R'); } G.marks.splice(i, 1); } }
}

// ── 드론
function updDrones(dt) {
  const want = !G.co || P.box || G.mode != 'play' ? 0 : min(4, floor((G.day - 2) / 2)), A = G.drones; G.dT = (G.dT || 0) - dt; if (A.length < want && G.dT <= 0 && G.calm <= 0) { const a = rnd(TAU); A.push({ x: P.x + cos(a) * 45, z: P.z + sin(a) * 45, y: 14, st: 'fly', cd: 3, o: rnd(TAU), rot: 0 }); G.dT = 7; }
  for (let i = A.length - 1; i >= 0; i--) { const d = A[i]; d.rot += dt * 30; if (d.st == 'fall') { d.vy -= GRAV * dt; d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt; if (d.y < gmax(d.x, d.z, .2) + .2) { burst(d.x, d.y, d.z, 18, SPARK, 6, .2); SFX.big(); A.splice(i, 1); G.dT = 9; } continue; } d.o += dt * .7; const hid = P.hide > 0, tx = P.x + cos(d.o) * 3.2, tz = P.z + sin(d.o) * 3.2, k = 1 - Math.exp(-dt * (hid ? .2 : 1.5)); d.x = lerp(d.x, tx, k); d.z = lerp(d.z, tz, k); d.y = lerp(d.y, P.y + 3.7 + sin(d.o * 3) * .2, k); d.cd -= dt; if (d.cd <= 0 && !hid && hypot(d.x - P.x, d.z - P.z) < 8) { d.cd = rnd(3.6, 5.5); G.marks.push({ k: 'zap', x: P.x + mvx * .35, z: P.z + mvz * .35, y: gmax(P.x, P.z, .2), r: 1.9, t: 0, l: 1.05, d }); SFX.alert(); } if (hypot(d.x - P.x, d.z - P.z) > 120) A.splice(i, 1); }
}

// ── 송출·날짜·끝
function updMission(dt) {
  const m = target(); G.in = false; if (!m || G.mode != 'play' || P.box || P.cage > 0) return; const d = hypot(m.x - P.x, m.z - P.z);
  if (m.k == 'safe') { if (!G.boss && !G.bossDone && !(NET.on && here().some(q => q.b)) && (hypot(P.x - AR().x, P.z - AR().z) < 26 || d < 15)) startBoss(); if (d < 5 && G.bossDone && P.fly <= 0) { if (P.veh) leave(); inp.x = inp.y = 0; G.mode = 'win'; if (NET.on) NET.wn = 1; SFX.up(); ring(P.x, P.y + .4, P.z, 14, C(0x4dff9a), .8); burst(P.x, P.y + 1, P.z, 40, [C(0x4dff9a), C(0xffffff), C(0xf5c518)], 8, .2, 9); setTimeout(() => G.ep == 2 ? startBye() : enterHome(), 1100); } return; }
  if (m.k == 'air') { if (d < 12) tip('air', '부산행 송장 네 장이 다 모였다. 빨간 항공우편 상자에 숨자', 5); return; }
  if (d < 5.5 && P.y < gmax(P.x, P.z, .3) + 3) { G.in = true; if (!G.grabbers && !P.veh && P.fly <= 0) { const o = floor(G.up * 12); G.up += dt * (1 + .7 * (NET.on ? here().filter(q => q.up > 0 && hypot(q.P.x - m.x, q.P.z - m.z) < 6).length : 0)) / (G.ep == 2 ? (m.item ? 4 : 6.5) + G.pieces * .7 : 6.5 + G.pieces); if (floor(G.up * 12) != o) { SFX.bip(G.up); burst(P.x, P.y + 1.4, P.z, 3, CYAN, 1.5, .1, 4); } } if (G.up >= 1) sent(); }
}
function sent(by, who) { const m = G.ep == 2 ? LMX(who = who === undefined ? max(0, G.tg) : who) : target(); G.pieces++; if (by) UI.hint(by.nm + (G.ep == 2 ? m.item ? ` 덕분에 ${m.n} 확보!` : ` 덕분에 ${m.n} 합류!` : ' 덕분에 송장 확보!'), 5); if (G.ep == 2) { G.got.push(who); for (const h of G.hunters) if (h.tg === who) delete h.tg; if (!m.item) { crew.push(mkCrew(who)); const c = crew[crew.length - 1]; c.x = by ? P.x : m.x; c.z = by ? P.z : m.z; if (!who) SFX.bark(); } pickTg(); } G.up = 0; P.gauge = max(0, P.gauge - 25); SFX.up(); ring(P.x, P.y + .4, P.z, 14, CYAN[0], .7); burst(P.x, P.y + 1, P.z, 40, CYAN, 8, .2, 9); for (const h of G.hunters) if (hypot(h.x - P.x, h.z - P.z) < 11) hitH(h, h.x - P.x, h.z - P.z, 9, 6, 0, 'push'); G.grabbers = 0; inp.x = inp.y = 0; G.mode = 'card'; setTimeout(() => UI.card(m), 450); }
function offers() { const a = Object.keys(UPS).filter(k => U(k) < (UPS[k].m || 2) && !(k == 'wall' && !G.pieces)), o = []; while (o.length < 3 && a.length) o.push(a.splice(floor(rnd(a.length)), 1)[0]); return o; }
function newDay() { G.day++; G.t = 0; const o = G.bounty; G.bounty = bountyOf(G.day); ledFlash = 6; ledT = 0; UI.news(G.day, o, G.bounty, newsOf(G.day)); SFX.news(); if (!G.co && coOn(G.bounty)) { setHQ(true); G.vanT = 7; setTimeout(() => { if (G.mode == 'play') UI.banner(G.ep == 2 ? '잡았네모 베네치아 지점' : '주식회사 잡았네모 설립', G.ep == 2 ? '보라색 보트를 탄 직원들이 온다' : G.reg == 'S' ? '한강 남쪽에 본사가 솟는다. 보라색 유니폼을 조심하자' : '보라색 유니폼을 입은 직원들이 몰려온다'); }, 4300); } save(); if (G.day == 6) tip('drone', '드론은 점프한 뒤 발차기로 떨어뜨리자', 5); }
function caught(all) { if (G.mode != 'play' || P.cage > 0) return; if (!all && netDown()) return; G.mode = 'over'; P.run = false; SFX.over(); UI.over(); best(); }
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, store = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
function save() { if (NET.on || /win|home|bye/.test(G.mode)) return; store(saveKey(), { v: 2, ep: G.ep, splash: G.splash, reg: G.reg, bossDone: !!G.bossDone, day: G.day, pieces: G.pieces, got: G.got, ups: G.ups, diff: G.diff, kos: G.kos, time: G.time, endless: G.endless, x: P.x, z: P.z, g: min(60, P.gauge) }); }
function best() { if (NET.on) return; const b = load(bestKey()) || {}; if (!(b.bounty >= G.bounty)) store(bestKey(), { bounty: G.bounty, day: G.day }); }
function begin(s) {
  if (s && !(s.v >= 2)) { s.pieces = min(4, s.pieces || 0); s.reg = 'S'; }   // 예전 저장은 서울에서 이어짐
  if (G.ep == 2) { ensureVenice(); if (s) s.reg = 'V'; } $('#hud').classList.remove('home');
  unsmash(); for (const q of boards) q.off = 0;
  Object.assign(G, { mode: 'play', day: 1, t: 5, pieces: 0, up: 0, ups: {}, kos: 0, splash: 0, time: 0, hunters: [], peds: [], cars: [], fx: [], rings: [], shots: [], marks: [], drones: [], boss: null, bossDone: false, lost: false, unseen: 0, last: null, huntN: 0, ditch: 0, fbn: 0, got: [], tg: -1, combo: 0, dark: 0, spawnT: 3, subT: 0, calm: 1.5, grabbers: 0, endless: false, boot: 0, catcher: null, tips: s ? G.tips : {} }); for (const w of G.walls) { delCol(w.c); for (const k of w.nav) G_.nav[k] = 0; } G.walls = [];
  G.slo = 0; Object.assign(P, { under: null, pet: null, petT: 0, slide: 0, slideCd: 0, dg: null, dgCd: 0, pfCd: 0, ladT: 0, cage: 0, resc: 0, lT: 0, lx: 0, lz: 0, ls: 0, box: null, beam: null, beamT: 0, wob: 0, climb: null, man: null, zip: null, veh: null, roof: -1, roll: 0, wj: 0, peak: 0, pull: 0, x: -44, z: -139, y: 0, vx: 0, vy: 0, vz: 0, yaw: 0, st: 100, gauge: 0, kickCd: 0, pushCd: 0, wallCd: 0, run: false, tired: false, ground: true, fly: 0, down: 0, inv: 2, snare: 0, hide: 0, ride: 0, kickT: 9, pushT: 9, kicked: true, sp: 0 }); cam.yaw = PI; cam.pitch = .3; if (G.ep == 2) { P.x = 14; P.z = 356; P.yaw = PI / 2; cam.yaw = -PI / 2; }
  if (s) { Object.assign(G, { day: s.day, pieces: s.pieces, got: G.ep == 2 ? (Array.isArray(s.got) && s.got.length == s.pieces ? s.got : [0, 1, 2, 3].slice(0, s.pieces)) : [], ups: s.ups || {}, diff: s.diff, kos: s.kos || 0, splash: s.splash || 0, time: s.time || 0, endless: s.endless }); P.gauge = min(35, s.g || 0); let b = ALLST[0], bd = 1e9; for (const q of ALLST) { if (q.reg != (s.reg || 'S')) continue; const d = hypot(q.x - s.x, q.z - s.z); if (d < bd) { bd = d; b = q; } } P.x = b.x; P.z = b.z + 4.5; if (s.reg == 'B' && P.x < -120) { P.x = -150; P.z = 508; } G.calm = 3; G.bossDone = !!s.bossDone; P.st = stMax(); cam.yaw = PI; P.yaw = 0; }
  G.bounty = G.shown = bountyOf(G.day); G.boxT = 0; G.vanT = 9; G.cut = null; setRegion(G.ep == 2 ? 'V' : s && s.reg == 'B' ? 'B' : 'S'); setHQ(coOn(G.bounty), true); setCrew(G.got); if (G.ep == 2) { bootPigeons(); scatter(); } else fams = []; setGate(G.reg == 'B' && !G.bossDone); drawLed(G.bounty, G.day); flow(P.x, P.z); cam.snap = 1; UI.start(); if (!s) save();
}
function ride(i) { const s = ALLST[i]; P.roof = -1; P.climb = P.man = P.zip = P.veh = P.beam = null; P.x = s.x; P.z = s.z + 4.4; P.y = 0; P.yaw = 0; P.vy = 0; cam.yaw = PI; cam.snap = 1; arrive(); G.subT = 40; G.calm = 3.5; P.inv = 1.5; SFX.train(); }
const nearStation = () => { if (G.subT > 0 || G.grabbers || P.fly > 0) return -1; for (let i = 0; i < ALLST.length; i++) if (ALLST[i].reg == G.reg && abs(P.x - ALLST[i].x) < 3.6 && abs(P.z - ALLST[i].z) < 5.4) return i; return -1; };

function step(dt) {
  ledTick(dt); if (G.dark > 0) G.dark -= dt; if (G.boxT > 0) G.boxT -= dt; roofSpawner(dt); updCompany(dt);
  G.clock += dt; if (G.mode == 'play') { G.time += dt; G.t += dt; if (G.t >= dayLen()) newDay(); }
  if (G.subT > 0) G.subT -= dt; if (G.calm > 0) G.calm -= dt; if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  if (G.mode == 'play' || G.mode == 'home') updPlayer(dt); if (G.mode == 'home') homeStep(dt); if (G.mode == 'play') { if (G.ep == 2) { updCrew(dt); updFams(dt); fpT -= dt; if (fpT <= 0) { fpT = .6; syncCrew(); } } else updPots(dt); } if (G.reg == 'V') updPigeons(dt); updStealth(dt); mvx = lerp(mvx, (P.x - lpx) / dt, .2); mvz = lerp(mvz, (P.z - lpz) / dt, .2); if (abs(mvx) > 30 || abs(mvz) > 30) mvx = mvz = 0; lpx = P.x; lpz = P.z;
  fT -= dt; if (fT <= 0) { flow(P.x, P.z); fT = .3; }
  updHunters(dt); updPeds(dt); updCars(dt); updThings(dt); updDrones(dt); updBoss(dt); if (G.mode == 'play') { spawner(dt); updMission(dt); }
  for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > f.l) { G.fx.splice(i, 1); continue; } f.vy -= 16 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.r += dt * 6; } for (let i = G.rings.length - 1; i >= 0; i--) { const r = G.rings[i]; r.t += dt; if (r.t > r.l) G.rings.splice(i, 1); }
  heat = G.mode != 'play' ? 0 : G.boss ? 3 : clamp(floor((G.near || 0) / 3) + (G.grabbers ? 1 : 0), 0, 3);
}
