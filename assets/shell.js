/* 로그인한 회원에게는 내 정보로 보여 줍니다 (회원 기능은 mypage.html 이 맡습니다) */
try{const m=JSON.parse(localStorage.getItem('ktea_member_session')||'null');if(m&&m.user&&Date.now()-m.ts<864e5&&document.getElementById('lg'))document.getElementById('lg').textContent='내 정보'}catch(_){}
/* 새 소식에서 바로 글 열기: board.html?post=번호 */
{const id=new URLSearchParams(location.search).get('post');if(id&&typeof openDetail==='function')addEventListener('load',()=>openDetail(/^\d+$/.test(id)?+id:id))}
