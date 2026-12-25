// ───────────────────────── 기본 도구 ─────────────────────────
const TAU = Math.PI * 2, { min, max, abs, floor, ceil, sin, cos, hypot, atan2, sqrt, round, PI } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
// 1편은 원, 2편은 유로
const fmtB = n => { if (G.ep != 2) return fmtWon(n); n = round(n); const e = floor(n / 1e8), m = floor(n % 1e8 / 1e4), r = n % 1e4; return ([e && e.toLocaleString('ko-KR') + '억', m && m.toLocaleString('ko-KR') + '만', r && r.toLocaleString('ko-KR')].filter(Boolean).join(' ') || '0') + ' 유로'; };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let R = mulberry(19790);                       // 맵 생성용(항상 같은 서울)
const rr = (a, b) => a + (b - a) * R();
const pick = a => a[floor(R() * a.length)];
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + (b - a) * Math.random();
const pickR = a => a[floor(Math.random() * a.length)];
const C = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const css = h => '#' + h.toString(16).padStart(6, '0');
const fmtWon = n => {
  n = round(n / 10000); const e = floor(n / 10000), m = n % 10000;
  return (e ? e.toLocaleString('ko-KR') + '억' : '') + (e && m ? ' ' : '') + (m ? m.toLocaleString('ko-KR') + '만' : '') + '원';
};

// ───────────────────────── 픽셀 텍스처 ─────────────────────────
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function ctex(c, repeat = true) {
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function noiseTile(hex, amp = 14, n = 16, extra) {
  const [r, g, b] = [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
  return canvas(n, n, (x, w, h) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = (R() - .5) * 2 * amp; x.fillStyle = `rgb(${clamp(r + d, 0, 255) | 0},${clamp(g + d, 0, 255) | 0},${clamp(b + d, 0, 255) | 0})`; x.fillRect(i, j, 1, 1);
    }
    extra && extra(x, w, h);
  });
}
// 창문 텍스처: 8×8칸(24m)마다 반복, 밤에는 불 켜진 창만 빛남
function windowTex(o) {
  const N = 8, P = 16, S = N * P, lit = [];
  const day = canvas(S, S, x => {
    x.fillStyle = o.wall; x.fillRect(0, 0, S, S);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const X = i * P, Y = j * P, on = R() < (o.lit || .4); lit.push(on);
      const g = pick(o.glass);
      x.fillStyle = g;
      if (o.k == 'curtain') { x.fillRect(X + 1, Y + 1, P - 1, P - 1); x.fillStyle = o.frame; x.fillRect(X, Y, 1, P); x.fillRect(X, Y, P, 1); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(X + 3, Y + 3, 4, 2); x.fillRect(X + 5, Y + 5, 4, 2); }
      else if (o.k == 'band') { x.fillRect(X, Y + 4, P, 8); x.fillStyle = o.frame; x.fillRect(X, Y + 4, 1, 8); x.fillRect(X, Y + 12, P, 1); }
      else if (o.k == 'ven') { const sh = pick(['#3f7a55', '#3f7a55', '#8a5a34', '#2f6b7a']); x.fillStyle = o.frame; x.fillRect(X + 4, Y + 3, 8, 11); x.fillStyle = g; x.fillRect(X + 5, Y + 5, 6, 8); x.fillRect(X + 6, Y + 4, 4, 1); x.fillStyle = o.frame; x.fillRect(X + 8, Y + 4, 1, 9); x.fillStyle = sh; x.fillRect(X + 2, Y + 4, 2, 9); x.fillRect(X + 12, Y + 4, 2, 9); x.fillStyle = 'rgba(0,0,0,.18)'; for (let q = 0; q < 4; q++) { x.fillRect(X + 2, Y + 5 + q * 2, 2, 1); x.fillRect(X + 12, Y + 5 + q * 2, 2, 1); } if (R() < .14) { x.fillStyle = 'rgba(120,60,30,.25)'; x.fillRect(X, Y + 14, 7, 2); } }
      else if (o.k == 'arc') { x.fillStyle = g; x.fillRect(X + 3, Y + 5, 10, 11); x.fillRect(X + 4, Y + 4, 8, 1); x.fillRect(X + 5, Y + 3, 6, 1); x.fillStyle = o.frame; x.fillRect(X, Y, P, 1); x.fillRect(X + 7, Y + 1, 2, 2); }
      else if (o.k == 'apt') { x.fillRect(X + 1, Y + 3, P - 3, 9); x.fillStyle = o.frame; x.fillRect(X + 7, Y + 3, 1, 9); x.fillRect(X + 1, Y + 9, P - 3, 1); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(X, Y + 13, P, 1); }
      else { x.fillRect(X + 3, Y + 3, 10, 9); x.fillStyle = o.frame; x.fillRect(X + 2, Y + 12, 12, 1); x.fillRect(X + 7, Y + 3, 1, 9); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X + 4, Y + 4, 2, 3); }
    }
  });
  const night = canvas(S, S, x => {
    x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (lit[j * N + i]) {
      x.fillStyle = pick(['#ffd98a', '#ffe9b8', '#ffc766', '#cfe6ff', '#fff3d6']);
      const X = i * P, Y = j * P;
      if (o.k == 'curtain') x.fillRect(X + 1, Y + 1, P - 1, P - 1); else if (o.k == 'band') x.fillRect(X + 1, Y + 4, P - 1, 8);
      else if (o.k == 'ven') x.fillRect(X + 5, Y + 5, 6, 8); else if (o.k == 'arc') { x.fillRect(X + 3, Y + 5, 10, 11); x.fillRect(X + 5, Y + 3, 6, 2); } else if (o.k == 'apt') { x.fillRect(X + 1, Y + 3, 6, 6); x.fillRect(X + 8, Y + 3, 5, 6); } else { x.fillRect(X + 3, Y + 3, 4, 9); x.fillRect(X + 8, Y + 3, 5, 9); }
    }
  });
  return { map: ctex(day), em: ctex(night), rep: 24 };
}

