// ───────────────────────── v0.2: 사다리·옥상·파쿠르·짚라인·뺏어 타기·전광판 ─────────────────────────
const aloft = e => e.y - gmax(e.x, e.z, .1) > 2.5;
function roofUnder(e) { const i = floor((e.x - X0) / HS), j = floor((e.z - Z0) / HS); if (i < 0 || j < 0 || i >= HX || j >= HZ) return -1; for (const q of hash[j * HX + i]) if (q.roof !== undefined && e.x > q.x0 - .35 && e.x < q.x1 + .35 && e.z > q.z0 - .35 && e.z < q.z1 + .35 && abs(q.y1 - e.y) < .2) return q.roof; return -1; }
// 추격자들이 모일 곳: 땅이면 주인공, 옥상이면 그 건물 사다리 밑
function chasePoint() {
  if (P.climb) return P.climb; if (P.roof < 0) return null; const r = roofs[P.roof]; if (r.lad) return r.lad; let b_ = null, bd = 45; for (const l of ladders) { const d = hypot(l.x - P.x, l.z - P.z); if (d < bd) { bd = d; b_ = l; } } return b_;
}
// ── 사다리
function nearLadder() { for (const l of ladders) if (!l.off && abs(P.x - l.x) < .95 && abs(P.z - l.z) < .95 && P.y > l.y0 - .6 && P.y < l.y1 - .5) return l; return null; }
function grabLadder(l) { P.climb = l; P.ground = false; P.vy = 0; P.ride = 0; P.wj = 0; P.kickT = 9; SFX.tug(); tip('lad', '위로 밀면 오르고, 뒤로 당기면 내려간다. 점프하면 뛰어내린다', 4); }
function climb(dt, m, dx, dz) {
  const l = P.climb, s = m ? (dx * -l.nx + dz * -l.nz > -.35 ? 1 : -1) : 0, v = (P.run && !P.tired ? 6.6 : 4.7) * (1 + .35 * U('park')); if (P.run && s && !P.tired) { P.st -= dt * 14; if (P.st <= 0) { P.st = 0; P.tired = true; P.run = false; } } else P.st = min(stMax(), P.st + dt * 10);
  P.x = lerp(P.x, l.x, .3); P.z = lerp(P.z, l.z, .3); P.yaw += angDiff(P.yaw, atan2(-l.nx, -l.nz)) * min(1, dt * 12); P.y += s * v * dt; P.vy = 0; P.sp = 0; P.phase += s * v * dt * 1.6; const q = floor(P.phase / PI); if (q != P.ls && s) { P.ls = q; tone(820, 700, .04, 'triangle', .08); }
  if (P.y >= l.y1 - .15) { P.climb = null; mantle(l.x - l.nx * 1.25, l.y1, l.z - l.nz * 1.25, .22); } else if (P.y <= l.y0) { P.y = l.y0; P.climb = null; P.ground = true; }
}
// ── 난간 잡고 올라서기 / 달리다 뛰어넘기
function mantle(x, y, z, t = .3) { P.man = { t: 0, l: t / (1 + .25 * U('park')), x0: P.x, y0: P.y, z0: P.z, x, y, z }; P.vy = 0; P.wj = 0; }
function tryMantle(ux, uz) {
  const run = P.ground && !P.swim, reach = run ? 1.9 : 2.5; if (run && P.sp < 6.2) return false; const px = P.x + ux * .85, pz = P.z + uz * .85, top = floorY(px, pz, .18, P.y + reach, P); if (top < P.y + (run ? 1.05 : .55)) return false;
  if (solid(px, pz, .2, top + .12, top + 1.6, P)) return false; if (run && floorY(P.x + ux * 2.4, P.z + uz * 2.4, .2, top + .3, P) < P.y - 1.4) return false;
  mantle(px, top, pz, run ? .24 : .32); SFX.jump(); burst(px, top, pz, 4, DUST, 2, .12, 2); if (!run) tip('man', '난간을 잡고 올라섰다. 3m 정도 높이 차이는 점프로 올라갈 수 있다', 4); return true;
}
function wallNear() { for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid(P.x + a * .45, P.z + c * .45, .3, P.y + .5, P.y + 1.5, null)) return [-a, -c]; return null; }
function wallJump() { const n = wallNear(); if (!n || P.wj >= 3 + 3 * U('park')) return false; P.wj++; P.vy = 9.6; P.lx = n[0] * 8.6; P.lz = n[1] * 8.6; P.lT = .4; P.yaw = atan2(n[0], n[1]); P.peak = max(P.peak || 0, P.y); SFX.jump(); noise(.07, 900, 400, .3); burst(P.x - n[0] * .35, P.y + .3, P.z - n[1] * .35, 7, DUST, 3, .14, 2); UI.pop('벽 차기!', P.x, P.y + 2.3, P.z); return true; }
function landed(v) {
  const h = v * v / (2 * GRAV); P.wj = 0; if (h < 3.6) return; if (h > 15 && !U('park')) { P.down = .4; P.sp = 0; G.shake = max(G.shake, .7); SFX.big(); burst(P.x, P.y, P.z, 14, DUST, 5, .2); return; }
  P.roll = .42; P.inv = max(P.inv, .42); SFX.land(); G.shake = max(G.shake, .25); burst(P.x, P.y, P.z, 8, DUST, 3.5, .15, 2); UI.pop('낙법!', P.x, P.y + 2, P.z);
}
// ── 짚라인
function nearZip() { for (const z of ZIPS) if ((z.reg || 'S') == G.reg && hypot(P.x - z.a[0], P.z - z.a[2]) < 2.4 && abs(P.y - (z.a[1] - 2.4)) < 1.6) return z; return null; }
function zipStep(dt) { const z = P.zip, L_ = hypot(z.b[0] - z.a[0], z.b[1] - z.a[1], z.b[2] - z.a[2]); z.v = min(21, z.v + dt * 16); z.t += z.v * dt / L_; P.x = lerp(z.a[0], z.b[0], z.t); P.z = lerp(z.a[2], z.b[2], z.t); P.y = lerp(z.a[1], z.b[1], z.t) - 2.15; P.yaw = atan2(z.b[0] - z.a[0], z.b[2] - z.a[2]); P.sp = 0; P.vy = 0; if (floor(z.t * L_ / 1.2) != z.n) { z.n = floor(z.t * L_ / 1.2); noise(.05, 2400, 1700, .07, 3); } if (z.t >= 1) { P.zip = null; P.ground = false; P.vy = 2; P.roll = .4; P.inv = .5; } }

