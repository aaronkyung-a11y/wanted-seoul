// ───────────────────────── v0.9: 회피 ─────────────────────────
// 미는 쪽으로 재빨리 구른다. 스틱을 놓고 있으면 추격자 반대쪽으로 물러난다. 구르는 동안은 잡기, 그물, 돌진, 차를 모두 피한다
const DGT = .4, dodgeMax = () => 1.15 * .7 ** U('dodge'), dodgeCost = () => 18 - 5 * U('dodge');
const dgFree = (x, z) => !solid(x, z, P.r, P.y + 1.05, P.y + 1.8, P) && gmax(x, z, .12) > P.y - 1.15;   // 물가나 옥상 끝에서는 멈춘다
function threats() {   // 지금 막 나를 덮치려는 것들
  const o = [], to = (e, vx, vz, r, k) => { const dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz) || .01, v = hypot(vx, vz) || .01; return d < r && (dx * vx + dz * vz) / d / v > k; };
  for (const h of G.hunters) {
    if (h.net || abs(h.y - P.y) > 2.3) continue; const d = hypot(h.x - P.x, h.z - P.z);
    if (h.st == 'wind' ? d < (h.k == 'g' ? 3.2 : h.k == 'e' ? 2.7 : 2.3) && h.t > { easy: .02, normal: .07, hard: .14 }[G.diff] : h.st == 'dash' ? to(h, h.dx, h.dz, 4, .6) : h.st == 'rush' ? !h.hd && to(h, h.dx, h.dz, 4.4, .6) : h.k == 'r' && !h.foot && h.st == 'chase' && !h.sr && hypot(h.vx, h.vz) > 5.5 && to(h, h.vx, h.vz, 3.8, .8)) o.push({ h, d });
  }
  for (const s of G.shots) if (to(s, s.vx, s.vz, 4.5, .8)) o.push({ s, d: 0 }); for (const m of G.marks) if (m.k != 'none' && hypot(P.x - m.x, P.z - m.z) < m.r + .3 && m.l - m.t < .5) o.push({ d: 1 });
  for (const c of G.cars) if (!c.boat && c.cur > 5 && P.y < 1.4 && to(c, c.vx, c.vz, (c.l || 4) / 2 + 3, .85)) o.push({ d: 2 }); return o.sort((a, b_) => a.d - b_.d);
}
function perfect(T_) {   // 딱 맞춰 피했다: 가까운 두 명은 헛손질하고 넘어지고, 나머지는 비틀거린다
  const g = P.dg; g.pf = 1; P.pfCd = 2.2; P.inv = max(P.inv, .75); P.st = min(stMax(), P.st + 34); P.tired = false; P.kickCd = 0; P.dgCd = min(P.dgCd, .5); if (!NET.on) G.slo = .42; G.pfn = (G.pfn || 0) + 1; let n = 0;
  for (const { h, s } of T_) { if (s) { s.t = 9; continue; } if (!h) continue; const fx = P.x - h.x, fz = P.z - h.z; if (h.k == 'f') { h.st = 'low'; h.t = 0; h.vx *= .3; h.vz *= .3; } else if (n < 2 && h.k != 's') { if (hitH(h, fx, fz, h.k == 'r' && !h.foot ? 7 : 3.4, 3.2, 0, 'slide')) { n++; UI.pop(pickR(['헛손질!', '휘청!', '꽈당!']), h.x, h.y + 2, h.z); } } else { h.st = 'chase'; h.stun = max(h.stun, 1.3); } }
  SFX.free(); tone(1320, 1980, .16, 'triangle', .16, .04); ring(P.x, P.y + .6, P.z, 3.2, CYAN[0], .35); burst(P.x, P.y + 1, P.z, 12, CYAN, 4, .13, 2); UI.pop('완벽 회피!', P.x, P.y + 2.7, P.z); comboUp(1); buzz(25);
}
act.dodge = () => {
  if (P.pet) P.pet.t = 99; if (P.under) return outUnder(-sin(cam.yaw), -cos(cam.yaw)); if (G.grabbers) { tip('dgr', '붙잡힌 뒤에는 회피가 안 된다. 밀치기를 연타하자', 3); return SFX.no(); }
  if (P.cage > 0 || P.box || P.veh || P.climb || P.zip || P.man || P.fly > 0 || P.down > 0 || P.swim || P.snare > 0 || P.dg || P.dgCd > 0 || !P.ground && P.air > .12 || P.beam && P.ground && P.roof < 0 || P.tired || P.st < dodgeCost()) return SFX.no();
  const m = hypot(inp.x, inp.y), s = sin(cam.yaw), c = cos(cam.yaw), T_ = threats(); let a, bk = 0; if (m > .25) a = atan2(c * inp.x + s * inp.y, -s * inp.x + c * inp.y); else {
    bk = 1; let n = T_[0] && T_[0].h, bd = 9; if (!n) for (const h of foes()) { const d = hypot(h.x - P.x, h.z - P.z); if (d < bd && !/out|fly|down/.test(h.st)) { bd = d; n = h; } } if (n) P.yaw = atan2(n.x - P.x, n.z - P.z); a = P.yaw + PI;
    for (const q of [0, .7, -.7, 1.4, -1.4]) { let ok = 1; for (let r = .7; r < 3; r += .7) if (!dgFree(P.x + sin(a + q) * r, P.z + cos(a + q) * r)) { ok = 0; break; } if (ok) { a += q; break; } }
  }
  P.slide = 0; P.ride = 0; P.beam = null; P.st -= dodgeCost(); P.dgCd = dodgeMax(); P.dg = { t: 0, x: sin(a), z: cos(a), bk, pf: 0 }; if (!bk) { P.yaw = a; P.roll = DGT; } P.inv = max(P.inv, DGT + .04); P.kickT = 9; P.kicked = true;
  noise(.18, 900, 3200, .22, 1.1); burst(P.x, P.y + .15, P.z, 6, DUST, 3, .15, 1.5); G.dgn = (G.dgn || 0) + 1; if (T_.length && !(P.pfCd > 0)) perfect(T_);
};
function dodgeStep(dt) {   // true면 이번 프레임의 움직임을 다 했다
  if (P.pfCd > 0) P.pfCd -= dt; const g = P.dg; if (!g) return false; g.t += dt; const k = max(0, 1 - g.t / DGT), v = (4.5 + 11.5 * k) * (g.bk ? .85 : 1), x = g.x * v * dt, z = g.z * v * dt;
  if (!g.pf && g.t < .15 && !(P.pfCd > 0)) { const T_ = threats(); if (T_.length) perfect(T_); }   // 살짝 일찍 눌러도 인정
  if (dgFree(P.x + x + g.x * .3, P.z + z + g.z * .3) || !P.ground) moveBody(P, x, z, dt); else { moveBody(P, dgFree(P.x + g.x * .35, P.z) ? x : 0, dgFree(P.x, P.z + g.z * .35) ? z : 0, dt); }
  if (floor(G.clock * 40) % 2) burst(P.x - g.x * .4, P.y + .8, P.z - g.z * .4, 1, g.pf ? CYAN : [C(0xffffff), C(0xf5c518)], .6, .2, .4); P.sp = g.bk ? 0 : min(v, 8); if (g.t >= DGT) { P.dg = null; P.roll = 0; P.sp = g.bk ? 0 : 5.5; } return true;
}
function drawWarn() {   // 덮치기 직전인 추격자 머리 위의 빨간 느낌표: 지금 회피하라는 신호
  if (G.mode != 'play' || P.veh || P.box || P.under) return; for (const h of G.hunters) { if (!/^(wind|dwind|net)$/.test(h.st) || hypot(h.x - P.x, h.z - P.z) > 15) continue; const y = h.y + 2.25 + sin(G.clock * 30) * .04; base(h.x, y, h.z, cam.yaw); cb(0, .34, 0, .17, .4, .1, [1, .16, .12], .9); cb(0, 0, 0, .17, .16, .1, [1, .16, .12], .9); if (h.st == 'wind' && h.k != 'g') tip('dodge', '느낌표가 뜨면 회피! 딱 맞추면 추격자가 헛손질한다', 4); }
}