// ───────────────────────── 간판·포스터 그림판 ─────────────────────────
const SIGNS = ['네모분식', '블록PC방', '각진치킨', '모서리커피', '큐브노래방', '벽돌찜질방', '한강라면', '종로김밥', '명동칼국수', '을지골뱅이', '남산돈까스', '홍대버스킹', '강남안경', '서울약국', '네모부동산', '24시편의점', '떡볶이', '순대국', '삼겹살', '호프', '당구장', '만화카페', '세탁소', '미용실', '튼튼치과', '한의원', '태권도', '영어학원', '수학학원', '우리문구', '네모택배', '사진관'];
const SIGN2 = ['부산어묵', '돼지국밥', '밀면', '씨앗호떡', '자갈치시장', '해운대횟집', '광안리커피', '감천문화마을', '김포공항', '항공우편', '세이프존', '잡았네모', '서면', '남포동', '부산역', '회센터'];
const SIGN3 = ['GELATO', 'PIZZA', 'CAFFE', 'TRATTORIA', 'MASCHERE', 'MURANO', 'SOUVENIR', 'PANE', 'RIALTO', '어느아파트', '101동', '102동', '103동', '관리사무소', '산타루치아역', '경비실'];
const SIGN4 = ['PIAZZALE ROMA', 'VETRO', 'HOTEL LIDO', 'ARSENALE'], VSTN = ['산타루치아', '리알토', '아카데미아', '산 마르코', '로마 광장', '무라노', '주데카', '리도', '아르세날레'];
const VSIGNS = ['노래방', '커피', '치킨', '당구장', '피씨방', '약국', '고기집', '학원', '안경', '만화방', '분식', '한의원', '호프', '미용실', '찜질방', '서점'];
const STATIONS = [
  { n: '광화문', x: -66, z: -100 }, { n: '홍대입구', x: -151, z: -72 }, { n: '서울역', x: -72, z: 17 }, { n: '명동', x: -10, z: -39 },
  { n: '동대문', x: 135, z: -61 }, { n: '여의도', x: -147, z: 110 }, { n: '강남', x: 31, z: 170 }, { n: '잠실', x: 199, z: 110 }];