// ── 뺏어 타기
const VH = { car: { n: '승용차', mx: 21, ac: 15, tn: 2.8, fu: 24 }, taxi: { n: '택시', mx: 22, ac: 16, tn: 2.9, fu: 26 }, bus: { n: '버스', mx: 16, ac: 8, tn: 1.9, fu: 30 }, truck: { n: '트럭', mx: 18, ac: 10, tn: 2.2, fu: 26 }, van: { n: '회사 승합차', mx: 22, ac: 15, tn: 2.7, fu: 28 }, moto: { n: '오토바이', mx: 23, ac: 21, tn: 3.8, fu: 20, w: .9, l: 1.9, h: 1.2 } };
function nearVehicle() {
  let r = null, bd = 2.3; for (const c of G.cars) { if (!c.c || c.air || c.cur > 6) continue; const q = c.c, d = hypot(max(q.x0 - P.x, 0, P.x - q.x1), max(q.z0 - P.z, 0, P.z - q.z1)) - (c.boat ? 4.4 : 0); if (d < bd && P.y < c.h + (c.boat ? 2.4 : .4)) { bd = d; r = { k: c.k, c }; } }
  for (const p of G.props) if (p.k == 'moto' && !p.live) { const d = hypot(p.x - P.x, p.z - P.z) - 1; if (d < bd && abs(p.y - P.y) < 1.5) { bd = d; r = { k: 'moto', p }; } }
  for (const h of G.hunters) if (h.k == 'r' && !h.foot && h.st == 'chase') { const d = hypot(h.x - P.x, h.z - P.z) - .3; if (d < bd) { bd = d; r = { k: 'moto', h }; } } return r;
}
function steal(r) {
  const t = VH[r.k], o = r.c || r.p || r.h, k = 1 + .4 * U('drive'); let yaw = P.yaw, drv = null;
  if (r.c) { yaw = o.yaw !== undefined ? o.yaw : o.v ? (o.dir > 0 ? 0 : PI) : o.dir * PI / 2; G.cars.splice(G.cars.indexOf(o), 1); if (o.boat) { if (!o.idle) { const g = mkHunter(o.k == 'gondola' ? 'g' : 'c', o.x + cos(o.yaw) * 2, o.z - sin(o.yaw) * 2); splash(g, 0); G.kos--; setTimeout(() => UI.say(g, pickR(['내 배!!', '반납은 산 마르코로!', '수영 싫어!']), 1.8), 30); } } else if (!o.free) drv = o.k == 'van' ? 'e' : 'c'; } else if (r.p) { yaw = o.ry; G.props.splice(G.props.indexOf(o), 1); } else { yaw = o.yaw; o.foot = true; o.sp = 5.8 * DIFF[G.diff].sp; o.st = 'fly'; o.t = 0; o.ground = false; o.vy = 5; o.vx = cos(yaw) * 5; o.vz = -sin(yaw) * 5; o.spin = 8; UI.say(o, '내 오토바이!', 1.4); }
  P.veh = { k: r.k, w: o.w || t.w, l: o.l || t.l, h: o.h || t.h, col: o.col || C(0x19a7a0), x: o.x, y: gmax(o.x, o.z, .3), z: o.z, yaw, v: r.c ? o.cur || 0 : 0, vx: 0, vz: 0, hp: 100 * k, mhp: 100 * k, fuel: t.fu * k, mfu: t.fu * k, s: 0, vy: 0, lean: 0, boat: !!(o.boat), mine: 1 }; if (P.veh.boat) { P.veh.y = -1.2; P.x = o.x; P.z = o.z; }
  if (drv) { const h = mkHunter(drv, o.x + cos(yaw) * 2.4, o.z - sin(yaw) * 2.4); h.st = 'spot'; h.t = 0; setTimeout(() => UI.say(h, pickR(['내 차!!', '할부 안 끝났다고!', '내려! 내려!']), 1.6), 30); }
  P.run = false; P.ride = 0; P.pull = 0; P.fly = 0; P.lT = 0; P.inv = .5; for (const h of G.hunters) if (h.st == 'grab') { h.st = 'chase'; h.stun = .8; } G.grabbers = 0; SFX.item(); tone(70, 130, .5, 'sawtooth', .25); buzz(30); UI.pop(t.n + ' 탈취!', P.x, P.y + 3, P.z); tip('veh', '가고 싶은 쪽으로 밀면 달린다. 느려지면 끌려 나가니 멈추지 말 것', 5);
}
function leave(why) {
  const v = P.veh; if (!v) return; if (v.boat) return leaveBoat(why); P.veh = null; const sx = cos(v.yaw), sz = -sin(v.yaw), o = v.w / 2 + .6; let ok = false; const ca = abs(cos(v.yaw)), sa = abs(sin(v.yaw)), bw = (v.w * ca + v.l * sa) / 2 + .42, bl = (v.w * sa + v.l * ca) / 2 + .42, free = (x, z) => !solid(x, z, P.r, v.y + 1.05, v.y + 1.8, null) && gmax(x, z, P.r) > v.y - 1.1 && !G.cars.some(q => q.c && x > q.c.x0 - .35 && x < q.c.x1 + .35 && z > q.c.z0 - .35 && z < q.c.z1 + .35);
  for (let r = 0; r < 3 && !ok; r++) for (const q of [0, PI, .6, -.6, PI - .6, PI + .6, PI / 2, -PI / 2]) { const ux = sx * cos(q) + sin(v.yaw) * sin(q), uz = sz * cos(q) + cos(v.yaw) * sin(q), k = min(bw / max(abs(ux), .001), bl / max(abs(uz), .001)) + r * .8, x = v.x + ux * k, z = v.z + uz * k; if (free(x, z)) { P.x = x; P.z = z; ok = true; break; } } if (!ok) { P.x = v.x; P.z = v.z; }   // 차가 비스듬히 서도 차 밖에 내린다
  P.y = max(v.y, gmax(P.x, P.z, .3)); P.ground = true; P.sp = 0; P.run = false; P.inv = max(P.inv, .7); if (abs(v.v) > 9) { P.roll = .45; P.lx = v.vx * .5; P.lz = v.vz * .5; P.lT = .3; }
  if (why == 'boom') { for (let i = 0; i < 4; i++) burst(v.x + rnd(-1, 1), v.y + rnd(.4, 1.6), v.z + rnd(-1, 1), 12, [v.col, K.bk, K.or, K.ye], 8, .4, 9); SFX.big(); G.shake = .8; UI.pop('망가졌다!', v.x, v.y + 3, v.z); for (const h of G.hunters) if (hypot(h.x - v.x, h.z - v.z) < 4.5) hitH(h, h.x - v.x, h.z - v.z, 9, 6, 1, 'car'); return; }
  if (v.k == 'moto') G.props.push({ k: 'moto', x: v.x, y: v.y, z: v.z, ry: v.yaw, rx: 0, live: 0, life: why ? 1.5 : 16 }); else G.cars.push(freeCar({ k: v.k, w: v.w, l: v.l, h: v.h, col: v.col, x: v.x, z: v.z, y: v.y, yaw: v.yaw, dead: !!why }, v.vx * .4, v.vz * .4));
  if (why == 'fuel') UI.pop('기름이 떨어졌다', P.x, P.y + 2.6, P.z);
}
function freeCar(c, vx, vz, up = 0, sp = 0) { return Object.assign(c, { free: true, vx, vz, vy: up, rx: c.rx || 0, sr: sp, sy: sp * .4, air: up > 0, cur: 0, life: 22, dir: 1, v: false, s: 0, y: c.y || 0, c: null }); }
function updFree(c, dt) {
  c.life -= dt; if (c.air) { c.vy -= GRAV * dt; c.y += c.vy * dt; c.rx += c.sr * dt; c.yaw += c.sy * dt; } else { c.vx *= 1 - min(1, dt * 3); c.vz *= 1 - min(1, dt * 3); }
  const nx = c.x + c.vx * dt, nz = c.z + c.vz * dt, r = .9; if (solid(nx, c.z, r, c.y + 1.05, c.y + 1.4, null)) c.vx *= -.3; else c.x = nx; if (solid(c.x, nz, r, c.y + 1.05, c.y + 1.4, null)) c.vz *= -.3; else c.z = nz;
  const f = gmax(c.x, c.z, .5); if (c.y <= f || !c.air) { if (c.air) { c.vy *= -.3; c.vx *= .6; c.vz *= .6; c.sr *= .5; G.shake = max(G.shake, .15); burst(c.x, f + .2, c.z, 6, DUST, 4); if (abs(c.vy) < 2) { c.air = false; c.rx = round(c.rx / PI) * PI; c.sr = 0; } } c.y = f; }
  if (hypot(c.vx, c.vz) > 6) for (const h of G.hunters) if (hypot(h.x - c.x, h.z - c.z) < 2.2 && abs(h.y - c.y) < 2 && h.st != 'fly' && h.st != 'out') { hitH(h, c.vx, c.vz, 9, 6, 1, 'car'); SFX.hit(); }
  const ca = abs(cos(c.yaw)), sa = abs(sin(c.yaw)), w = c.w * ca + c.l * sa, l = c.w * sa + c.l * ca; c.c = { x0: c.x - w / 2, x1: c.x + w / 2, z0: c.z - l / 2, z1: c.z + l / 2, y0: c.y, y1: c.y + c.h }; return c.life > 0 || hypot(c.x - P.x, c.z - P.z) < 30 && c.life > -40;
}
function smash(o, v) {   // 가로수·가로등 부수기
  if (o.off) return; o.off = true; o.keep = []; for (const [k, a, e] of o.rg) { const at = MESH[k].geometry.attributes.position; o.keep.push(at.array.slice(a, e)); at.array.fill(0, a, e); const u = at.updateRange; if (u.count < 0) { u.offset = a; u.count = e - a; } else { const t = max(u.offset + u.count, e); u.offset = min(u.offset, a); u.count = t - u.offset; } at.needsUpdate = true; } for (const c of o.cs) delCol(c); for (const l of o.ls) l.off = true;
  const tr = o.rg.some(r => r[0] == 'bark'), y = v.y; burst(o.x, y + 1.6, o.z, 16, tr ? [C(0x5a9a44), C(0xe8b52c), C(0x6b4a2f)] : [C(0x3c434d), C(0xffdf9a), C(0x59626c)], 7, .42, 8); SFX.hit(); noise(.2, 700, 200, .4, .7); G.shake = max(G.shake, .3); v.v *= .9; v.hp -= 2; UI.pop(pickR(['우지끈!', '와장창!']), o.x, y + 3, o.z);
}
function unsmash() { for (const o of softs) if (o.off) { o.off = false; o.rg.forEach(([k, a], i) => { const at = MESH[k].geometry.attributes.position; at.array.set(o.keep[i], a); at.updateRange.count = -1; at.needsUpdate = true; }); for (const c of o.cs) reCol(c); for (const l of o.ls) l.off = false; } }
function vSolid(v, x, z, r) {
  const lo = v.y + 1.05, hi = v.y + 1.5; if (gmax(x, z, r) > lo) return true; const a = floor((x - r - X0) / HS), c = floor((x + r - X0) / HS), d = floor((z - r - Z0) / HS), e = floor((z + r - Z0) / HS);
  for (let j = max(0, d); j <= min(HZ - 1, e); j++) for (let i = max(0, a); i <= min(HX - 1, c); i++) for (const q of hash[j * HX + i].slice()) if (q.x0 < x + r && q.x1 > x - r && q.z0 < z + r && q.z1 > z - r && q.y1 > lo && q.y0 < hi) { if (q.soft) { smash(q.soft, v); continue; } return true; } return false;
}
const vHit = (v, x, z, yaw) => { const o = max(0, v.l / 2 - v.w / 2), r = v.w / 2 - .08; for (const k of o > .3 ? [-o, 0, o] : [0]) if (vSolid(v, x + sin(yaw) * k, z + cos(yaw) * k, r)) return true; return false; };
function drive(dt, m, dx, dz) {
  if (P.veh.boat) return driveBoat(dt, m, dx, dz);
  const v = P.veh, t = VH[v.k], bo = P.run && !P.tired && m; if (bo) { P.st -= dt * 24; if (P.st <= 0) { P.st = 0; P.tired = true; P.run = false; } } else { P.st = min(stMax(), P.st + dt * 14); if (P.tired && P.st > 28) P.tired = false; }
  const d = m ? angDiff(v.yaw, atan2(dx, dz)) : 0, top = t.mx * (bo ? 1.3 : 1) * (v.fuel < 0 ? 0 : 1), want = m ? top * m * (abs(d) > 2 ? .18 : abs(d) > 1 ? .55 : 1) : 0; v.v += clamp(want - v.v, -dt * (m ? 26 : 13), dt * t.ac * (bo ? 1.5 : 1));
  const tr = t.tn * (v.v < 2.5 ? .9 : 1) * dt, ny = v.yaw + clamp(d, -tr, tr); if (m) { if (!vHit(v, v.x, v.z, ny)) v.yaw = ny; else if (abs(d) > .25 && v.v > -2) v.v = -3.5; } v.lean = lerp(v.lean, clamp(d, -1, 1) * min(1, v.v / 12), .12); if (abs(d) > .9 && v.v > 11 && G.clock - (v.sk || 0) > .16) { v.sk = G.clock; noise(.16, 1500, 1100, .1, 5); burst(v.x - sin(v.yaw) * v.l * .4, v.y + .1, v.z - cos(v.yaw) * v.l * .4, 2, DUST, 1.5, .25, 1.5); }
  const g = 1 - Math.exp(-dt * 7); v.vx = lerp(v.vx, sin(v.yaw) * v.v, g); v.vz = lerp(v.vz, cos(v.yaw) * v.v, g); const n = max(1, ceil(hypot(v.vx, v.vz) * dt / .3)); let bx = 0, bz = 0; for (let i = 0; i < n; i++) { const X = v.vx * dt / n, Z = v.vz * dt / n; if (!vHit(v, v.x + X, v.z, v.yaw)) v.x += X; else bx = 1; if (!vHit(v, v.x, v.z + Z, v.yaw)) v.z += Z; else bz = 1; }
  if (bx || bz) {
    const im = (bx ? abs(v.vx) : 0) + (bz ? abs(v.vz) : 0), sp = hypot(v.vx, v.vz) || 1, fresh = G.clock - (v.cr || 0) > .35, X = v.x + sin(v.yaw) * v.l / 2, Z = v.z + cos(v.yaw) * v.l / 2;
    if (im > 7 && im > sp * .62) { if (fresh) { v.cr = G.clock; v.hp -= im * .95; SFX.big(); G.shake = max(G.shake, min(.8, im * .035)); burst(X, v.y + .7, Z, 10, [v.col, K.gl, K.or], 6, .22); } v.v = -min(6, 2 + im * .22); }
    else if (im < sp * .62 && v.v > 3) { if (im > 5 && fresh) { v.cr = G.clock; v.hp -= im * .3; SFX.clang(); burst(X, v.y + .8, Z, 5, SPARK, 5, .14); v.v *= .85; } const ty = atan2(bx ? 0 : v.vx, bz ? 0 : v.vz), q = angDiff(v.yaw, ty), ny2 = v.yaw + clamp(q, -dt * 3, dt * 3); if (!vHit(v, v.x, v.z, ny2)) v.yaw = ny2; v.v *= 1 - dt * 1.2; }   // 비스듬히 스치면 벽을 따라 미끄러짐
    else if (v.v > 0) v.v = min(v.v, -2.5);
    if (bx) v.vx = 0; if (bz) v.vz = 0;
  }
  const f = floorY(v.x, v.z, .5, v.y + 1.06, null); if (v.y > f + .05) { v.vy -= GRAV * dt; v.y = max(f, v.y + v.vy * dt); if (v.y == f) { if (v.vy < -8) { G.shake = max(G.shake, .4); SFX.land(); } v.vy = 0; } } else { v.y = lerp(v.y, f, min(1, dt * 14)); v.vy = 0; } v.s += v.v * dt; v.fuel -= dt;
  P.x = v.x; P.z = v.z; P.y = v.y; P.yaw = v.yaw; P.sp = v.v; P.ground = true; P.floor = f; P.vy = 0; const R1 = v.l / 2 + .4;
  for (const h of foes()) { if (h.st == 'fly' || h.st == 'out' || h.st == 'down') continue; const ax = h.x - v.x, az = h.z - v.z, al = ax * sin(v.yaw) + az * cos(v.yaw), si = abs(ax * cos(v.yaw) - az * sin(v.yaw)); if (abs(al) < R1 && si < v.w / 2 + .45 && abs(h.y - v.y) < 2 && v.v > 5) { if (hitH(h, v.vx + ax * 2, v.vz + az * 2, 6 + v.v * .45, 6.5, 1, 'car')) { SFX.hit(); UI.pop(pickR(['쿵!', '슝!', '비켜요!']), h.x, h.y + 2, h.z); comboUp(1); v.v *= .93; v.hp -= 1.5; buzz(15); } } }
  for (const p of G.peds) { const ax = p.x - v.x, az = p.z - v.z; if (hypot(ax, az) < 5 && v.v > 4) { p.fear = 1.4; const s = ax * cos(v.yaw) - az * sin(v.yaw) > 0 ? 1 : -1; moveBody(p, cos(v.yaw) * s * dt * 9, -sin(v.yaw) * s * dt * 9, dt); } }
  for (const p of G.props) if (!p.live && p.k != 'moto' && hypot(p.x - v.x, p.z - v.z) < R1 && v.v > 4) kickProp(p, sin(v.yaw), cos(v.yaw), v.v * .8);
  for (const c of G.cars) { if (!c.c || c.air) continue; const q = c.c, X = v.x + sin(v.yaw) * v.l * .35, Z = v.z + cos(v.yaw) * v.l * .35; if (hypot(max(q.x0 - X, 0, X - q.x1), max(q.z0 - Z, 0, Z - q.z1)) < v.w / 2 + .2) { const big = c.k == 'bus' ? .5 : 1; if (v.v > 6) { if (!c.free && c.yaw === undefined) c.yaw = c.v ? (c.dir > 0 ? 0 : PI) : c.dir * PI / 2; const e = v.v; freeCar(c, v.vx * .9 * big, v.vz * .9 * big, (3 + e * .28) * big, rnd(-5, 5) * big); v.hp -= (bo ? .35 : .8) * e * .7; v.v *= bo ? .85 : .6; SFX.big(); G.shake = max(G.shake, .5); UI.pop('콰광!', c.x, c.y + 3, c.z); burst(X, v.y + 1, Z, 14, SPARK, 7, .2); comboUp(1); } else { const a = X - (q.x0 + q.x1) / 2, e = Z - (q.z0 + q.z1) / 2, l_ = hypot(a, e) || 1; if (!vHit(v, v.x + a / l_ * dt * 5, v.z + e / l_ * dt * 5, v.yaw)) { v.x += a / l_ * dt * 5; v.z += e / l_ * dt * 5; } } } }
  if (v.y < -1.2) { UI.pop('풍덩!', v.x, 1, v.z); burst(v.x, -1, v.z, 26, [C(0x9fd6ee), K.wh], 7, .25, 8); SFX.big(); P.veh = null; P.ground = true; P.y = -1.5; return; }
  let near = 0; if (v.v < 4.5) for (const h of G.hunters) if (h.st == 'chase' && h.stun <= 0 && hypot(h.x - v.x, h.z - v.z) < v.l / 2 + 1.1 && abs(h.y - v.y) < 2) near++; P.pull = near && P.inv <= 0 ? P.pull + dt * (.35 + near * .3) : max(0, P.pull - dt); if (P.pull >= 1) { P.pull = 0; leave(); P.inv = 0; P.snare = .8; SFX.grab(); UI.pop('끌려 나왔다!', P.x, P.y + 2.4, P.z); return; }
  if (v.hp <= 0) leave('boom'); else if (v.fuel <= 0 && v.v < 3) leave('fuel');
}
// ── 옥상 추격
function roofMove(h, dt, dx, dz, d, sp) {
  if (!h.ground) { h.landV = 0; moveBody(h, h.vx * dt, h.vz * dt, dt); if (h.ground && h.landV < -14) { h.st = 'down'; h.t = 0; if (!h.drop) { h.hp -= 1; koCheck(h); } h.drop = false; SFX.land(); burst(h.x, h.y, h.z, 8, DUST, 3.5); } return; }
  const ux = dx / d, uz = dz / d; if (sp <= 0 || d < .5) { moveBody(h, 0, 0, dt); return; } const ay = floorY(h.x + ux * .8, h.z + uz * .8, .15, h.y + 1.05);
  if (ay < h.y - 1.5) { let q = 0; if (P.y > h.y - 5.5) for (const k of [2.6, 3.4, 4.2, 5, 5.8, 6.6]) { const fy = floorY(h.x + ux * k, h.z + uz * k, .25, h.y + 1.2); if (fy > h.y - 5 && fy > 2.5) { q = k; break; } }
    if (q) { h.vy = 8.7; h.ground = false; h.vx = ux * (q + .8) / .74; h.vz = uz * (q + .8) / .74; h.y += .05; SFX.jump(); } else if (P.y < h.y - 3) { h.vx = ux * 4; h.vz = uz * 4; h.ground = false; h.vy = 3; h.y += .05; h.drop = true; } else { h.vx = h.vz = 0; if (Math.random() < dt * .4) UI.say(h, pickR(['저길 어떻게 넘어!', '으… 높다', '내려와!']), 1.2); } return; }
  const k = 1 - Math.exp(-dt * 8); h.vx = lerp(h.vx, ux * sp, k); h.vz = lerp(h.vz, uz * sp, k); if (moveBody(h, h.vx * dt, h.vz * dt, dt) && Math.random() < dt * 3 && h.ground) { h.vy = 8; h.ground = false; h.y += .03; } h.yaw += angDiff(h.yaw, atan2(ux, uz)) * min(1, dt * 10); h.phase += hypot(h.vx, h.vz) * dt * 1.6;
}
function ladderHunters(h, dt) {   // 사다리로 따라 올라옴
  const l = h.lad; h.t += 0; h.x = l.x; h.z = l.z; h.yaw = atan2(-l.nx, -l.nz); h.phase += dt * 6; h.vx = h.vz = 0; for (const o of G.hunters) if (o !== h && o.st == 'lad' && o.lad === l && o.y > h.y && o.y - h.y < 1.9) return; h.y += dt * (h.k == 'a' ? 4.4 : 3.1); if (h.y >= l.y1) { h.y = l.y1; h.x = l.x - l.nx * 1.3; h.z = l.z - l.nz * 1.3; h.st = 'chase'; h.t = 0; h.ground = true; h.stun = .35; h.lad = null; } else if (P.roof < 0 && !P.climb && P.ground) { h.st = 'chase'; h.lad = null; h.ground = false; h.drop = true; }
}
let roofT = 3;
function roofSpawner(dt) {   // 옥상에 오래 있으면 계단실 문이 열린다
  if (P.roof < 0 || G.calm > 0 || G.lost || G.mode != 'play') { roofT = max(roofT, 4.5); return; } const r = roofs[P.roof]; if (!r.hut) return; roofT -= dt; if (roofT > 0) return; let up = 0; for (const h of G.hunters) if (h.st != 'out' && h.y > 5) up++; if (up >= min(7, 1 + G.day * .6)) { roofT = 1.5; return; }
  const m = mixOf(G.day), ks = Object.keys(m).filter(k => k != 'r' && k != 's' && m[k] > 0); const h = mkHunter(pickR(ks), r.hut[0], r.hut[1]); h.y = r.y; h.st = 'spot'; h.t = 0; roofT = max(2.2, 6.4 - G.day * .4) / DIFF[G.diff].cap; SFX.clang(); UI.say(h, pickR(['옥상이다!', '여기 있었네!', '문 열렸다!']), 1.4); burst(h.x, h.y + 1, h.z, 6, DUST, 3); tip('roof', '옥상에 오래 있으면 계단실 문으로 쫓아온다. 옆 건물로 뛰자', 5);
}

