// ───────────────────────── v0.8: 시야와 따돌리기, 슬라이딩, 밑에 숨기, 쓰다듬기 ─────────────────────────
// ── 시야: 추격자의 눈에서 나까지 벽이 없으면 보인다
function wallAt(x, y, z) {
  const k = cellAt(x, z); if (k < 0) return false; const g = G_.h[k] / 2; if (g > y && !(G_.br[k] && y < g - 1.1)) return true; const a = floor((x - X0) / HS), d = floor((z - Z0) / HS); if (a < 0 || d < 0 || a >= HX || d >= HZ) return false;
  for (const q of hash[d * HX + a]) if (q.y1 > y && q.y0 < y && q.x0 < x && q.x1 > x && q.z0 < z && q.z1 > z && !q.beam && max(q.x1 - q.x0, q.z1 - q.z0) > 1) return true; for (const c of G.cars) if (c.c && c.h > 1.9 && c.y + c.h > y && c.c.x0 < x && c.c.x1 > x && c.c.z0 < z && c.c.z1 > z) return true; return false;
}
function sight(ax, ay, az, bx, by, bz) { const n = ceil(hypot(bx - ax, bz - az) / .9); for (let i = 1; i < n; i++) { const t = i / n; if (wallAt(lerp(ax, bx, t), lerp(ay, by, t), lerp(az, bz, t))) return false; } return true; }
const LOSE = { easy: 1.3, normal: 1.8, hard: 2.6 }, HUNT = /^(chase|wind|grab|net|dwind|dash|lad)$/;
const hidden_ = () => P.hide > 0 || !!P.box && !P.box.seen || !!P.under && !P.under.seen;
function eyesOn(h) {   // 이 추격자에게 지금 보이는가
  const dx = P.x - h.x, dz = P.z - h.z, d = hypot(dx, dz); if (hidden_()) return false; if (d < 2.4 && abs(P.y - h.y) < 2.6) return true; const far = (h.sr == 1 ? 25 : 48) * (1 - .25 * night) * (P.slide > 0 ? .8 : 1); if (d > far) return false; if (h.sr == 1 && d > 4.5 && (sin(h.yaw) * dx + cos(h.yaw) * dz) / d < .25) return false; return sight(h.x, h.y + 1.6, h.z, P.x, P.y + (P.slide > 0 || P.swim ? .6 : 1.35), P.z);
}
function updStealth(dt) {
  if (G.mode != 'play') return; let any = false, n = 0; const L_ = G.last || (G.last = { x: P.x, z: P.z, vx: 0, vz: 0 });
  for (const h of G.hunters) {
    if (/out|fly|down|rope/.test(h.st) || h.tg !== undefined) continue; if (h.k == 'f') { any = true; continue; } h.et = (h.et === undefined ? rnd(.3) : h.et) - dt; if (h.et <= 0) { h.et = rnd(.16, .3); h.eye = eyesOn(h); if (h.eye && h.sr == 1) spotted(h); } if (h.sr != 1) n++; if (h.eye && h.sr != 1) any = true; if (h.st == 'grab') any = true;
  }
  if (!hidden_()) for (const d of G.drones) if (d.st != 'fall' && hypot(d.x - P.x, d.z - P.z) < 15) any = true; G.huntN = n;
  if (any) { if (G.unseen > .4) for (const h of G.hunters) if (h.sr == 2) { h.sr = 0; h.way = null; } G.unseen = 0; G.lost = false; L_.x = P.x; L_.z = P.z; L_.vx = mvx; L_.vz = mvz; } else { G.unseen = (G.unseen || 0) + dt; if (n && G.unseen > .4) for (const h of G.hunters) if (!h.sr && h.st == 'chase' && h.tg === undefined && h.k != 'f') { h.sr = 2; h.srN = 0; h.way = null; h.srT = 0; }   // 눈앞에서 사라지면 진짜 자리가 아니라 마지막으로 본 곳으로 뛴다
    if (n && G.unseen > LOSE[G.diff]) loseThem(); else if (!n && G.unseen > 1.5) G.lost = true; }
}
function loseThem() {   // 따돌렸다: 마지막으로 본 곳을 뒤지기 시작한다
  let n = 0; for (const h of G.hunters) if (h.sr != 1 && h.tg === undefined && h.k != 'f' && h.st != 'out') { if (!h.sr) { h.srN = 0; h.way = null; h.srT = rnd(.1, .8); } h.sr = 1; h.jt = 0; n++; } G.lost = true; if (!n) return; G.ditch = (G.ditch || 0) + 1; SFX.free(); UI.pop('따돌렸다!', P.x, P.y + 2.6, P.z); UI.hint('추격자가 나를 놓쳤다. 눈에 띄지 않게 움직이자', 3); const h = G.hunters.find(h => h.sr == 1 && seen(h.x, h.z, 34)); if (h) UI.say(h, pickR(['어디 갔지?', '놓쳤다!', '분명 이쪽이었는데']), 1.8);
}
function spotted(h) { G.lost = false; G.unseen = 0; UI.say(h, pickR(['저기 있다!', '찾았다!', '거기 서!']), 1.4); SFX.alert(); for (const o of G.hunters) if (o.sr && hypot(o.x - h.x, o.z - h.z) < 24) { o.sr = 0; o.way = null; } h.sr = 0; if (h.st == 'chase' && h.ground) { h.st = 'spot'; h.t = .4; } }
function searchStep(h, dt) {   // 마지막으로 본 곳까지 갔다가 둘레를 뒤지고, 못 찾으면 돌아간다
  const L_ = G.last || P; h.srT -= dt; let sp = 0, ux = 0, uz = 0; if (h.stun <= 0) {
    if (h.way && h.wi < h.way.length) { const c = h.way[h.wi]; ux = c[0] - h.x; uz = c[1] - h.z; const l = hypot(ux, uz) || 1; ux /= l; uz /= l; if (l < .9) h.wi++; else { h.lk = (h.lk || 0) - dt; if (h.lk <= 0) { h.lk = .2; for (let i = min(h.way.length - 1, h.wi + 6); i > h.wi; i--) if (clear(h.x, h.z, h.way[i][0], h.way[i][1])) { h.wi = i; break; } } } sp = h.sp * (h.sr == 2 ? 1 : h.srN < 2 ? .85 : .55); if (h.wi >= h.way.length) { h.way = null; h.srT = h.sr == 2 ? rnd(.1, .4) : rnd(.6, 1.7); if (h.sr == 1 && Math.random() < .35) UI.say(h, pickR(['여기 없는데?', '저쪽인가?', '냄새는 나는데…', '아무도 못 봤어요?']), 1.6); } }
    else if (h.srT <= 0) { h.srN++; if (h.srN > (G.diff == 'hard' ? 6 : 4) && hypot(h.x - P.x, h.z - P.z) > 20 && !seen(h.x, h.z, 60)) { h.gone = true; return; } let x = L_.x, z = L_.z; if (h.srN > 1) { const r = 7 + h.srN * 4, a = h.srN == 2 && hypot(L_.vx, L_.vz) > 1 ? atan2(L_.vx, L_.vz) + rnd(-.7, .7) : rnd(TAU); x += sin(a) * r; z += cos(a) * r; } const p = walkNear(x, z); h.way = walkPath(h.x, h.z, ...p); h.wi = 0; h.srT = rnd(.5, 1.2); if (!h.way) h.srT = .4; }
    else h.yaw += sin(G.clock * 2.4 + h.nid) * dt * 2.6;
  }
  const k = 1 - Math.exp(-dt * 7); h.vx = lerp(h.vx, ux * sp, k); h.vz = lerp(h.vz, uz * sp, k); moveBody(h, h.vx * dt, h.vz * dt, dt); const v = hypot(h.vx, h.vz); if (sp) h.yaw += angDiff(h.yaw, atan2(ux, uz)) * min(1, dt * 8); h.phase += v * dt * (h.k == 'r' && !h.foot ? 1 : 1.6); if (sp > 1) stuck(h, dt);
  if (P.under && !P.under.seen && hypot(h.x - P.x, h.z - P.z) < 2.6 && Math.random() < dt * { easy: .02, normal: .05, hard: .1 }[G.diff] * (1 + max(0, P.under.t - 12) * .6)) { P.under.seen = true; UI.say(h, '밑에 있다!', 1.6); spotted(h); }
}
function stealthMsg() {
  if (G.mode != 'play' || P.cage > 0 || G.grabbers || P.veh || P.box) return ''; if (P.under) return P.under.pull > .1 ? '끌려 나가기 직전! 빠져나가자' : P.under.seen ? '들켰다! 다른 데로 도망치자' : `${P.under.o.n} 밑에 숨는 중`; if (G.huntN && !G.lost && G.unseen > .5 && P.hide <= 0) return `사각지대! ${ceil(LOSE[G.diff] - G.unseen)}초만 더 숨자`; return '';
}

