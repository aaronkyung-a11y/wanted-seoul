#!/usr/bin/env python3
"""설치되는 앱(PWA)판을 만든다: dev/src + dev/pwa → index.html, sw.js, manifest.webmanifest, VERSION, versions/"""
import sys, os, json, hashlib, re, shutil
VER = '0.9.0'
SRC, PWA, OUT = [os.path.abspath(a) for a in sys.argv[1:4]]
URL = 'https://aaronkyung-a11y.github.io/wanted-seoul/'
NAMES = []
rd = lambda p: open(p, encoding='utf8').read()
def wr(p, s):
    os.makedirs(os.path.dirname(os.path.join(OUT, p)) or OUT, exist_ok=True); open(os.path.join(OUT, p), 'w', encoding='utf8').write(s)
def clean(s):
    for a, b in NAMES: s = s.replace(a, b)
    return s
def one(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
ORDER = '10-core 20-world 25-busan 27-venice 30-render 40-audio 50-game 55-parkour 57-journey 58-episode2 59-family 60-draw 62-hide 63-dodge 65-net @66-web 67-story @69-app 70-ui'.split()
js = {n: clean(rd(f"{PWA if n[0] == '@' else SRC}/{n.lstrip('@')}.js")) for n in ORDER}
# 방은 Claude 대신 66-web 이 잇는다
n = js['65-net']; i = n.index('let roomP = null;'); j = n.index('\n', i); n = n[:i] + 'const roomApi = () => Promise.resolve(WEBROOM);' + n[j:]
n = one(n, '연결하지 못했다. 잠시 뒤 다시 눌러 보자.', '연결하지 못했다. 인터넷을 확인하고 다시 눌러 보자.')
n = one(n, " if (!api) return stop('같이 하기에 연결할 수 없다. Claude에 로그인했는지, 보기 전용으로 공유받은 건 아닌지 확인해 보자.');", '')
js['65-net'] = n
js['70-ui'] = one(js['70-ui'], "$('#load').remove(); requestAnimationFrame(", "$('#load').remove(); appInit(); requestAnimationFrame(")
# 화면 머리
h = clean(rd(SRC + '/00-head.html'))
h = re.sub(r'<meta name="claude:search"[^>]*>\n', '', h)
DESC = '현상금은 날마다 뛰고 쫓는 사람도 늘어난다. USB를 들고 서울에서 부산까지, 그리고 베네치아까지 도망치는 블록 3D 추격 게임. 최대 5명이 같이 할 수 있다.'
h = one(h, '<title>현상수배 서울</title>\n', f'''<title>현상수배 서울</title>
<meta name="description" content="{DESC}"><meta name="theme-color" content="#1a2036">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-180.png">
<meta property="og:type" content="website"><meta property="og:title" content="현상수배 서울"><meta property="og:description" content="{DESC}"><meta property="og:image" content="{URL}icons/og.jpg"><meta property="og:url" content="{URL}"><meta name="twitter:card" content="summary_large_image">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="현상수배 서울">
<script>addEventListener('beforeinstallprompt',function(e){{e.preventDefault();window.__bip=e}})</script>
''')
h = one(h, '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '')
h = re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis[^>]*>', '<link rel="preload" as="font" type="font/woff2" href="fonts/head.woff2" crossorigin><style>' + rd(PWA + '/fonts.css').strip() + '</style>', h)
h = one(h, 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'lib/three.min.js')
h = one(h, '<p id="best"></p></div></section>', '<p id="best"></p><div class="pw"><button class="btn p" id="pw-ins">앱 설치</button><button class="btn p" id="pw-shr">친구에게 공유하기</button></div><p id="pw-msg" role="status"></p></div></section>')
h = one(h, '<span>친구에게 이 코드를 알려 주자</span></div>', '<span>친구에게 이 코드를 알려 주자</span><button class="btn" id="n-inv">초대 링크 보내기</button></div>')
h = one(h, '친구도 자기 기기에서 이 게임을 열어 둬야 한다. 다른 계정이라면 보기 전용이 아닌 권한으로 먼저 공유해 주자.', '친구도 자기 기기에서 이 게임을 열고 같은 코드를 넣으면 된다. 로그인은 필요 없다. 코드를 아는 사람은 누구나 들어올 수 있다.')
h = one(h, '<section class="scr" id="s-net" hidden>', '<style>' + rd(PWA + '/app.css').strip() + '</style>\n<section class="scr" id="s-net" hidden>')
html = h + '{\n' + '\n'.join(js[n] for n in ORDER) + '\n}\n</script></body></html>\n'
for a, _ in NAMES: assert a not in html
assert 'window.claude' not in html and 'googleapis' not in html and 'cdnjs' not in html
wr('index.html', html); wr('VERSION', VER + '\n'); wr('.nojekyll', '')
wr('manifest.webmanifest', json.dumps({'id': './', 'name': '현상수배 서울', 'short_name': '현상수배 서울', 'description': DESC, 'lang': 'ko', 'start_url': './', 'scope': './', 'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'], 'orientation': 'any', 'background_color': '#000000', 'theme_color': '#1a2036', 'categories': ['games', 'entertainment'], 'icons': [{'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, ensure_ascii=False, indent=1) + '\n')
files = ['index.html', 'manifest.webmanifest', 'lib/three.min.js'] + ['fonts/' + f for f in sorted(os.listdir(OUT + '/fonts')) if f.endswith('.woff2')] + ['icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png']
man = {f: hashlib.sha1(open(os.path.join(OUT, f), 'rb').read()).hexdigest()[:10] for f in files}
wr('sw.js', rd(PWA + '/sw.js').replace('__VER__', VER).replace('__MAN__', json.dumps(man)))
# 버전별 화면과 소스
wr(f'versions/wanted-seoul-v{VER}.html', one(html, '<html lang="ko"><head>', '<html lang="ko"><head><base href="../">'))
if os.path.abspath(OUT + '/dev/src') != SRC:
    for f in sorted(os.listdir(SRC)): wr('dev/src/' + f, clean(rd(f'{SRC}/{f}')))
    for f in ('66-web.js', '69-app.js', 'app.css', 'fonts.css', 'sw.js'): wr('dev/pwa/' + f, rd(f'{PWA}/{f}'))
    wr('dev/build_pwa.py', rd(os.path.abspath(__file__)).replace("NAMES = []", 'NAMES = []'))
print('만듦', VER, {f: os.path.getsize(os.path.join(OUT, f)) for f in files})
