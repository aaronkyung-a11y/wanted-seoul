// ───────────────────────── v0.7: 돌아다니는 가족, FBI 방패 부대, 사람마다 다른 기술 ─────────────────────────
// ── 고를 수 있는 다섯 명: 0 이안, 1 행복이, 2 누나, 3 이모부, 4 이모
const RL = [
  { n: '이안', s: '이안', sp: 1, st: 1, g: 1, cd: 5, k: '발차기', p: '밀치기', d: '발차기와 밀치기의 달인' },
  { n: '행복이', s: '행복이', sp: 1.1, st: .7, g: 1, cd: 3.6, k: '들이받기', p: '왈왈!', d: '제일 빠르다. 짖으면 추격자가 굳는다' },
  { n: '예진 누나', s: '누나', sp: 1.01, st: .95, g: 1, cd: 6, k: '발차기', p: '플래시', d: '플래시로 넓게 얼려 버린다' },
  { n: '이모부', s: '이모부', sp: .97, st: 1, g: .75, cd: 5, k: '발차기', p: '어깨치기', d: '제일 튼튼하고 멀리 날린다' },
  { n: '보경 이모', s: '이모', sp: .98, st: .95, g: .95, cd: 5, k: '국자', p: '떡볶이', d: '떡볶이를 던지고 곁의 가족을 먹인다' }];
const role = () => NET.on ? NET.c : 0, human = i => NET.on && (NET.c == i + 1 || pals().some(q => q.ph == 'p' && q.c == i + 1));   // 사람이 맡은 가족은 혼자 움직인다
CREW.push({ n: '이안', h: 'hero', t: 't_hero', a: 'a_hero', l: 'l_hero', sc: 1 });
// 흩어진 자리는 판마다 다르다. 같이 할 때는 방의 번호로 정해 모두 같다
const FSPOT = [[[84, 284], [172, 300], [128, 262]], [[-98, 304], [-205, 256], [-116, 402]], [[-382, 270], [-338, 358], [-272, 342]], [[-520, 338], [-336, 492], [-520, 518]]];
const LMI = [   // 사람이 맡은 가족은 대신 잃어버린 물건을 찾는다
  { n: '행복이 공', v: '공 줍는 중', f: '비둘기를 쫓다 놓친 빨간 공이다. 행복이가 꼬리를 흔든다. "멍!"' }, { n: '누나 카메라', v: '카메라 챙기는 중', f: '흩어질 때 떨어뜨린 카메라다. 사진은 전부 무사하다.' },
  { n: '이모부 여행 가방', v: '가방 챙기는 중', f: '여권 다섯 개가 들어 있는 가방이다. 이게 없으면 집에 못 간다.' }, { n: '이모 떡볶이 냄비', v: '냄비 챙기는 중', f: '아직 따끈하다. 이걸 두고 갈 수는 없지.' }].map((o, i) => ({ k: 'label', who: i, item: 1, x: 0, z: 0, ...o }));
