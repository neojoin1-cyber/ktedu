/* 학습장과 연구회 홈페이지를 잇는 짧은 길입니다. 교재 화면(app.js)은 고치지 않고, 그려진 화면 두 곳에 한 줄씩만 더합니다.
   1) 첫 화면 맨 위: 연구회 홈페이지와 오늘의 난중일기로 가는 길  2) 한 과를 마친 화면: 쉬어 가기 한 줄
   OPEN이 있으면(코드 없이 여는 1단원) 나머지 단원은 제목만 보이고, 누르면 무료 코드를 안내합니다. */
(()=>{
const app=document.getElementById('app'),$=(s,r=app)=>r.querySelector(s),O=window.OPEN,R='../';let A=null,busy=0,again=0;
const E=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
/* SMAT 원서 접수: 한국생산성본부가 알린 2027년 날짜 */
const EXAM=[['2027-01-07','2027-01-13','2월 13일'],['2027-03-04','2027-03-10','4월 10일'],['2027-04-22','2027-04-28','5월 30일'],['2027-05-06','2027-05-12','6월 12일'],['2027-07-01','2027-07-07','8월 7일'],['2027-09-09','2027-09-17','10월 16일'],['2027-10-21','2027-10-27','11월 28일'],['2027-11-04','2027-11-10','12월 11일']];
const now=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10),md=d=>`${+d.slice(5,7)}월 ${+d.slice(8)}일`;
const exam=()=>{const t=now(),e=EXAM.find(x=>x[1]>=t);return e&&(Date.parse(e[0])-Date.parse(t))/864e5<=14?e:null};
let dp;const diary=()=>dp??=new Promise(r=>{const s=document.createElement('script');s.src=R+'assets/diary.js';s.onload=()=>{try{r(DIARY[dayIdx(lunar())])}catch{r(null)}};s.onerror=()=>r(null);document.head.append(s)});
const site=(h,t)=>`<a href="${R+h}">${t}</a>`;
function lock(what){document.body.dataset.c='sky';const L=O.locked;
 app.innerHTML=`<div class="top"><button class="ib" data-lk="home" aria-label="처음 화면으로"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${E(what)}</h2></div><div class="scene nostage"><div class="talk"><div class="row pop"><span class="face bird"><img src="a/m_point.webp" alt=""></span><div class="bub good"><span class="nm">까치</span><p>2단원부터 17단원, 모의고사까지는 <b>무료 이용 코드</b>로 열려요. 1단원에서 배운 진도는 이 기기에서 그대로 이어져요.</p></div></div><div class="gbox"><b class="gt">코드 받는 법</b><ol class="pk"><li><b>신청</b><span>신청 번호를 받아 문자로 보내요</span></li><li><b>받기</b><span>연구원이 승인하면 코드가 나와요</span></li><li><b>시작</b><span>코드 하나로 17단원이 열려요</span></li></ol></div></div></div><div class="foot"><button class="btn" data-lk="home">1단원 계속하기</button><button class="btn go" data-lk="ask">무료 코드 신청</button></div>`;A?.fit()}
/* 화면이 새로 그려질 때마다 */
async function dress(){if(busy){again=1;return}busy=1;try{
 const home=$('.home.bk');
 if(home&&!home.dataset.v){home.dataset.v=1;const c=$('.crumb.site');if(c){const w=document.createElement('nav');w.className='vs';w.setAttribute('aria-label','연구회 홈페이지');c.replaceWith(w);c.lastChild.textContent='SMAT 메뉴';c.href=R+'smat.html';w.append(c);const e=exam();w.insertAdjacentHTML('beforeend',e?site('library.html#smat',e[0]<=now()?`SMAT 접수 중, ${md(e[1])}까지`:`SMAT 접수 ${md(e[0])}부터`):site('yi.html#day','오늘의 난중일기'))}
  if(O){const k=+($('.subj [aria-selected=true]')?.dataset.s||0),u=$('.units'),L=O.locked.filter(x=>x.s===k),own=u.querySelectorAll('.unit').length;u.className='units n'+(own+L.length);u.insertAdjacentHTML('beforeend',L.map(x=>`<button class="day unit lk" data-lk="${x.n}단원 ${E(x.title)}"><img src="a/t_${x.thumb}.webp" alt=""><div><time>${x.n}단원</time><strong>${E(x.title)}</strong><em>무료 코드</em></div></button>`).join(''));
   const g=A?.G()||{},go=$('#go');if(go){const l=g.u?.u01?.les||{},all=O['u01/index'].lessons.every(i=>i.x||l[i.id]?.done);go.textContent=all?'2단원은 무료 코드로':Object.keys(l).length?'1단원 이어서':'1단원 시작하기';go.onclick=()=>all?lock('2단원부터 이어 가기'):A.enter('u01')}const sm=$('.hero small');if(sm)sm.textContent='1단원은 코드 없이 바로 배워요'}}
 const box=[...app.querySelectorAll('.gbox>.gt')].find(x=>x.textContent==='이 과의 개념')?.parentElement;
 if(box&&!box.dataset.v){box.dataset.v=1;const d=await diary();if(d&&box.isConnected){box.insertAdjacentHTML('afterend',`<a class="rs" href="${R}yi.html#day"><b>쉬어 가기, 오늘의 난중일기</b><span>${E(d[3])}</span></a>`);A?.fit()}}
 const st=$('.stpbox');if(st&&O&&!st.dataset.v){st.dataset.v=1;const p=$('.talk .bub p');if(p)p.innerHTML='1단원의 핵심 여덟 과를 모두 마쳤어요! 첫 도장이에요. 2단원부터는 <b>무료 이용 코드</b>로 이어서 배워요. 지금까지의 진도도 그대로 남아요.';const b=$('.foot .go');if(b){b.textContent='무료 코드로 이어 가기';b.onclick=()=>lock('2단원부터 이어 가기')}A?.fit()}
 }finally{busy=0;if(again){again=0;dress()}}}
app.addEventListener('click',e=>{const b=e.target.closest('[data-lk]');if(b){e.stopPropagation();const v=b.dataset.lk;if(v==='home')A.book();else if(v==='ask')location.href=R+'smat.html#ask';else lock(v)}else if(O&&$('.home.bk')&&e.target.closest('[data-t=exam],#fast')){e.stopPropagation();lock(e.target.closest('#fast')?'시험 먼저':'모의고사')}},true);
new MutationObserver(()=>dress()).observe(app,{childList:true});
window.VISIT={hook:a=>{A=a}};
})();