// ── 전광판: 부수면 잠시 조용해짐
function boardHit(fx, fz) { for (const q of boards) { if (q.hi || q.off > 0) continue; const dx = P.x - q.x, dz = P.z - q.z, along = q.f < 2 ? dx : dz, out = q.f < 2 ? dz : dx; if (abs(along) < q.w / 2 + .6 && abs(out) < 2.3 && abs(P.y - q.ry) < 3) { q.off = 90; G.dark = 25; SFX.zap(); SFX.big(); G.shake = max(G.shake, .7); for (let i = 0; i < 5; i++) burst(q.x + (q.f < 2 ? rnd(-q.w / 2, q.w / 2) : 0), q.y + rnd(1, q.h), q.z + (q.f < 2 ? 0 : rnd(-q.w / 2, q.w / 2)), 9, [...SPARK, ...CYAN], 8, .24, 6); UI.banner('전광판 파괴!', '25초 동안 시민들이 못 알아보고 추격도 뜸해진다'); G.kos += 0; return true; } } return false; }
let ledT = 0, ledPg = 0, ledFlash = 0;
function ledTick(dt) { ledT -= dt; ledFlash = max(0, ledFlash - dt); for (const q of boards) if (q.off > 0) q.off -= dt; if (ledT > 0) return; ledT = ledFlash > 0 ? .3 : .85; ledPg++; const m = G.mode == 'title' || G.mode == 'intro'; drawLed(m ? bountyOf(1) : G.bounty, m ? 1 : G.day, { flash: ledFlash > 0, pg: ledPg, where: G.mode == 'home' ? '행방 묘연' : P.hide > 0 ? '행방 묘연' : m ? (G.ep == 2 ? '산 마르코 광장' : '광화문광장') : placeName(P.x, P.z), left: m ? dayLen() : ceil(dayLen() - G.t), n: G.hunters.length, co: !m && G.co }); }