let fams = [], fpT = 0; const want_ = i => !G.got.includes(i), LMX = i => human(i) ? LMI[i] : LM2[i], maskOf = () => (G.got || []).reduce((a, i) => a | 1 << i, 0), hsh = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function walkNear(x, z) { let b_ = null, bd = 1e9; area(x - 14, z - 14, x + 14, z + 14, (k, X, Z) => { if (G_.nav[k] || G_.h[k] || G_.br[k] || G_.type[k] == T.BED || G_.type[k] == VOID) return; const d = hypot(X - x, Z - z); if (d < bd) { bd = d; b_ = [X, Z]; } }); return b_ || [x, z]; }
function scatter() {
  const h = NET.on && NET.run ? hsh(NET.run.id) : floor(rnd(1e6)); fams = [0, 1, 2, 3].map(i => { const s = FSPOT[i][(h >>> i * 3) % 3], p = walkNear(...s); LMI[i].x = LM2[i].x = p[0]; LMI[i].z = LM2[i].z = p[1]; return Object.assign(mkCrew(i), { x: p[0], z: p[1], y: 0, ax: p[0], az: p[1], st: 'idle', tw: rnd(.5, 2), path: null, pi: 0, tr: [], hold: 0, sayT: rnd(1, 4), ptT: rnd(1, 4), free: 0, see: 0, v: 0 }); }); G.tg = -1; pickTg();
}
function pickTg() { let b_ = -1, bd = 1e9; for (const f of fams) { if (!want_(f.i)) continue; const m = LMX(f.i), d = hypot(m.x - P.x, m.z - P.z); if (d < bd) { bd = d; b_ = f.i; } } if (b_ != G.tg) { G.tg = b_; G.up = 0; } }
const famTarget = () => G.got.length >= 4 || !(G.tg >= 0) ? TAXI_T : LMX(G.tg);
// 좁은 범위 길찾기: 도착점에서 거꾸로 번진 거리표를 따라 내려간다
const PN = 96, pD = new Int16Array(PN * PN), pQ = new Int32Array(PN * PN);
function walkPath(ax, az, bx, bz) {
  const i0 = cx_(ax) - PN / 2, j0 = cz_(az) - PN / 2, s = PN / 2 * PN + PN / 2, ei = cx_(bx) - i0, ej = cz_(bz) - j0; if (ei < 0 || ej < 0 || ei >= PN || ej >= PN) return null; const e = ej * PN + ei, { h, nav, type } = G_; pD.fill(-1); pD[e] = 0; pQ[0] = e; let a = 0, z = 1; const K_ = (i, j) => { const x = i + i0, y = j + j0; return x < 0 || y < 0 || x >= GW || y >= GH ? -1 : y * GW + x; };
  while (a < z && pD[s] < 0) { const c = pQ[a++], i = c % PN, j = (c / PN) | 0, k = K_(i, j); for (let q = 0; q < 4; q++) { const ni = i + (q == 0) - (q == 1), nj = j + (q == 2) - (q == 3); if (ni < 0 || nj < 0 || ni >= PN || nj >= PN) continue; const n = nj * PN + ni; if (pD[n] >= 0) continue; const g = K_(ni, nj); if (g < 0 || nav[g] || type[g] == VOID || abs(h[g] - h[k]) > 2) continue; pD[n] = pD[c] + 1; pQ[z++] = n; } }
  if (pD[s] < 0) return null; const o = []; let c = s; for (let n = 0; n < 400 && c != e; n++) { const i = c % PN, j = (c / PN) | 0; let b_ = c, bd = pD[c]; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const ni = i + q, nj = j + w; if (!q && !w || ni < 0 || nj < 0 || ni >= PN || nj >= PN) continue; const m = nj * PN + ni, v = pD[m]; if (v < 0 || v >= bd || q && w && (pD[j * PN + ni] < 0 || pD[nj * PN + i] < 0)) continue; bd = v; b_ = m; } if (b_ == c) break; c = b_; o.push([X0 + (c % PN + i0) * CS + 1, Z0 + (((c / PN) | 0) + j0) * CS + 1]); } return o;
}
const FSAY = [['멍! 멍멍!', '킁킁… (이안이 냄새다)', '낑낑…'], ['이안아! 어디 있어?', '노란 후드티 못 보셨어요?', '전화도 안 되고…'], ['이안아! 대답해!', '이 골목도 아니네.', '다들 어디 갔지?'], ['이안아! 밥 먹자!', '혹시 우리 이안이 봤어요?', '떡볶이 식기 전에 찾아야 하는데…']], FRUN = [['깨갱!', '멍멍멍!'], ['꺅! 따라오지 마!', '왜 나까지 쫓아와!'], ['어딜 따라와!', '이안아, 피해라!'], ['아이고, 숨차!', '저리 안 가!']], FHI = ['멍!! 멍멍!!', '이안아! 찾았다!', '이안아! 여기다!', '이안아! 괜찮니?'];
const pursuers = i => G.hunters.filter(h => h.tg === i && !/out/.test(h.st)), famOwner = () => !NET.on || !pals().some(q => q.ph == 'p' && q.md != 'over' && q.id < NET.id);
function famGo(f, v, dt) {   // 길을 따라 걷기
  const p = f.path; if (!p || f.pi >= p.length) { f.v = 0; return true; } f.lk = (f.lk || 0) - dt; if (f.lk <= 0) { f.lk = .15; for (let i = min(p.length - 1, f.pi + 7); i > f.pi; i--) if (clear(f.x, f.z, p[i][0], p[i][1])) { f.pi = i; break; } } const dx = p[f.pi][0] - f.x, dz = p[f.pi][1] - f.z, d = hypot(dx, dz) || .01, s = min(d, v * dt); f.x += dx / d * s; f.z += dz / d * s; f.yaw += angDiff(f.yaw, atan2(dx, dz)) * min(1, dt * 9); f.v = v; if (d - s < .4) f.pi++; return false;
}
function famPick(f, lo, hi, away) {   // 갈 곳 고르기: 쫓기면 추격자 반대쪽
  let b_ = null, bs = -1e9; for (let i = 0; i < 26; i++) { const k = pickR(walkCells.V), x = X0 + (k % GW) * CS + 1, z = Z0 + ((k / GW) | 0) * CS + 1, d = hypot(x - f.x, z - f.z); if (d < lo || d > hi || hypot(x - f.ax, z - f.az) > 78) continue; let s = rnd(12); if (away) for (const h of away) s += min(40, hypot(h.x - x, h.z - z)); if (s > bs) { bs = s; b_ = [x, z]; } } if (!b_ && hypot(f.x - f.ax, f.z - f.az) > 20) b_ = [f.ax, f.az]; f.path = b_ && walkPath(f.x, f.z, ...b_); f.pi = 0; return !!f.path;
}
function updFams(dt) {
  if (G.endless || !fams.length) return; if (G.tg >= 0 && !want_(G.tg) || G.tg < 0 && G.got.length < 4) pickTg(); const own = famOwner(), ps = [P, ...(NET.on ? here().filter(q => q.md == 'play').map(q => q.P) : [])];
  for (const f of fams) {
    if (!want_(f.i)) continue; const m = LMX(f.i); if (human(f.i)) { f.off = 1; } else { f.off = 0; if (f.i != G.tg && G.tg >= 0 && hypot(f.x - P.x, f.z - P.z) < 9) { const g = LMX(G.tg); if (hypot(g.x - P.x, g.z - P.z) > 14) { G.tg = f.i; G.up = 0; } } }
    if (f.off) { if (f.i != G.tg && hypot(m.x - P.x, m.z - P.z) < 7) { const g = LMX(G.tg); if (hypot(g.x - P.x, g.z - P.z) > 14) { G.tg = f.i; G.up = 0; } } continue; }
    f.sayT -= dt; f.free = max(0, f.free - dt);
    if (!own) { if (f.nx !== undefined) { const k = 1 - Math.exp(-dt * 9), ox = f.x, oz = f.z; if (hypot(f.nx - f.x, f.nz - f.z) > 12) { f.x = f.nx; f.z = f.nz; } else { f.x = lerp(f.x, f.nx, k); f.z = lerp(f.z, f.nz, k); } f.yaw += angDiff(f.yaw, f.nyaw) * min(1, dt * 9); f.v = lerp(f.v, hypot(f.x - ox, f.z - oz) / max(dt, .001), .2); } }
    else {
      let q = null, qd = 1e9, nd = 1e9; for (const p of ps) { const d = hypot(p.x - f.x, p.z - f.z); nd = min(nd, d); if (d < qd && !(p.cage > 0) && abs(p.y - f.y) < 5) { qd = d; q = p; } } const pr = pursuers(f.i), cl = pr.filter(h => h.stun <= 0 && !/fly|down/.test(h.st) && hypot(h.x - f.x, h.z - f.z) < 1.8);
      if (cl.length) { f.hold += dt * (.7 + .3 * cl.length); f.v = 0; f.st = 'held'; if (f.sayT <= 0) { UI.say(f, pickR(['도와줘!', '이거 놔!', '이안아, 여기야!'].slice(f.dog ? 0 : 0)).replace(/^.*$/, s => f.dog ? '깨갱! 멍멍!' : s), 1.6); f.sayT = 2.2; } if (f.hold > 5.5) famFree(f); }
      else {
        f.hold = max(0, f.hold - dt); const eye = q && qd < 15 && (qd < 6 || clear(f.x, f.z, q.x, q.z)); if (eye) { if (!f.see) { f.see = 1; UI.say(f, FHI[f.i], 2); f.hop = 1; if (f.dog) SFX.bark(); else SFX.item(); } f.st = 'see'; if (qd > 2.4) { const s = min(qd - 2.2, (qd > 7 ? 8.4 : 6.4) * dt), dx = (q.x - f.x) / qd, dz = (q.z - f.z) / qd, X = f.x + dx * s, Z = f.z + dz * s, k = cellAt(X, Z); if (k >= 0 && !G_.nav[k]) { f.x = X; f.z = Z; f.v = s / max(dt, .001); f.stk = 0; } else { f.stk = 1; f.v = 0; } f.path = null; f.yaw += angDiff(f.yaw, atan2(dx, dz)) * min(1, dt * 9); } else { f.v = 0; f.yaw += angDiff(f.yaw, atan2(q.x - f.x, q.z - f.z)) * min(1, dt * 7); } }
        else { if (qd > 24) f.see = 0;
          if (pr.length) { if (f.st != 'flee' || !f.path || f.pi >= f.path.length) { f.st = 'flee'; famPick(f, 24, 70, pr); } famGo(f, f.dog ? 6.5 : 5.7, dt); if (f.sayT <= 0) { UI.say(f, pickR(FRUN[f.i]), 1.8); f.sayT = rnd(2.5, 4.5); } }
          else if (f.st == 'idle') { f.v = 0; f.tw -= dt; f.yaw += sin(G.clock * 1.3 + f.i) * dt * .9; if (f.tw <= 0) { f.st = famPick(f, 18, 60) ? 'walk' : 'idle'; f.tw = rnd(1, 2.4); } if (f.sayT <= 0) { UI.say(f, pickR(FSAY[f.i]), 2.4); f.sayT = rnd(4, 8); } }
          else { if (famGo(f, f.dog ? 4.2 : 3.1, dt)) { f.st = 'idle'; f.tw = rnd(.8, 2.6); } if (f.sayT <= 0) { UI.say(f, pickR(FSAY[f.i]), 2.4); f.sayT = rnd(4, 8); } }
        }
      }
      // 가족을 쫓는 추격자
      f.ptT -= dt; if (f.ptT <= 0) { f.ptT = rnd(2.2, 4); const mx = { easy: 1, normal: 2, hard: 4 }[G.diff] + (G.day > 3 ? 1 : 0); if (nd < 95 && f.free <= 0 && pr.length < mx && G.calm <= 0 && G.hunters.length < 44 && !G.boss) famChaser(f); }
    }
    f.y = lerp(f.y, max(0, gmax(f.x, f.z, .2)), min(1, dt * 12)); f.phase += f.v * dt * (f.dog ? 2.6 : 1.6); f.wave = f.st == 'see' && f.v < .5 && !f.dog; const l = f.tr[0]; if (!l || hypot(l[0] - f.x, l[1] - f.z) > 1.2) { f.tr.unshift([f.x, f.z]); if (f.tr.length > 50) f.tr.pop(); } m.x = f.x; m.z = f.z; m.hot = pursuers(f.i).length || f.nh || 0;
    if (m.hot && hypot(f.x - P.x, f.z - P.z) < 55) tip('famp', `${jo(CREW[f.i].n, '이', '가')} 쫓기고 있다! 추격자를 걷어차서 떼어 내자`, 5);
  }
}
function famChaser(f) {
  for (let i = 0; i < 30; i++) { const a = rnd(TAU), r = rnd(11, 19), x = f.x + cos(a) * r, z = f.z + sin(a) * r, k = cellAt(x, z); if (k < 0 || G_.nav[k] || G_.h[k] > 3 || hypot(x - P.x, z - P.z) < 16) continue; if (hypot(x - P.x, z - P.z) < 45 && (-sin(cam.yaw) * (x - P.x) - cos(cam.yaw) * (z - P.z)) / hypot(x - P.x, z - P.z) > .5) continue; const w = walkPath(x, z, f.x, f.z); if (!w || w.length > 26) continue;
    const h = mkHunter(pickR(G.day < 2 ? ['c', 'g'] : G.day < 4 ? ['c', 'g', 'b', 'k'] : ['g', 'b', 'k', 'k']), x, z); h.tg = f.i; h.way = w; h.wi = 0; UI.say(h, pickR(['저 사람, 그 애 가족이다!', '따라가면 이안이가 나온다!', '가족도 현상금 주나?']), 1.6); return; }
}
// 가족을 쫓는 사람: 가족의 발자국을 따라간다. 이안이를 보면 바로 이쪽으로 온다
function famHunt(h, dt) {
  const f = fams[h.tg]; if (!f || !want_(h.tg) || f.off || G.ep != 2) { delete h.tg; return false; } const px = P.x - h.x, pz = P.z - h.z, pd = hypot(px, pz); if (pd < 6.5 && !hidden_() && P.cage <= 0 && abs(P.y - h.y) < 2.5 && h.stun <= 0 && sight(h.x, h.y + 1.6, h.z, P.x, P.y + 1.3, P.z)) { delete h.tg; h.st = 'spot'; h.t = .35; UI.say(h, pickR(['어? 진짜가 여기 있다!', '노란 후드티다!', '큰 게 걸렸다!']), 1.4); return true; }
  const dx = f.x - h.x, dz = f.z - h.z, d = hypot(dx, dz) || .01; if (d > 70 || pd > 135) { h.gone = true; return true; } h.gr = 0; let tx, tz; if (d < 14 && clear(h.x, h.z, f.x, f.z)) { tx = dx; tz = dz; h.way = null; } else {
    h.gt = (h.gt || 0) - dt; if (h.gt <= 0) { h.gt = .35; h.cr = null; for (const c of f.tr) if (hypot(c[0] - h.x, c[1] - h.z) < 18 && clear(h.x, h.z, c[0], c[1])) { h.cr = c; break; } if (!h.cr && !(h.way && h.wi < h.way.length)) { h.way = walkPath(h.x, h.z, f.x, f.z); h.wi = 0; h.gt = .8; if (!h.way) h.lost = (h.lost || 0) + 1; if (h.lost > 6) { h.gone = true; return true; } } }
    const c = h.cr || h.way && h.way[h.wi]; if (c) { tx = c[0] - h.x; tz = c[1] - h.z; if (!h.cr && hypot(tx, tz) < .8) h.wi++; } else { tx = dx; tz = dz; } }
  const l = hypot(tx, tz) || 1; let sp = h.stun > 0 ? 0 : h.sp * .93; if (d < 1.5) { sp = 0; h.gr = 1; } let sx = 0, sz = 0; for (const o of G.hunters) { if (o === h || /out|down/.test(o.st)) continue; const ax = h.x - o.x, az = h.z - o.z, q = ax * ax + az * az; if (q < 1.1 && q > .0001) { sx += ax * (1.1 - q) * 1.6; sz += az * (1.1 - q) * 1.6; } }
  const k = 1 - Math.exp(-dt * 8); h.vx = lerp(h.vx, tx / l * sp + sx * 2, k); h.vz = lerp(h.vz, tz / l * sp + sz * 2, k); moveBody(h, h.vx * dt, h.vz * dt, dt); h.yaw += angDiff(h.yaw, atan2(d < 1.5 ? dx : tx, d < 1.5 ? dz : tz)) * min(1, dt * 10); h.phase += hypot(h.vx, h.vz) * dt * 1.6; if (sp > 1) stuck(h, dt); return true;
}
function famFree(f) { f.hold = 0; f.free = 7; f.atk = .5; f.sayT = 1; SFX.push(); if (f.dog) SFX.bark(); if (f.i == 1) SFX.snap(); ring(f.x, f.y + .6, f.z, 5, [C(0xffffff), W3, C(0x7fb4e8), C(0xe8432a)][f.i], .4); UI.pop(['왈왈!!', '찰칵!', '으랏차!', '뜨거워!'][f.i], f.x, f.y + 2.4, f.z); for (const h of G.hunters) if (hypot(h.x - f.x, h.z - f.z) < 4.5) { const t = h.tg; hitH(h, h.x - f.x || .1, h.z - f.z, 11, 6, 1, 'push'); if (t !== undefined) h.tg = t; } f.st = 'flee'; f.path = null; }
// 사람이 나가거나 들어오면 인공지능 가족을 맞춘다
function syncCrew() {
  if (G.ep != 2 || G.mode != 'play') return; for (let i = crew.length - 1; i >= 0; i--) if (crew[i].i < 4 ? human(crew[i].i) || want_(crew[i].i) : human(-1)) crew.splice(i, 1); const add = i => { if (!crew.some(c => c.i == i)) crew.push(Object.assign(mkCrew(i), { x: P.x, z: P.z, y: P.y })); }; for (const i of G.got) if (!human(i)) add(i); if (NET.on && !human(-1)) add(4);
}
function drawFams() {
  if (G.ep != 2 || G.endless || /title|intro|story|bye|home/.test(G.mode)) return; for (const f of fams) { if (!want_(f.i)) continue; const m = LMX(f.i); if (!m.item) { if (seen(f.x, f.z, 120)) { f.hop = max(0, (f.hop || 0) - .03); if (f.dog) f.lx = f.st == 'see' || f.st == 'held' ? abs(sin(G.clock * 7)) * .5 : 0; f.atk = max(0, (f.atk || 0) - .02); drawCrew(f); } continue; } if (!seen(m.x, m.z, 120)) continue; base(m.x, .1 + abs(sin(G.clock * 3)) * .25, m.z, G.clock);
    if (f.i == 0) { cb(0, .4, 0, .62, .8, .62, K.red, .2); cb(0, .4, 0, .8, .62, .62, K.red, .2); cb(0, .4, 0, .62, .62, .8, K.red, .2); cb(0, .4, 0, .82, .14, .82, K.wh, .2); } else if (f.i == 1) { cb(0, .45, 0, .9, .6, .45, K.bk); cb(0, .45, .3, .4, .4, .3, K.gl, .2); cb(0, .8, 0, .3, .14, .3, K.gy); cb(-.3, .62, .24, .14, .1, .04, [1, .45, .6], .3); } else if (f.i == 2) { cb(0, .6, 0, .9, 1.1, .45, C(0x2f6fd0)); cb(0, .6, 0, .93, .08, .48, K.bk); cb(0, 1.3, 0, .4, .3, .08, K.gy); } else { cb(0, .35, 0, 1, .6, 1, K.gy); cb(0, .66, 0, .84, .1, .84, K.red, .4); for (const s of [-.62, .62]) cb(s, .5, 0, .3, .1, .2, K.bk); cb(.1, .74, .1, .3, .1, .16, K.wh, .2); } }
}
function drawPots() { for (const p of pots) { const k = min(1, p.t / p.l); base(lerp(p.x0, p.x, k), lerp(p.y0, p.y + .6, k) + sin(k * PI) * 3, lerp(p.z0, p.z, k), k * 9, k * 6); cb(0, 0, 0, .8, .45, .8, K.red, .3); cb(0, .26, 0, .66, .1, .66, [1, .45, .25], .4); for (const s of [-.16, .16]) cb(s, .34, s, .12, .12, .4, [1, .96, .9], .2); } }

