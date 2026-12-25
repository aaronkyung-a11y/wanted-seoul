// ───────────────────────── v0.7: 웹에서 방 잇기 ─────────────────────────
// 같은 방 코드를 넣은 기기끼리 공개 중계소(MQTT)에서 서로를 찾고, 되면 기기끼리 직접(WebRTC) 잇는다.
// 직접 이어지지 않는 통신망에서는 중계소를 그대로 거친다. 따로 둔 서버는 없다.
// 65-net 이 쓰는 방의 모양: join(이름) → { presence(값), onPeers(듣기), connected(), leave() }
const MQ_URL = window.__MQURL || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://broker-cn.emqx.io:8084/mqtt'];
const RTC_ICE = window.__ICE || [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const WTE = new TextEncoder(), WTD = new TextDecoder(), WMAX = 8192;
// 가벼운 MQTT 3.1.1: 붙기·듣기·보내기(한 번)·살아 있음 알리기만
class MQ {
  constructor(url, subs, on, up) {
    this.url = url; this.ok = false; this.dead = false; this.t0 = performance.now(); let buf = new Uint8Array(0); const str = s => { const b = WTE.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    let ws; try { ws = this.ws = new WebSocket(url, 'mqtt'); } catch (e) { this.dead = true; return; } ws.binaryType = 'arraybuffer';
    ws.onopen = () => this.raw(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str('wsg' + Math.random().toString(36).slice(2, 14))]);
    ws.onmessage = e => {
      const d = new Uint8Array(e.data), n = new Uint8Array(buf.length + d.length); n.set(buf); n.set(d, buf.length); buf = n;
      for (; ;) {
        if (buf.length < 2) return; let L = 0, m = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; L += (b & 127) * m; m *= 128; } while (b & 128 && i < 5); if (L > 65536) { this.close(); return; } if (buf.length < i + L) return;
        const h = buf[0], p = buf.slice(i, i + L), k = h >> 4; buf = buf.slice(i + L);
        if (k === 2) { if (p[1]) { this.close(); return; } this.raw(0x82, [0, 1, ...subs.flatMap(s => [...str(s), 0])]); } else if (k === 9) { this.ok = true; this.pi = setInterval(() => this.raw(0xc0, []), 20000); up(this); } else if (k === 3) { const tl = p[0] << 8 | p[1]; on(p.subarray(2 + tl + (h & 6 ? 2 : 0)), this); }
      }
    };
    ws.onclose = ws.onerror = () => { this.ok = false; this.dead = true; clearInterval(this.pi); };
  }
  raw(h, b) { const L = b.length, o = [h]; let n = L; do { let q = n & 127; n >>= 7; if (n) q |= 128; o.push(q); } while (n); const u = new Uint8Array(o.length + L); u.set(o); u.set(b, o.length); try { this.ws.readyState === 1 && this.ws.send(u); } catch (e) { } }
  pub(topic, u8) { if (!this.ok) return; const t = WTE.encode(topic), b = new Uint8Array(2 + t.length + u8.length); b[0] = t.length >> 8; b[1] = t.length & 255; b.set(t, 2); b.set(u8, 2 + t.length); this.raw(0x30, b); }
  close() { this.ok = false; this.dead = true; clearInterval(this.pi); try { this.ws.close(); } catch (e) { } }
}
function webJoin(name) {
  const me = Math.random().toString(36).slice(2, 10).padEnd(8, '0'), top = 'wanted-seoul/1/' + name.replace(/\D/g, '') + '/', Q = new Map(), hs = new Set(), T = () => performance.now(), J = o => WTE.encode(JSON.stringify({ ...o, f: me }));
  let mine = null, n = 0, left = false, rT = 0, rt = 0, hT = 0, last = T(), B = [];
  const direct = q => q.dc && q.dc.readyState === 'open' && T() - q.dcAt < 2500, via = q => B.findIndex((b, i) => b.ok && T() - q.br[i] < 10000);
  const fire = () => { if (left) return; const ps = [{ peer: me, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: mine || {} }]; for (const q of Q.values()) if (q.d) ps.push({ peer: q.id, isMe: false, sameTab: false, kind: 'viewer', guest: true, presence: q.d }); for (const h of hs) h({ peers: ps }); };
  const hi = b => b.pub(top + 'a', J({ t: 'h' }));
  // 직접 이어지지 않은 친구가 있으면 중계소로 1초에 여섯 번쯤 보낸다. 다 직접 이어졌으면 중계소에는 살아 있다는 신호만 남긴다
  const relay = now => { if (left || !mine) return; const w = T() - rT; if (!now && w < 160) { rt = rt || setTimeout(() => { rt = 0; relay(1); }, 160 - w); return; } const S = new Set(); for (const q of Q.values()) if (!direct(q)) { const i = via(q); i >= 0 && S.add(i); } if (!S.size) return; rT = T(); const u = J({ t: 'p', n, d: mine }); for (const i of S) B[i].pub(top + 'a', u); };
  const send = () => { if (!mine) return; let need = 0, u = null; for (const q of Q.values()) { if (q.dc && q.dc.readyState === 'open') { try { q.dc.bufferedAmount < 40000 && q.dc.send(u = u || J({ t: 'p', n, d: mine })); } catch (e) { } } if (!direct(q)) need = 1; } if (need) relay(); };
  const ctl = (q, o) => { const i = via(q); i >= 0 && B[i].pub(top + q.id, J({ ...o, t: 's', to: q.id, g: q.g })); };
  const cut = q => { try { q.pc && q.pc.close(); } catch (e) { } q.pc = q.dc = null; };
  function rtc(q, g) {
    if (window.__NORTC || typeof RTCPeerConnection === 'undefined') return; cut(q); q.g = g; q.iq = []; q.tT = T();
    try {
      const pc = q.pc = new RTCPeerConnection({ iceServers: RTC_ICE }), use = dc => { dc.binaryType = 'arraybuffer'; dc.onopen = () => { if (q.dc === dc) { q.dcAt = T(); q.tr = 0; send(); } }; dc.onmessage = e => { if (q.dc === dc) got(new Uint8Array(e.data), null, q); }; dc.onclose = () => { if (q.dc === dc) { q.dc = null; q.tT = T() - 9000; } }; q.dc = dc; };
      pc.onicecandidate = e => e.candidate && q.pc === pc && ctl(q, { k: 'ice', d: e.candidate.toJSON() });
      if (me < q.id) { use(pc.createDataChannel('g', { ordered: false, maxRetransmits: 0 })); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => q.pc === pc && ctl(q, { k: 'sdp', d: pc.localDescription.toJSON() })).catch(() => { }); } else pc.ondatachannel = e => use(e.channel);
    } catch (e) { q.pc = null; }
  }
  async function sig(q, m) {
    if (!m.d || typeof m.d !== 'object') return; if (m.k === 'sdp' && m.d.type === 'offer' && me > q.id) rtc(q, N_(m.g, 0, 1e6)); const pc = q.pc; if (!pc || m.g !== q.g) return;
    try { if (m.k === 'sdp') { await pc.setRemoteDescription(m.d); for (const c of q.iq.splice(0)) await pc.addIceCandidate(c); if (m.d.type === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); q.pc === pc && ctl(q, { k: 'sdp', d: pc.localDescription.toJSON() }); } } else if (m.k === 'ice') pc.remoteDescription ? await pc.addIceCandidate(m.d) : q.iq.length < 40 && q.iq.push(m.d); } catch (e) { }
  }
  const drop = q => { cut(q); Q.delete(q.id); };
  function got(u8, b, from) {
    if (left || u8.length > WMAX) return; let m; try { m = JSON.parse(WTD.decode(u8)); } catch (e) { return; } if (!m || typeof m !== 'object' || typeof m.f !== 'string' || m.f === me || !/^[a-z0-9]{8}$/.test(m.f) || from && m.f !== from.id) return;
    let q = Q.get(m.f); if (m.t === 'b') { if (q) { drop(q); fire(); } return; } if (!q) { if (from || Q.size >= 12) return; q = { id: m.f, n: -1, d: null, br: MQ_URL.map(() => -1e9), pc: null, dc: null, dcAt: 0, iq: [], g: 0, tr: 0, tT: 0 }; Q.set(q.id, q); q.br[B.indexOf(b)] = T(); hi(b); relay(1); if (me < q.id) rtc(q, 1); }
    q.at = T(); if (b) q.br[B.indexOf(b)] = T(); else q.dcAt = T();
    if (m.t === 'p' && typeof m.n === 'number' && m.n > q.n && m.d && typeof m.d === 'object') { q.n = m.n; q.d = m.d; fire(); } else if (m.t === 's' && m.to === me) sig(q, m);
  }
  const mq = u => { const b = new MQ(u, [top + 'a', top + me], (p, b_) => got(p, b_, null), b_ => { if (left) { b_.close(); return; } hi(b_); }); b.w = 4000; return b; };
  function tick() {
    if (left) return; const t = T(), gap = t - last; last = t; if (gap > 3000) for (const q of Q.values()) { q.at += gap; q.dcAt += gap; q.br = q.br.map(v => v + gap); }   // 화면이 꺼져 있던 동안은 세지 않는다
    if (t - hT > 3000) { hT = t; for (const b of B) b.ok && hi(b); }
    B.forEach((b, i) => { if (b.dead && t - b.t0 > b.w) { const w = min(20000, b.w * 1.6); B[i] = mq(b.url); B[i].w = w; } else if (!b.dead && !b.ok && t - b.t0 > 12000) b.close(); else if (b.ok) b.w = 4000; });
    let ch = 0; for (const q of Q.values()) { if (t - q.at > 12000) { drop(q); ch = 1; continue; } if (me < q.id && !(q.dc && q.dc.readyState === 'open') && q.tr < 4 && t - q.tT > 10000 && via(q) >= 0) { q.tr++; rtc(q, q.g + 1); } } if (ch) fire();
  }
  const wake = () => { if (document.hidden || left) return; tick(); B.forEach((b, i) => { if (b.dead || b.ws.readyState > 1) B[i] = mq(b.url); }); hT = 0; }, bye = () => { const u = J({ t: 'b' }); for (const q of Q.values()) try { q.dc && q.dc.readyState === 'open' && q.dc.send(u); } catch (e) { } for (const b of B) b.pub(top + 'a', u); };
  B = MQ_URL.map(mq); const ti = setInterval(tick, 500); document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('pagehide', bye);
  const room = {
    presence(p) { if (left) return Promise.reject({ code: 'invalid_argument' }); mine = { ...mine }; for (const k in p) if (p[k] === null || p[k] === undefined) delete mine[k]; else mine[k] = p[k]; n++; send(); return Promise.resolve(); },
    onPeers(h) { hs.add(h); setTimeout(fire, 0); return () => hs.delete(h); }, connected: () => B.some(b => b.ok) || [...Q.values()].some(direct),
    leave() { if (left) return Promise.resolve(); bye(); left = true; clearInterval(ti); clearTimeout(rt); hs.clear(); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake); removeEventListener('pagehide', bye); setTimeout(() => { B.forEach(b => b.close()); for (const q of Q.values()) cut(q); }, 250); return Promise.resolve(); },
    way: () => [...Q.values()].map(q => direct(q) ? 'direct' : via(q) >= 0 ? 'relay' + via(q) : 'none')
  };
  // 중계소가 하나라도 붙으면 들어간다. 친구가 이미 있으면 바로, 없으면 1.2초 더 살핀다
  return new Promise((ok, no) => { const t0 = T(); let u = 0; const w = setInterval(() => { if (B.some(b => b.ok)) u = u || T(); if (u && (T() - u > 1200 || [...Q.values()].some(q => q.d))) { clearInterval(w); window.__room = room; ok(room); } else if (!u && T() - t0 > 10000) { clearInterval(w); room.leave(); no({ code: 'unavailable' }); } }, 60); });
}
const WEBROOM = { join: webJoin };