const STATIONS_B = [{ n: '사상', x: -134, z: 520 }, { n: '서면', x: -24, z: 528 }, { n: '남포', x: -53, z: 583 }, { n: '해운대', x: 165, z: 583 }];
const SCOL = [['#d8232a', '#fff'], ['#1c4fa1', '#fff'], ['#f4c20d', '#1a1a1a'], ['#0f8a4b', '#fff'], ['#fafafa', '#d8232a'], ['#1a1a1a', '#ffd23f'], ['#e8590c', '#fff'], ['#fafafa', '#1c4fa1'], ['#6a2c91', '#fff'], ['#00838f', '#fff']];
let signCanvas, signTex;
function drawSigns(heroFace) {
  signCanvas = signCanvas || canvas(1024, 2048, () => { });
  const x = signCanvas.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  const F = s => `${s}px "Black Han Sans","Apple SD Gothic Neo","Malgun Gothic",sans-serif`;
  SIGNS.forEach((s, i) => {
    const X = (i % 4) * 256, Y = floor(i / 4) * 64, c = SCOL[(i * 7 + 3) % SCOL.length];
    x.fillStyle = c[0]; x.fillRect(X, Y, 256, 64); x.fillStyle = c[1]; x.fillRect(X + 4, Y + 4, 248, 3); x.fillRect(X + 4, Y + 57, 248, 3);
    x.font = F(s.length > 4 ? 42 : 46); x.fillText(s, X + 128, Y + 34, 236);
  });
  VSIGNS.forEach((s, i) => {
    const X = i * 64, Y = 512, c = SCOL[(i * 3 + 1) % SCOL.length];
    x.fillStyle = c[0]; x.fillRect(X, Y, 64, 256); x.fillStyle = c[1]; x.font = F(48);
    const st = 256 / (s.length + .3); for (let k = 0; k < s.length; k++) x.fillText(s[k], X + 32, Y + st * (k + .68), 56);
  });
  [...STATIONS, ...STATIONS_B].forEach((s, i) => {
    const u = i, X = (u % 4) * 256, Y = u < 8 ? 768 + floor(u / 4) * 64 : 1280;
    x.fillStyle = '#fff'; x.fillRect(X, Y, 256, 64); x.fillStyle = '#0052a4'; x.fillRect(X, Y, 256, 14); x.fillRect(X + 10, Y + 24, 30, 30);
    x.fillStyle = '#111'; x.font = F(34); x.fillText(s.n + '역', X + 146, Y + 41, 200);
  });
  SIGN2.forEach((s, i) => {
    const X = (i % 4) * 256, Y = 1024 + floor(i / 4) * 64, c = { 김포공항: ['#0b3d91', '#fff'], 항공우편: ['#c8161d', '#fff'], 세이프존: ['#0f8a4b', '#fff'], 잡았네모: ['#5b2bb5', '#fff'], 자갈치시장: ['#0077a8', '#fff'] }[s] || SCOL[(i * 5 + 2) % SCOL.length];
    x.fillStyle = c[0]; x.fillRect(X, Y, 256, 64); x.fillStyle = c[1]; x.fillRect(X + 4, Y + 4, 248, 3); x.fillRect(X + 4, Y + 57, 248, 3); x.font = F(s.length > 4 ? 42 : 46); x.fillText(s, X + 128, Y + 34, 236);
  });
  SIGN3.forEach((s, i) => { const X = (i % 4) * 256, Y = 1344 + floor(i / 4) * 64, c = { 어느아파트: ['#2f6b4f', '#fff'], '101동': ['#e9ebe6', '#2b3a4a'], '102동': ['#e9ebe6', '#2b3a4a'], '103동': ['#e9ebe6', '#2b3a4a'], RIALTO: ['#6b1f24', '#f2d27a'] }[s] || [['#6b1f24', '#f7ecd2'], ['#1f4a3a', '#f7ecd2'], ['#f3e6c8', '#7a2a22'], ['#1f3f6b', '#f7ecd2']][i % 4]; x.fillStyle = c[0]; x.fillRect(X, Y, 256, 64); x.fillStyle = c[1]; x.fillRect(X + 4, Y + 4, 248, 3); x.fillRect(X + 4, Y + 57, 248, 3); x.font = F(44); x.fillText(s, X + 128, Y + 34, 236); });
  SIGN4.forEach((s, i) => { const X = i * 256, Y = 1792; x.fillStyle = ['#1f3f6b', '#0f6f8c', '#f7ecd2', '#6b1f24'][i]; x.fillRect(X, Y, 256, 64); x.fillStyle = i == 2 ? '#7a2a22' : '#f7ecd2'; x.fillRect(X + 4, Y + 4, 248, 3); x.fillRect(X + 4, Y + 57, 248, 3); x.font = F(40); x.fillText(s, X + 128, Y + 34, 236); });
  VSTN.forEach((s, i) => { const X = (i % 4) * 256, Y = 1600 + floor(i / 4) * 64; x.fillStyle = '#f5c518'; x.fillRect(X, Y, 256, 64); x.fillStyle = '#16181d'; x.fillRect(X, Y + 50, 256, 6); x.font = F(38); x.fillText(s, X + 128, Y + 27, 236); });
  for (let i = 0; i < 8; i++) {   // 수배 전단
    const X = i * 128, Y = 896; x.fillStyle = '#f7f3ea'; x.fillRect(X, Y, 128, 128); x.fillStyle = '#c8161d'; x.fillRect(X, Y, 128, 26);
    x.fillStyle = '#fff'; x.font = F(22); x.fillText('공개수배', X + 64, Y + 14);
    x.imageSmoothingEnabled = false; if (heroFace) x.drawImage(heroFace, 0, 0, 16, 16, X + 34, Y + 32, 60, 60);
    x.fillStyle = '#111'; x.font = F(20); x.fillText('이안', X + 64, Y + 110);
  }
  if (signTex) signTex.needsUpdate = true;
}
const uvR = (X, Y, w, h) => [X / 1024, 1 - (Y + h) / 2048, (X + w) / 1024, 1 - Y / 2048];
const uvH = i => uvR((i % 4) * 256, floor(i / 4) * 64, 256, 64), uvT = i => uvR((i % 4) * 256, 1600 + floor(i / 4) * 64, 256, 64), uvN = s => { const i = SIGN2.indexOf(s), j = SIGN3.indexOf(s), l = SIGN4.indexOf(s); if (l >= 0) return uvR(l * 256, 1792, 256, 64); if (j >= 0) return uvR((j % 4) * 256, 1344 + floor(j / 4) * 64, 256, 64); return i < 0 ? uvH(SIGNS.indexOf(s)) : uvR((i % 4) * 256, 1024 + floor(i / 4) * 64, 256, 64); };
const uvV = i => uvR(i * 64, 512, 64, 256), uvS = i => uvR((i % 4) * 256, i < 8 ? 768 + floor(i / 4) * 64 : 1280, 256, 64), uvP = () => uvR(0, 896, 128, 128);