// ── 사람마다 다른 밀치기 기술 (act.shake 가 부른다). 기본 밀치기로 이어 가려면 배율을 돌려준다
function throwPot(x, y, z) { const N = near_(x, z, 17); let h = null, m = 0; for (const o of N) { let n = 0; for (const q of N) if (hypot(o.x - q.x, o.z - q.z) < 4) n++; if (n > m) { m = n; h = o; } } const t = h || { x: P.x + sin(P.yaw) * 8, y: P.y, z: P.z + cos(P.yaw) * 8 }; pots.push({ x0: x, y0: y + 2, z0: z, h, x: t.x, y: t.y, z: t.z, t: 0, l: .35 + hypot(t.x - x, t.z - z) * .035 }); nev('y', r1(x), r1(z), r1(t.x), r1(t.z), r1(t.y)); if (h) P.yaw = atan2(h.x - x, h.z - z); }
function rolePush() {
  const r = role(); P.pushCd = pushMax(); if (r == 1) { SFX.bark(); setTimeout(() => SFX.bark(), 130); UI.pop('왈왈!!', P.x, P.y + 1.8, P.z); return { R: 6.4, pw: .72, stun: 2, t: 0 }; }
  if (r == 2) { UI.flash(); SFX.snap(); UI.pop('찰칵!!', P.x, P.y + 2.6, P.z); for (const h of foes()) { const d = hypot(h.x - P.x, h.z - P.z); if (d > 11 || d < 4.2 || /fly|out|down|rope/.test(h.st) || abs(h.y - P.y) > 4) continue; if (h.net) nev('z', h.net.id, h.nid); else { h.st = h.k == 'f' ? 'sq' : 'chase'; h.stun = 3.4; } h.stun = 3.4; } for (const d of G.drones) if (hypot(d.x - P.x, d.z - P.z) < 16 && d.st != 'fall') { d.st = 'fall'; d.vx = d.vz = 0; d.vy = 1; G.kos++; } ring(P.x, P.y + 1.2, P.z, 11, W3, .35); return { R: 4.2, pw: .95, stun: 1.5, t: 0 }; }
  if (r == 3) { UI.pop(pickR(['으랏차!', '비켜라!']), P.x, P.y + 2.7, P.z); return { R: 6.4, pw: 1.45, stun: 1.2, t: 0, d: 1 }; }
  if (r == 4) { throwPot(P.x, P.y, P.z); SFX.swing(); UI.pop('뜨거워!', P.x, P.y + 2.7, P.z); nev('a', r1(P.x), r1(P.z)); P.gauge = max(0, P.gauge - 6); return { R: 3.4, pw: .8, stun: 1, t: 0 }; } return { R: 5, pw: 1, stun: 1, t: 1 };
}

