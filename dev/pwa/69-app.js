// ───────────────────────── v0.7: 앱 설치·공유·초대 링크 ─────────────────────────
function appInit() {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1, inapp = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua), home = location.href.split(/[?#]/)[0], ins = $('#pw-ins'), shr = $('#pw-shr'), msg = $('#pw-msg'); let t = 0;
  const app = () => matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, say = (s, e = msg) => { e.textContent = s; clearTimeout(t); t = setTimeout(() => { e.textContent = ''; }, 9000); };
  const share = (d, e) => { const copy = () => navigator.clipboard ? navigator.clipboard.writeText(d.text + '\n' + d.url).then(() => say('주소를 복사했다. 대화방에 붙여 넣자.', e), () => say(d.url, e)) : say(d.url, e); if (navigator.share) navigator.share(d).catch(x => { if (x && x.name != 'AbortError') copy(); }); else copy(); };
  if (app()) { ins.hidden = true; document.body.classList.add('app'); }
  ins.onclick = () => { const b = window.__bip; if (b) { window.__bip = null; b.prompt(); b.userChoice.then(r => { if (r.outcome == 'accepted') ins.hidden = true; }); } else if (inapp) say('지금 보는 앱 안에서는 설치할 수 없다. 메뉴에서 "다른 브라우저로 열기"를 고르자.'); else if (ios) say('공유 단추(네모에서 화살표가 나오는 모양)를 누르고 "홈 화면에 추가"를 고르면 설치된다.'); else say('브라우저 메뉴(⋮)에서 "앱 설치"나 "홈 화면에 추가"를 고르면 설치된다.'); };
  addEventListener('appinstalled', () => { ins.hidden = true; say('설치했다! 이제 홈 화면에서 열 수 있다.'); });
  shr.onclick = () => share({ title: '현상수배 서울', text: '현상금은 날마다 뛴다! USB를 들고 부산까지 도망치는 블록 추격 게임 「현상수배 서울」', url: home }, msg);
  $('#n-inv').onclick = () => share({ title: '현상수배 서울', text: `「현상수배 서울」 같이 하자! 방 코드 ${NET.code}`, url: home + '#j=' + NET.code }, $('#n-msg'));
  // 초대 링크(#j=코드)로 열면 코드를 채운 채 '같이 하기'를 연다
  const inv = () => { const m = /^#j=(\d{4})$/.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); if (NET.on || NET.busy || G.mode != 'title') return; UI.screen('s-net'); $('#n-cd').value = m[1]; nmsg(`${m[1]}번 방 초대장! 이름을 넣고 들어가자.`); };
  inv(); addEventListener('hashchange', inv);
  if ('serviceWorker' in navigator && (location.protocol == 'https:' || location.hostname == 'localhost' || location.hostname == '127.0.0.1')) navigator.serviceWorker.register('sw.js').catch(() => { });
}
