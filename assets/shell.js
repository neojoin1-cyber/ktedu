/* 로그인한 관리자에게는 관리자로 보여 줍니다 (이용 코드와 관리자 화면은 mypage.html 이 맡습니다) */
try{const m=JSON.parse(localStorage.getItem('ktea_member_session')||'null');if(m&&m.user&&m.user.role==='admin'&&Date.now()-m.ts<864e5&&document.getElementById('lg'))document.getElementById('lg').textContent='관리자'}catch(_){}
/* 새 소식에서 바로 글 열기: board.html?post=번호 */
{const id=new URLSearchParams(location.search).get('post');if(id&&typeof openDetail==='function')addEventListener('load',()=>openDetail(/^\d+$/.test(id)?+id:id))}
/* 큰 메뉴는 언제나 하나만 펼칩니다. 마우스는 올린 메뉴만(모양 파일의 :hover), 자판은 .on 이 붙은 메뉴만 펼치고, 작은 메뉴를 고르거나 Esc 를 누르면 접습니다 */
{const n=document.querySelector('#h nav');if(n){const D=[...n.children],on=d=>D.forEach(x=>x.classList.toggle('on',x===d)),shut=v=>n.classList.toggle('shut',v);
n.addEventListener('click',e=>{if(e.target.closest('li a')){on();shut(true)}});n.addEventListener('keydown',e=>{if(e.key==='Escape'){on();shut(true)}});
n.addEventListener('mouseleave',()=>shut(false));D.forEach(d=>d.addEventListener('mouseenter',()=>{on();shut(false)}));
n.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){shut(false);on(e.target.closest('#h nav>div'))}});n.addEventListener('focusout',e=>{if(e.relatedTarget&&!n.contains(e.relatedTarget))on()})}}