// ── 상황 버튼: 지하철·짚라인·탈것
function ctxFind() {
  if (P.box) return P.box.m == 'sneak' ? { t: '상자 벗기', c: 'y', f: () => unbox() } : P.box.m == 'ride' ? { t: '중간에 뛰어내리기', c: 'y', f: () => boxAct('jump') } : null;
  if (P.under || P.pet) return null; if (G.mode == 'home') { if (NET.on) { const d = dogNear(); if (d && d.k !== 'n') return { t: '행복이 쓰다듬기', c: 'y', f: () => petDog(d) }; } const n = nearNpc(); if (n) return { t: n.dog ? '행복이 쓰다듬기' : n.n + '에게 말 걸기', c: 'y', f: () => { talk(n); if (n.dog) petDog({ o: n, k: 'n' }); } }; return hypot(P.x - HOME.x + 1, P.z - HOME.z + 1) < 3 ? { t: 'USB 열어 보기', c: 'b', f: () => UI.ending() } : null; }
  if (G.mode != 'play' || P.cage > 0 || P.fly > 0 || P.down > 0 || P.veh || P.climb || P.man || P.zip || G.grabbers) return null; const s = nearStation(); if (s >= 0) return { t: G.reg == 'V' ? '수상버스 타기' : '지하철 타기', f: () => UI.subway(), c: 'b' }; const z = nearZip(); if (z) return { t: '짚라인 타기', c: 'y', f: () => { P.zip = z; z.t = 0; z.v = 7; z.n = 0; P.ride = 0; SFX.swing(); UI.pop('간다아아!', P.x, P.y + 2.4, P.z); } }; if (G.reg == 'S' && hypot(P.x - AIRBOX.x, P.z - AIRBOX.z) < 4.2) return G.pieces < LM.length && !G.endless ? { t: `송장 ${LM.length - G.pieces}장 더 필요`, c: 'r', f: () => SFX.no() } : { t: '항공우편 상자에 숨기', c: 'r', f: () => board_() };
  const pb = nearParcel(); if (pb) return G.boxT > 0 ? { t: `다음 택배 ${ceil(G.boxT)}초`, c: 'k', f: () => SFX.no() } : { t: '택배 상자에 숨기', c: 'k', f: () => UI.parcel(pb) }; const v = nearVehicle(); if (v) return { t: VH[v.k].n + ' 뺏어 타기', f: () => v.c && v.c.boat ? leapBoat(v) : steal(v), c: 'r' }; if (!G.near && !G.boss) { const d = dogNear(); if (d) return { t: '행복이 쓰다듬기', c: 'y', f: () => petDog(d) }; } return null;
}
