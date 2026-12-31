#!/usr/bin/env python3
"""모든 쪽의 머리(메뉴)와 꼬리를 한곳에서 관리합니다.
메뉴를 바꿀 때는 이 파일의 MENU만 고치고  python3 tools/shell.py  를 실행하세요."""
import re, pathlib, hashlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
MENU = [
 ('about', '연구회', '연구회', '--g', [('about','연구회 소개'),('greet','원장 인사말'),('walk','백의종군로 탐방'),('prog','프로그램'),('hist','걸어온 길'),('press','언론에 나온 연구원'),('smat','SMAT 소개')]),
 ('yi', '이순신 장군', '이순신', '--n', [('day','오늘의 난중일기'),('life','생애'),('man','인간 이순신'),('way','백의종군 120일'),('war','해전 지도'),('art','전략과 전술'),('site','유적지'),('fest','행사'),('quiz','소문과 사실'),('book','근거 자료')]),
 ('oksan', '옥산서원', '옥산서원', '--o', [('glance','한눈에 보는 옥산서원'),('study','선비문화체험'),('poeun','정몽주와 「단심가」'),('jeong','정기룡 장군'),('house','건물 둘러보기'),('deep','더 깊이 알기')]),
 ('hadong', '하동군', '하동', '--p', [('glance','한눈에 보는 하동'),('go','꼭 가 볼 곳'),('year','열두 달 축제와 제철'),('eat','꼭 먹어 볼 것')]),
 ('library', '자료실·문의', '자료·문의', '--y', [('all','자료실'),('board.html','공지와 탐방 일정'),('smat.html','SMAT 학습하기'),('ask','문의와 탐방 신청')]),
]
PAGES = {'index':'home','about':'about','yi':'yi','oksan':'oksan','hadong':'hadong','library':'library','board':'library','mypage':'my','smat':'library','404':'x'}
def head(p):
    cur = lambda k: ' aria-current="page"' if k == p else ''
    li = lambda k, h, n: f'<li><a href="{h if h.endswith(".html") else k + ".html#" + h}">{n}</a></li>'
    nav = ''.join(f'<div style="--m:var({m})"><a href="{k}.html"{cur(k)}>{n}</a><ul>' + ''.join(li(k, *x) for x in s) + '</ul></div>' for k, n, _, m, s in MENU)
    return (f'<a class="skip" href="#main">본문으로 건너뛰기</a><header id="h"><div class="w"><a class="logo" href="index.html"><img src="images/site/mark.png" alt="" width="44" height="44">한국관광교육연구원</a>'
            f'<nav aria-label="큰 메뉴">{nav}</nav><a class="lg" id="lg" href="mypage.html"{cur("my")}>로그인</a></div></header>')
def foot(p):
    cur = lambda k: ' aria-current="page"' if k == p else ''
    tb = ''.join(f'<a href="{k}.html"{cur(k)} style="--m:var({m})">{s}</a>' for k, _, s, m, _ in MENU)
    return ('<footer id="f"><div class="w"><div><b>사단법인 한국관광교육연구원</b><p>대표 팽현호 · 설립허가 제2010-1호(경상남도지사) · <span>고유번호 608-82-14416</span> · <span>법인등록번호 190121-0003174</span><br>'
            '경남 하동군 옥종면 옥종중앙길 132 (옥종관 1층) · <a href="tel:010-2786-7822">전화 문의</a> · <a href="mailto:phyunhoo@naver.com">phyunhoo@naver.com</a></p></div>'
            '<div class="fl"><a href="library.html#ask">문의하기</a><a href="mypage.html">회원 가입</a><a href="library.html#credit">그림과 사진 출처</a></div></div></footer>'
            f'<nav id="tb" aria-label="아래 메뉴"><a href="index.html"{cur("home")} style="--m:var(--ink)">처음</a>{tb}</nav><div id="t" role="status"></div>')
def stamp(root=ROOT):
    """스크립트와 모양 파일 주소에 내용으로 만든 판 번호를 붙입니다. 파일이 바뀌면 번호도 바뀌어, 전에 저장된 옛 파일이 새 화면과 섞이지 않습니다.
    assets 안의 파일을 고친 뒤에도  python3 tools/shell.py  를 실행하세요."""
    ver = lambda f: hashlib.sha256((root / 'assets' / f).read_bytes()).hexdigest()[:8]
    for q in root.glob('*.html'):
        s = q.read_text(encoding='utf-8')
        n = re.sub(r'((?:src|href)="assets/)([\w-]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={ver(m[2])}"' if m[2][:9] != 'highlight' else m[0], s)
        if n != s: q.write_text(n, encoding='utf-8')
def run(root=ROOT):
    for f, p in PAGES.items():
        q = root / f'{f}.html'
        if not q.exists(): continue
        s = q.read_text(encoding='utf-8')
        for tag, new in (('shell-head', head(p)), ('shell-foot', foot(p))):
            s, n = re.subn(rf'<!--{tag}-->.*?<!--/{tag}-->', lambda _: f'<!--{tag}-->{new}<!--/{tag}-->', s, flags=re.S)
            assert n == 1, f'{f}.html 에 {tag} 표시가 {n}개 있습니다'
        q.write_text(s, encoding='utf-8')
if __name__ == '__main__': run(); stamp(); print('머리와 꼬리를 모든 쪽에 넣었습니다.')