// 전광판: 수배 전단 → 목격 제보 → 현상금이 번갈아 나옴
let ledCanvas, ledTex, heroFaceCanvas;
function drawLed(bounty, day, o = {}) {
  ledCanvas = ledCanvas || canvas(512, 288, () => { });
  const x = ledCanvas.getContext('2d'), F = s => `${s}px "Black Han Sans","Apple SD Gothic Neo","Malgun Gothic",sans-serif`, pg = o.flash ? 9 : floor((o.pg || 0) / 4) % (o.co ? 4 : 3), bl = (o.pg || 0) % 2;
  const T_ = (s, X, Y, z, c, al = 'left', w) => { x.font = F(z); x.fillStyle = c; x.textAlign = al; x.fillText(s, X, Y, w); }, face = (X, Y, S) => { x.imageSmoothingEnabled = false; x.fillStyle = '#9fb7c4'; x.fillRect(X, Y, S, S); if (heroFaceCanvas) x.drawImage(heroFaceCanvas, 0, 0, 16, 16, X + S * .08, Y + S * .08, S * .84, S * .84); x.fillStyle = '#f5c518'; x.fillRect(X, Y + S * .92, S, S * .08); };
  x.textBaseline = 'middle';
  if (pg == 9) { x.fillStyle = bl ? '#c8161d' : '#7d0a10'; x.fillRect(0, 0, 512, 288); T_('속보  현상금 인상', 256, 62, 50, '#fff', 'center'); T_(fmtB(bounty), 256, 170, 118, '#ffd23f', 'center', 480); T_(day + '일째 추격 중', 256, 252, 36, '#fff', 'center'); }
  else if (pg == 0) { x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, 512, 288); x.fillStyle = '#c8161d'; x.fillRect(0, 0, 512, 74); T_(G.ep == 2 ? 'WANTED 현상수배' : '현상수배', 20, 42, G.ep == 2 ? 46 : 60, '#fff'); T_(day + '일째', 492, 40, 36, '#fff', 'right'); face(20, 92, 178); T_('현상금', 218, 118, 34, '#16181d'); T_(fmtB(bounty), 216, 178, 74, '#c8161d', 'left', 284); T_('이안  노란 후드티', 218, 244, 30, '#16181d', 'left', 280); }
  else if (pg == 1) { x.fillStyle = '#0b0d12'; x.fillRect(0, 0, 512, 288); x.fillStyle = bl ? '#ff3b30' : '#5a1512'; x.fillRect(22, 26, 26, 26); T_('실시간 목격 제보', 62, 41, 38, '#fff'); face(22, 80, 150); T_('방금', 196, 106, 34, '#9aa3b2'); T_(o.where || '광화문광장', 194, 166, 72, '#46e3ff', 'left', 300); T_(`추격자 ${o.n || 0}명 이동 중`, 196, 226, 30, '#fff', 'left', 300); x.fillStyle = '#c8161d'; x.fillRect(0, 250, 512, 38); T_('보는 즉시 붙잡을 것', 256, 270, 28, '#fff', 'center'); }
  else if (pg == 3) { x.fillStyle = '#5b2bb5'; x.fillRect(0, 0, 512, 288); x.fillStyle = '#fff'; x.fillRect(22, 24, 74, 74); x.fillStyle = '#5b2bb5'; x.fillRect(38, 40, 42, 42); x.fillStyle = '#fff'; x.fillRect(50, 52, 18, 18); T_('주식회사 잡았네모', 116, 62, 50, '#fff', 'left', 380); T_('추격 직원 모집', 256, 150, 72, '#ffd23f', 'center', 470); T_('잡으면 성과급 전액 지급', 256, 212, 34, '#fff', 'center'); T_(bl ? '주가 상한가 ▲ 29.9%' : '본사: 한강이 보이는 보라색 건물', 256, 258, 28, '#d9c8ff', 'center', 480); }
  else { x.fillStyle = '#c8161d'; x.fillRect(0, 0, 512, 288); face(24, 30, 120); T_('이 사람을 잡으면', 164, 62, 40, '#fff'); T_('전액 현금 지급', 164, 116, 40, '#fff'); T_(fmtB(bounty), 256, 200, 96, '#ffd23f', 'center', 470); T_(`다음 인상까지 ${o.left === undefined ? 50 : o.left}초`, 256, 262, 30, '#fff', 'center'); }
  x.fillStyle = 'rgba(0,0,0,.13)'; for (let i = 0; i < 288; i += 4) x.fillRect(0, i, 512, 1); if (ledTex) ledTex.needsUpdate = true;
}

// ───────────────────────── 정적 도형 묶음 ─────────────────────────
class Batch {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(a, b, c, d, n, u0, v0, u1, v1, col, lo = 1) {
    const k = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d);
    for (let j = 0; j < 4; j++) this.n.push(...n);
    this.u.push(u0, v0, u1, v0, u1, v1, u0, v1);
    const [r, g, bb] = col; this.c.push(r * lo, g * lo, bb * lo, r * lo, g * lo, bb * lo, r, g, bb, r, g, bb);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i); return g;
  }
}
const MATS = {}, BATCH = {};
let REGN = 'S';   // S 서울, B 부산, H 추격 회사 본사(세워진 뒤에만 보임)
const bat = m => BATCH[REGN + ':' + m] || (BATCH[REGN + ':' + m] = new Batch());
const W3 = [1, 1, 1];