// ── 밑에 숨을 수 있는 것: 멈춘 차, 탁자, 노점, 수레
const SPOT = [], spot = (x, z, w, d, n, y1, reg = 'V') => SPOT.push({ x, z, w, d, n, h: y1, reg });
function placeCarts(L_, reg) {   // 길가의 군것질 수레
  for (const [x, z] of L_) { let b_ = null, bd = 1e9; area(x - 20, z - 20, x + 20, z + 20, (k, X, Z) => { const d = hypot(X - x, Z - z); if (d > bd || G_.h[k] || G_.br[k] || ![T.WALK, T.PLAZA, T.ALLEY, T.PAL].includes(G_.type[k])) return; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const q = k + a + c * GW; if (G_.nav[q] || G_.h[q] || G_.type[q] == T.BED || G_.type[q] == T.ROAD || G_.type[q] == VOID) return; } if (PBOX.some(p => hypot(p.x - X, p.z - Z) < 5) || ALLST.some(p => abs(p.x - X) < 6 && abs(p.z - Z) < 8)) return; bd = d; b_ = [X, Z, k]; }); if (!b_) continue; const [X, Z, k] = b_; addCol(X - 1.2, .75, Z - .7, X + 1.2, 1.15, Z + .7).cart = 1; G_.nav[k] = 1; SPOT.push({ x: X, z: Z, w: 2.4, d: 1.4, n: '수레', h: 1.1, reg, cart: 1, o: SPOT.length }); }
}
function drawCarts() {
  for (const s of SPOT) { if (!s.cart || s.reg != G.reg || !seen(s.x, s.z, 75)) continue; const c = [[.86, .2, .17], [.95, .55, .15], [.2, .5, .75], [.25, .6, .35]][s.o % 4]; base(s.x, 0, s.z, 0); cb(0, .95, 0, 2.4, .42, 1.4, [.72, .5, .3]); cb(0, 1.18, 0, 2.5, .06, 1.5, K.lg); for (const a of [-1, 1]) for (const e of [-1, 1]) cb(a * 1.1, 1.3, e * .62, .08, 2.6, .08, K.gy); for (const a of [-.8, .8]) cb(a, .36, .72, .72, .72, .1, K.bk); for (let i = 0; i < 5; i++) cb(-1.12 + i * .56, 2.65, 0, .56, .16, 1.9, i % 2 ? K.wh : c); for (let i = 0; i < 4; i++) cb(-.8 + i * .53, 1.3, 0, .36, .2, .7, [K.or, K.ye, [.8, .35, .2], [.95, .85, .6]][i]); }
}
function nearHide(reach) {
  if (P.y > 1.4) return null; let r = null, bd = reach; for (const c of G.cars) { if (!c.c || c.boat || c.air || c.cur > 2.5 || c.h < 1.3 || abs(c.rx || 0) > .1 || abs(c.y - P.y) > .8) continue; const q = c.c, d = hypot(max(q.x0 - P.x, 0, P.x - q.x1), max(q.z0 - P.z, 0, P.z - q.z1)); if (d < bd) { bd = d; r = { c, n: VH[c.k].n }; } }
  for (const s of SPOT) { if (s.reg != G.reg || abs(s.x - P.x) > 14 || abs(s.z - P.z) > 14) continue; const d = hypot(max(abs(P.x - s.x) - s.w / 2, 0), max(abs(P.z - s.z) - s.d / 2, 0)); if (d < bd) { bd = d; r = { s, n: s.n }; } } return r;
}
const uPos = o => o.c ? [o.c.x, o.c.z, max(o.c.y || 0, 0)] : [o.s.x, o.s.z, 0], canHide = () => G.mode == 'play' && !P.under && !P.veh && !P.box && !P.climb && !P.zip && !P.man && P.cage <= 0 && P.fly <= 0 && P.down <= 0 && !P.swim && !G.grabbers;
function goUnder(o) {
  if (!o || !canHide()) return false; let near = 99; for (const h of G.hunters) if (h.sr != 1 && h.eye && HUNT.test(h.st)) near = min(near, hypot(h.x - P.x, h.z - P.z)); const seen_ = near < 13; P.under = { o, t: 0, seen: seen_, pull: 0 }; P.slide = 0; P.run = false; P.ride = 0; P.sp = 0; P.beam = null; if (o.c) { o.c.hold = 15; o.c.cur = 0; } SFX.block(); UI.pop(seen_ ? '들켰다!' : '쏙', P.x, P.y + 2, P.z); if (seen_) SFX.alert(); tip('under', seen_ ? '보는 앞에서 숨으면 들킨다. 먼저 따돌리고 숨자' : `${o.n} 밑에 숨었다. 움직이거나 점프하면 나온다`, 4); return true;
}
function outUnder(ux, uz, why) {
  const u = P.under; if (!u) return; const o = u.o, [cx, cz, cy] = uPos(o), w = (o.c ? o.c.c ? (o.c.c.x1 - o.c.c.x0) / 2 : 1.6 : o.s.w / 2) + .5, d = (o.c ? o.c.c ? (o.c.c.z1 - o.c.c.z0) / 2 : 1.6 : o.s.d / 2) + .5; let b_ = null, bs = -9; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, sx = sin(a), sz = cos(a), k = min(w / max(abs(sx), .001), d / max(abs(sz), .001)), x = cx + sx * k, z = cz + sz * k; if (solid(x, z, P.r, cy + 1.05, cy + 1.8, null) || gmax(x, z, P.r) < cy - 1 || G.cars.some(q => q.c && q !== o.c && x > q.c.x0 - .4 && x < q.c.x1 + .4 && z > q.c.z0 - .4 && z < q.c.z1 + .4)) continue; const s = (ux || uz ? sx * ux + sz * uz : 0) - k * .05; if (s > bs) { bs = s; b_ = [x, z, a]; } }
  P.under = null; if (o.c) o.c.hold = 0; if (b_) { P.x = b_[0]; P.z = b_[1]; P.yaw = b_[2]; } P.y = max(0, gmax(P.x, P.z, .3)); P.ground = true; P.vy = 0; P.inv = max(P.inv, .35); SFX.swing(); burst(P.x, P.y + .3, P.z, 6, DUST, 2.5, .14, 1.5); if (why) UI.pop(why, P.x, P.y + 2.3, P.z);
}
function underStep(dt, m, ux, uz) {
  const u = P.under, [x, z, y] = uPos(u.o); u.t += dt; P.x = lerp(P.x, x, min(1, dt * 14)); P.z = lerp(P.z, z, min(1, dt * 14)); P.y = y; P.sp = 0; P.vy = 0; P.ground = true; P.roof = -1; P.floor = y; P.st = min(stMax(), P.st + dt * 24); if (P.tired && P.st > 28) P.tired = false; if (u.o.c) { const c = u.o.c; if (!G.cars.includes(c) || c.air) return outUnder(0, 0, '차가 사라졌다'); if (c.free) c.life = max(c.life, 6); else if (c.hold <= 0) return outUnder(0, 0, '차가 출발한다!'); }
  if (!u.seen && G.unseen > 1) P.gauge = max(0, P.gauge - dt * 3); u.mv = m > .5 ? (u.mv || 0) + dt : 0; if (u.mv > .22 && u.t > .35) return outUnder(ux, uz);
  if (!u.seen && G.boss && G.boss.st != 'dead' && u.t > .6) { u.seen = true; UI.pop('들켰다!', x, y + 2, z); SFX.alert(); }   // FBI 부대 앞에서는 숨을 수 없다
  if (!u.seen && u.t > 12) { if (!u.far) { u.far = 1; UI.hint('한곳에 오래 숨어 있으면 들킨다. 틈을 봐서 옮기자', 4); } if (G.last) { G.last.x = x; G.last.z = z; G.last.vx = G.last.vz = 0; } for (const h of G.hunters) if (h.sr == 1 && h.srN > 2) h.srN = 1; }
  if (u.seen) { let n = 0; const o = u.o, rw = o.c && o.c.c ? max(o.c.c.x1 - o.c.c.x0, o.c.c.z1 - o.c.c.z0) / 2 : max(o.s ? o.s.w : 3, o.s ? o.s.d : 3) / 2; for (const h of G.hunters) if ((h.st == 'chase' && h.sr != 1 || h.k == 'f' && h.ground && !/out|fly|down|rope/.test(h.st)) && !(h.stun > 0) && hypot(h.x - x, h.z - z) < rw + (h.k == 'f' ? 2 : 1.3)) n++; if (G.boss && G.boss.st != 'dead') n = max(n, 1); u.pull = n ? u.pull + dt * (.4 + .2 * n) : max(0, u.pull - dt); if (u.pull >= 1) { outUnder(0, 0, '끌려 나왔다!'); P.inv = 0; P.snare = .8; SFX.grab(); } if (G.lost) u.seen = false; }
}
// ── 슬라이딩: 낮게 미끄러진다. 추격자 두 명까지 다리를 걸고, 차나 탁자에 닿으면 밑으로 숨는다
act.slide = () => {
  if (P.cage > 0) return SFX.no(); if (P.under) return outUnder(sin(P.yaw), cos(P.yaw)); if (P.box) return boxAct('kick'); if (P.veh || P.climb || P.zip || P.man || P.fly > 0 || P.down > 0 || P.swim || !P.ground || G.grabbers || P.slideCd > 0) return SFX.no(); if (P.st < 10 || P.tired) return SFX.no(); const m = hypot(inp.x, inp.y); if (m > .2) { const s = sin(cam.yaw), c = cos(cam.yaw); P.yaw = atan2(c * inp.x + s * inp.y, -s * inp.x + c * inp.y); }
  const o = nearHide(1.5); if (o && goUnder(o)) return; P.slide = .62; P.slideCd = 1.25; P.sldN = 0; P.beam = null; P.ride = 0; P.st = max(0, P.st - 14); noise(.4, 1500, 500, .22, 1.2); burst(P.x, P.y + .1, P.z, 7, DUST, 3, .16, 1.5);
};
function slideStep(dt) {   // true면 이번 프레임의 움직임을 다 했다
  if (!(P.slide > 0)) return false; P.slide -= dt; const k = P.slide / .62, v = 6 + 7.5 * k; P.sp = v; const hit = moveBody(P, sin(P.yaw) * v * dt, cos(P.yaw) * v * dt, dt); if (floor(G.clock * 24) % 2) burst(P.x - sin(P.yaw) * .5, P.y + .08, P.z - cos(P.yaw) * .5, 1, DUST, 1.5, .16, 1); const o = nearHide(.75); if (o) { P.slide = 0; if (goUnder(o)) return true; } if (P.sldN < 2) for (const h of foes()) if (P.sldN < 2 && !/fly|out|down|rope/.test(h.st) && hypot(h.x - P.x, h.z - P.z) < 1.15 && abs(h.y - P.y) < 1.2 && hitH(h, sin(P.yaw) + (h.x - P.x) * .4, cos(P.yaw) + (h.z - P.z) * .4, 4.6, 3.6, 0, 'slide')) { P.sldN++; SFX.hit(); UI.pop('걸렸다!', h.x, h.y + 1.8, h.z); comboUp(1); } if (hit && k < .8 || !P.ground) P.slide = 0; if (P.slide <= 0) { P.slide = 0; P.sp = min(P.sp, 6); } return P.slide > 0;
}
// ── 행복이 쓰다듬기: 무릎을 꿇고 머리를 살살
function dogNear() { if (role() == 1 || P.swim || P.veh || !P.ground) return null; let r = null, bd = 2.7; const t = (o, k) => { const d = hypot(o.x - P.x, o.z - P.z); if (d < bd && abs(o.y - P.y) < 1.2) { bd = d; r = { o, k }; } }; if (G.mode == 'home') for (const n of npcs) n.dog && t(n, 'n'); for (const c of crew) c.dog && !c.act && !c.wet && !c.sit && t(c, 'c'); if (NET.on) for (const q of here()) if (q.c == 1 && q.cage <= 0 && q.x !== undefined && !q.P.veh && (G.mode == 'home') == (q.md == 'home')) t(q.P, q); return r; }
function petDog(d) { d = d || dogNear(); if (!d || P.pet) return; P.pet = { t: 0, l: 2.6, d, h: 0 }; P.sp = 0; P.run = false; inp.tap = {}; if (d.k !== 'n' && d.k !== 'c') nev('d', d.k.id); SFX.item(); if (d.k == 'n') { d.o.met = 1; if (npcs.every(q => q.met) && !npcs.all) { npcs.all = 1; UI.hint('이제 탁자 위에서 USB를 열어 보자', 5); } } }
function petStep(dt, m) {
  const p = P.pet, o = p.d.o, dx = o.x - P.x, dz = o.z - P.z, d = hypot(dx, dz) || .01; p.t += dt; if (p.t > p.l || m > .5 && p.t > .5 || d > 3.4 || p.d.k == 'c' && !crew.includes(o) || G.grabbers || P.fly > 0) { P.pet = null; o.petT = 0; if (p.t > p.l) { P.st = stMax(); P.tired = false; SFX.bark(); UI.pop('멍!', o.x, o.y + 1.8, o.z); } return false; } P.yaw += angDiff(P.yaw, atan2(dx, dz)) * min(1, dt * 12); P.sp = 0; o.petT = .3; if (p.d.k == 'n' || p.d.k == 'c') { const q = min(1, dt * 7), gx = P.x + sin(P.yaw) * .98, gz = P.z + cos(P.yaw) * .98; if (!solid(gx, gz, .25, P.y + .5, P.y + 1, null)) { o.x = lerp(o.x, gx, q); o.z = lerp(o.z, gz, q); } o.v = 0; o.yaw += angDiff(o.yaw, P.yaw + PI) * min(1, dt * 9); } if (p.t - p.h > .42) { p.h = p.t; burst(o.x, o.y + 1.15, o.z, 3, [C(0xff6f8f), C(0xffb3c6), C(0xff8fa8)], 1.1, .17, 3.2); noise(.13, 700, 900, .06, 1.5); } moveBody(P, 0, 0, dt); return true;
}
// 넓은 바다 끝: 부표로 줄을 쳐 보이게 한다
const EDGE = [[-638, 234, 198, 234], [198, 234, 198, 430], [198, 430, -230, 430], [-230, 430, -230, 598], [-230, 598, -638, 598], [-638, 598, -638, 234]]; let edT = 0;
function drawEdge() { if (G.reg != 'V' || G.mode == 'title' || G.mode == 'intro') return; const X = camera.position.x, Z = camera.position.z; for (const [a, b_, c, d] of EDGE) { const v = a == c; if (v ? abs(X - a) > 95 : abs(Z - b_) > 95) continue; const lo = v ? min(b_, d) : min(a, c), hi = v ? max(b_, d) : max(a, c), s = v ? Z : X; for (let q = max(lo, ceil((s - 80) / 7) * 7); q < min(hi, s + 80); q += 7) { const x = v ? a : q, z = v ? q : b_; if (!wetAt(x, z)) continue; const y = -1.15 + sin(G.clock * 1.7 + q) * .08; base(x, y, z, 0); cb(0, .1, 0, .8, .5, .8, q % 14 ? K.or : K.wh); cb(0, .55, 0, .4, .5, .4, q % 14 ? K.wh : K.or); base(0, 0, 0, 0); cb(x + (v ? 0 : 3.5), -1.12, z + (v ? 3.5 : 0), v ? .08 : 7, .06, v ? 7 : .08, K.wh); } } }
function edgeHint(x, z) { if (G.reg != 'V' || G.clock < edT) return; for (const [a, b_] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) { const k = cellAt(x + a, z + b_); if (k < 0 || G_.type[k] == VOID) { edT = G.clock + 9; UI.hint('부표 너머는 먼바다다. 뱃머리를 돌리자', 3); return; } } }
// 숨어 있거나 쓰다듬는 중에 다른 단추를 누르면 먼저 빠져나온다
for (const k of ['kick', 'push', 'jump', 'run', 'wall']) { const f = act[k]; act[k] = (...a) => { if (P.pet) P.pet.t = 99; if (P.under) return outUnder(-sin(cam.yaw), -cos(cam.yaw)); if (P.slide > 0) { if (k != 'jump') return; P.slide = 0; } return f.apply(act, a); }; }
const CART_S = [[-60, -134], [-24, -134], [36, -118], [-150, -84], [-170, -58], [-88, 8], [2, -22], [118, -84], [148, -40], [-116, 92], [40, 150], [92, 170], [190, 128], [-60, 176], [140, 0]], CART_B = [[-126, 528], [-20, 536], [-64, 590], [30, 596], [70, 612], [120, 600], [160, 606], [-104, 560], [196, 662]], CART_V = [[24, 362], [-104, 300], [-206, 258], [86, 282], [-396, 274], [-268, 340], [-336, 434], [-404, 482], [-268, 484], [-524, 322], [-592, 330], [-524, 514], [-616, 500], [-540, 574], [126, 382], [160, 262]];