// ── 보스: FBI 방패 부대 열 명. 헬기에서 밧줄을 타고 내려와 방패로 벽을 세우고 다가온다
const FBW = () => G.hunters.filter(h => h.k == 'f' && h.st != 'out' && h.hp > 0);
function startBoss() {
  const n = clamp(G.fbn || 10, 1, 10), A = AR(); G.fbn = 0; G.boss = { sq: 1, st: 'drop', t: 0, x: A.x, z: A.z, y: A.y, yaw: atan2(P.x - A.x, P.z - A.z), hp: n, max: 10, cd: 2, phase: 0, flash: 0 };
  for (let i = 0; i < n; i++) { let x = A.x + (i % 5 - 2) * 2.1, z = A.z + (i < 5 ? -1.5 : 1.5); if (solid(x, z, .4, A.y + .6, A.y + 1.7, null)) { x = A.x + rnd(-2, 2); z = A.z + rnd(-2, 2); } const h = mkHunter('f', x, z); h.y = A.y + 23; h.st = 'rope'; h.t = -.18 * i - .5; h.hp = ({ easy: 1.3, normal: 2, hard: 2.7 }[G.diff]) * (G.ep == 2 ? 1.7 : .75) + (team() > 2 ? .6 : 0); h.shield = true; h.ground = false; h.yaw = G.boss.yaw; }
  UI.banner('FBI 방패 부대 10명 도착', G.ep == 2 ? '밀치기로 방패를 부수고 바다에 빠트리자' : '방패는 발차기를 막는다. 밀치기로 부순 다음 차자'); SFX.news(); noise(4, 70, 160, .5, .8); for (let i = 0; i < 16; i++) tone(58, 44, .09, 'square', .07, i * .2);
}
function aimAt(b_) { let T_ = P.cage > 0 || G.mode != 'play' ? null : P, id = '', d = T_ ? hypot(P.x - b_.x, P.z - b_.z) : 1e9; if (NET.on) for (const q of here()) if (q.cage <= 0 && q.md == 'play') { const e = hypot(q.P.x - b_.x, q.P.z - b_.z) + 1; if (e < d) { d = e; T_ = q.P; id = q.id; } } return [T_, id, d]; }
function fbStrike(T_, id, h, g, pw) { const dx = T_.x - h.x, dz = T_.z - h.z; if (id) { nev('f', id, r1(dx), r1(dz), g, pw); return; } if (hurt(g, dx, dz, pw, 'F')) { SFX.clang(); SFX.hit(); UI.pop('쾅!', P.x, P.y + 2, P.z); G.catcher = h; } }
function bossWin() { const b_ = G.boss; b_.st = 'dead'; b_.t = 0; b_.hp = 0; SFX.up(); SFX.big(); G.shake = .6; UI.banner('FBI 방패 부대를 물리쳤다!', G.ep == 2 ? '모두 수상택시로!' : '아파트 정문이 열렸다. 101동으로!'); setGate(false); }
function updBoss(dt) {
  const b_ = G.boss; if (!b_) return; if (b_.net) return netBossStep(b_, dt); b_.t += dt; if (b_.st == 'dead') { if (b_.t > 1) { G.boss = null; G.bossDone = true; } return; } const L_ = FBW(), n = L_.length; b_.hp = n; if (!n) return bossWin(); if (b_.st == 'drop') { if (!L_.some(h => h.st == 'rope')) { b_.st = 'walk'; b_.t = 0; b_.cd = 1.6; UI.say(L_[0], 'FBI다! 전원 전진!', 1.8); SFX.alert(); } return; }
  const A = AR(), [T_, id, d] = aimAt(b_), far = !T_ || hypot(T_.x - A.x, T_.z - A.z) > 38, sin_ = sin(b_.yaw), cos_ = cos(b_.yaw); if (T_ && !far) b_.yaw += angDiff(b_.yaw, atan2(T_.x - b_.x, T_.z - b_.z)) * min(1, dt * 2.6);
  { const gx = far ? A.x : T_.x - sin_ * 5, gz = far ? A.z : T_.z - cos_ * 5, dx = gx - b_.x, dz = gz - b_.z, l = hypot(dx, dz) || 1, s = b_.st == 'rest' ? 0 : min(l, 3.1 * DIFF[G.diff].sp * dt), X = b_.x + dx / l * s, Z = b_.z + dz / l * s, k = cellAt(X, Z); if (k >= 0 && !G_.nav[k]) { b_.x = X; b_.z = Z; } else if (l > 1) { b_.x = lerp(b_.x, A.x, dt * .5); b_.z = lerp(b_.z, A.z, dt * .5); } b_.y = max(0, gmax(b_.x, b_.z, .2)); }
  // 자리 잡기: 앞줄 여섯, 뒷줄 넷. 포위 때는 둥글게
  const fr = ceil(n * .6); L_.forEach((h, i) => { const r = i < fr ? 0 : 1, m = r ? n - fr : fr, o = ((i - (r ? fr : 0)) - (m - 1) / 2) * 1.35, fw = -r * 1.5 - (r ? 0 : o * o * -.07); h.gx = b_.x + cos_ * o + sin_ * fw; h.gz = b_.z - sin_ * o + cos_ * fw; h.gy = b_.yaw; h.fast = 0; if (b_.st == 'ring' && T_) { const a = i / n * TAU + b_.t * .5; h.gx = b_.rx + cos(a) * b_.r; h.gz = b_.rz + sin(a) * b_.r; h.gy = atan2(b_.rx - h.x, b_.rz - h.z); h.fast = 1; } });
  if (b_.st == 'walk') { b_.cd -= dt; if (b_.cd <= 0 && !far && d < 15) { b_.st = 'wind'; b_.t = 0; b_.mv = n > 4 && Math.random() < .42 ? 'ring' : 'rush'; SFX.alert(); UI.say(L_[0], b_.mv == 'ring' ? '포위해!' : '돌격!', 1); if (b_.mv == 'rush') G.marks.push({ k: 'none', x: T_.x, z: T_.z, y: max(0, gmax(T_.x, T_.z, .2)), r: 2.4, t: 0, l: .85, show: 1 }); } }
  else if (b_.st == 'wind') { if (b_.t > .8) { b_.t = 0; if (!T_ || far) { b_.st = 'walk'; b_.cd = 1; } else if (b_.mv == 'ring') { b_.st = 'ring'; b_.r = 6; b_.rx = T_.x; b_.rz = T_.z; } else { b_.st = 'rush'; SFX.swing(); const R_ = L_.filter(h => h.st == 'sq' && h.stun <= 0).sort((a, c) => hypot(a.x - T_.x, a.z - T_.z) - hypot(c.x - T_.x, c.z - T_.z)).slice(0, G.diff == 'hard' ? 5 : 4), me = T_ === P; for (const h of R_) { const dx = T_.x + (me ? mvx * .3 : 0) + rnd(-.8, .8) - h.x, dz = T_.z + (me ? mvz * .3 : 0) + rnd(-.8, .8) - h.z, l = hypot(dx, dz) || 1; h.st = 'rush'; h.t = 0; h.dx = dx / l; h.dz = dz / l; h.hd = 0; } } } }
  else if (b_.st == 'rush') { if (b_.t > .8) { b_.st = 'rest'; b_.t = 0; } }
  else if (b_.st == 'ring') { if (!T_ || far) { b_.st = 'walk'; b_.cd = 1; } else { const k = min(1, dt * 2.6); b_.rx = lerp(b_.rx, T_.x, k); b_.rz = lerp(b_.rz, T_.z, k); b_.r = max(1.7, 6 - b_.t * 1.75); if (b_.t > 2.7) { const N = L_.filter(h => hypot(h.x - T_.x, h.z - T_.z) < 2.7 && !/fly|down/.test(h.st)).length; SFX.big(); G.shake = max(G.shake, .5); ring(b_.rx, b_.y + .3, b_.rz, 3.4, RED, .3); if (N > 2 && T_.y < b_.y + 1) fbStrike(T_, id, { x: T_.x - sin_, z: T_.z - cos_, k: 'f' }, 13, 9); b_.st = 'rest'; b_.t = 0; for (const h of L_) if (h.st == 'sq') { h.st = 'low'; h.t = 0; } } } }
  else if (b_.st == 'rest' && b_.t > 1.5) { b_.st = 'walk'; b_.cd = rnd(.8, 2) * (.5 + n / 20); }
}
// 부대원 한 명의 움직임 (updHunters 가 부른다)
function fbStep(h, dt) {
  const b_ = G.boss; if (h.st == 'rope') { if (h.t > 0) { h.y -= dt * 11; const f = max(0, gmax(h.x, h.z, .2)); if (h.y <= f) { h.y = f; h.st = 'sq'; h.t = 0; h.ground = true; h.vy = 0; SFX.land(); burst(h.x, h.y, h.z, 7, DUST, 3); } } h.vx = h.vz = 0; return; }
  if (!b_ || b_.net || b_.st == 'dead') { h.gone = true; return; } const T_ = aimAt(h);
  if (h.st == 'rush') { h.vx = h.dx * 14; h.vz = h.dz * 14; moveBody(h, h.vx * dt, h.vz * dt, dt); h.yaw = atan2(h.dx, h.dz); h.phase += dt * 20; if (!h.hd && T_[0] && hypot(T_[0].x - h.x, T_[0].z - h.z) < 1.5 && abs(T_[0].y - h.y) < 1.4) { h.hd = 1; fbStrike(T_[0], T_[1], h, 10, 10); } if (h.t > .62) { h.st = 'low'; h.t = 0; } return; }
  if (h.st == 'low') { h.vx *= .8; h.vz *= .8; moveBody(h, h.vx * dt, h.vz * dt, dt); if (h.t > 1.5) h.st = 'sq'; return; }
  if (h.st != 'sq') { h.st = 'sq'; h.t = 0; } let sp = h.stun > 0 ? 0 : h.fast ? 8.5 : 6.4, dx = (h.gx === undefined ? b_.x : h.gx) - h.x, dz = (h.gz === undefined ? b_.z : h.gz) - h.z; const l = hypot(dx, dz) || .01; if (l > 6 && !clear(h.x, h.z, h.x + dx, h.z + dz) && flowDir(h, tmp)) { dx = tmp.x * l; dz = tmp.z * l; } sp = min(sp, l * 5); let sx = 0, sz = 0; for (const o of G.hunters) { if (o === h || /out|down/.test(o.st)) continue; const ax = h.x - o.x, az = h.z - o.z, q = ax * ax + az * az; if (q < .9 && q > .0001) { sx += ax * (.9 - q) * 1.6; sz += az * (.9 - q) * 1.6; } }
  const k = 1 - Math.exp(-dt * 9); h.vx = lerp(h.vx, dx / l * sp + sx * 2, k); h.vz = lerp(h.vz, dz / l * sp + sz * 2, k); moveBody(h, h.vx * dt, h.vz * dt, dt); h.phase += hypot(h.vx, h.vz) * dt * 1.6; if (h.stun <= 0) h.yaw += angDiff(h.yaw, l > 3 ? atan2(dx, dz) : h.gy || 0) * min(1, dt * 9); if (l > 2 && sp > 1) stuck(h, dt);
  // 바로 앞에 있으면 방패로 민다
  if (h.stun <= 0 && h.cd <= 0 && T_[0] && hypot(T_[0].x - h.x, T_[0].z - h.z) < 1.35 && abs(T_[0].y - h.y) < 1.4 && b_.st != 'drop') { h.cd = 1.8; fbStrike(T_[0], T_[1], h, 6, 6); }
}
function netBossStep(b_, dt) {
  const q = b_.net, r = q.b; b_.t += dt; if (!NET.q.has(q.id) || !live(q) || !r) { if (q.w && q.w.bd) { if (!G.bossDone) { G.bossDone = true; setGate(false); } G.boss = null; } else if (b_.st != 'dead' || b_.t > 1.5) { G.fbn = max(1, ceil(b_.hp)); G.boss = null; } return; }
  const k = 1 - Math.exp(-dt * 11); b_.x = lerp(b_.x, r.x, k); b_.y = lerp(b_.y, r.y, k); b_.z = lerp(b_.z, r.z, k); b_.yaw = r.yaw; b_.hp = r.hp; b_.max = r.max; if (r.st != b_.st) { b_.st = r.st; b_.t = r.t; if (r.st == 'wind') SFX.alert(); if (r.st == 'dead') { SFX.up(); SFX.big(); G.shake = .6; UI.banner('FBI 방패 부대를 물리쳤다!', G.ep == 2 ? '모두 수상택시로!' : '아파트 정문이 열렸다. 101동으로!'); setGate(false); } }
}
function drawSquadAir() {   // 헬기와 밧줄
  const b_ = G.boss; if (!b_ || !(b_.st == 'drop' || b_.st != 'dead' && b_.fly !== 9)) return; if (b_.st == 'drop') b_.fly = 0; else { b_.fly = (b_.fly || 0) + .016; if (b_.fly > 3) { b_.fly = 9; return; } } const u = b_.fly || 0, x = b_.hx === undefined ? b_.hx = b_.x : b_.hx, z = b_.hz === undefined ? b_.hz = b_.z : b_.hz, y = b_.hy === undefined ? b_.hy = b_.y : b_.hy, Y = y + 25 + sin(G.clock * 2) * .3 + u * u * 5, X = x + u * u * 12;
  for (const h of FBW()) if (h.st == 'rope') { base(0, 0, 0, 0); cb(h.x, (h.y + Y) / 2 + .8, h.z, .07, Y - h.y, .07, K.bk); } base(X, Y, z, PI / 2, u ? .16 : 0); cb(0, 1.2, 0, 3.4, 2.6, 8, K.navy); cb(0, 1.5, 4, 2.8, 1.7, 1, K.gl, .2); cb(0, 1.9, -6.2, .9, .9, 5.4, K.navy); cb(0, 3, -8.4, .3, 2.4, 1.2, K.navy); cb(0, 1.4, 0, 3.46, .9, 3.4, K.ye, .3); fbi(1.76, 1.4, 0, 1.6, 1); fbi(-1.76, 1.4, 0, 1.6, -1); cb(0, 2.8, 0, .4, .6, .4, K.bk); for (const s of [-1.3, 1.3]) cb(s, -.5, 0, .16, .16, 6, K.bk); base(X, Y + 3.2, z, G.clock * 24); cb(0, 0, 0, 14, .08, .45, K.gy); cb(0, 0, 0, .45, .08, 14, K.gy); base(X, Y, z, PI / 2); cube(.3, 3.2, -8.6, G.clock * 26, 0, 0, 0, 0, .06, 2.6, .25, 0, ...K.lg);
}
function fbi(x, y, z, s, d) { const c = K.bk, e = (o, v, w, h) => cb(x, y + v * s * .1, z - d * o * s * .1, .04, h * s * .1, w * s * .1, c); e(-6, 0, 1, 5); e(-4.6, 2, 2.6, 1); e(-4.9, 0, 2, 1); e(-1.4, 0, 1, 5); e(0, 2, 2, 1); e(0, 0, 2, 1); e(0, -2, 2, 1); e(1.3, 1, 1, 1.4); e(1.3, -1, 1, 1.4); e(4.6, 0, 1, 5); }
// 정면(+z)에 FBI 글자. hy,hz=붙일 자리
function fbiF(x, y, z, s, c) { const e = (o, v, w, h) => cb(x - o * s, y + v * s, z, w * s, h * s, .03, c, .25); e(4.6, 0, 1, 5); e(3.2, 2, 2.4, 1); e(3.5, 0, 1.8, 1); e(1, 0, 1, 5); e(-.4, 2, 2, 1); e(-.4, 0, 2, 1); e(-.4, -2, 2, 1); e(-1.6, 1, 1, 1.4); e(-1.6, -1, 1, 1.4); e(-4.2, 0, 1, 5); }
