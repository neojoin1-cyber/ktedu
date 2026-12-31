const UNITS=["매너와 에티켓의 이해", "인사와 소개, 명함", "전화와 방문, 안내", "직장 예절과 경조사", "글로벌 매너", "이미지와 첫인상", "표정과 용모, 음성", "고객의 분류와 욕구", "구매 결정과 심리", "고객의 성격유형", "커뮤니케이션의 이해", "경청과 응대 화법", "조직 커뮤니케이션", "감성, 설득, 협상", "회의 기획과 MICE", "의전 실무", "프레젠테이션"];
const EXAM=[['2027-01-07','2027-01-13','2월 13일'],['2027-03-04','2027-03-10','4월 10일'],['2027-04-22','2027-04-28','5월 30일'],['2027-05-06','2027-05-12','6월 12일'],['2027-07-01','2027-07-07','8월 7일'],['2027-09-09','2027-09-17','10월 16일'],['2027-10-21','2027-10-27','11월 28일'],['2027-11-04','2027-11-10','12월 11일']];
/* SMAT 화면: 이용 신청, 코드 넣기, 내 교재 이어 배우기, 다가오는 시험.
   코드를 넣거나 신청하기 전에는 데이터베이스를 부르지 않습니다. */
const SUPA_URL=SITE_DB.url,SUPA_KEY=SITE_DB.key;
KC.use({rpc:async(n,a)=>{const r=await fetch(`${SUPA_URL}/rest/v1/rpc/${n}`,{method:'POST',cache:'no-store',headers:{apikey:SUPA_KEY,Authorization:'Bearer '+SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify(a||{})}),j=await r.json().catch(()=>null);return r.ok?{data:j}:{error:j||{message:'연결이 고르지 않아요.'}}}});
(()=>{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),TEL='010-2786-7822';
const day=d=>{const[y,m,n]=d.split('-').map(Number);return `${y}년 ${m}월 ${n}일`},md=d=>`${+d.slice(5,7)}월 ${+d.slice(8)}일`,now=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
let tt;const toast=s=>{const e=$('toast');e.textContent=s;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2600)};
const ONE='지금 열린 코드는 자료실을 여는 공용 코드예요. SMAT은 한 분에 하나씩 드리는 개인용 코드로 열려요.',NET='연결이 고르지 않아요. 잠시 뒤 다시 해 주세요.';
const page=()=>KC.mine()?.book===false?'smat-old.html':'smat-book/';
/* 배우던 자리: 이 기기에 남은 기록에서 읽습니다 */
const last=()=>{try{const g=JSON.parse(localStorage.getItem('smatA.v2')),i=UNITS.findIndex((_,k)=>'u'+String(k+1).padStart(2,'0')===g?.last);return i<0?'':`${i+1}단원 ${UNITS[i]}`}catch{return ''}};
/* 내 교재: 코드가 열려 있으면 화면 위에 보입니다 */
function mine(fresh){const m=KC.mine(),b=$('mine');b.hidden=!m;$('first').hidden=!!m;$('ask').hidden=!!m;$('mAll').href=m?page():'#ask';$('askM').hidden=!m;if(!m)return;const g=document.querySelector('#tq .tg a');if(g){g.href=page();g.textContent='내 교재 이어 배우기'}const l=last(),c=m.code?KC.fc(E(m.code)):'';
 b.innerHTML=`<div class="w"><div><h2>${fresh?'승인되었어요, 바로 시작해요':'내 교재 이어 배우기'}</h2><p>${l?`${E(l)}에서 이어져요.`:'17단원과 모의고사 5회가 열려 있어요.'} ${day(m.until)}까지 쓸 수 있어요.</p></div><a class="b k" href="${page()}">${l?'이어서 배우기':'교재 열기'}</a></div>`;
 $('askM').innerHTML=`<h2>${c?`내 코드 <span class="cc">${c}</span>`:'내 코드로 열려 있어요'}</h2><p>${m.seats>2?'여러 분이 함께 쓰는 코드라 배운 기록은 이 기기에만 남아요.':'컴퓨터와 휴대폰 두 대까지 쓸 수 있어요. 다른 기기에서 같은 코드를 넣으면 배우던 곳부터 이어져요.'}</p><p><a class="go" href="mypage.html">이 기기에서 닫기</a></p>`;
 const x=$('ext'),n=KC.left();x.hidden=n>60;if(x.hidden)return;const T={ask:'연장을 신청했어요. 연구원이 승인하면 다음 해 2월 말일까지 이어져요.',no:'이번 기간으로 이용이 끝나요. 더 쓰셔야 하면 연구원에 알려 주세요.'}[m.ext];
 x.innerHTML=T?`<div class="w"><p>${T}</p></div>`:`<div class="w"><p><b>이용 기간이 ${day(m.until)}에 끝나요.</b> 계속 쓰시려면 연장을 신청해 주세요. 배운 기록은 그대로 이어져요.</p><button type="button" class="b l">연장 신청</button></div>`;
 x.querySelector('button')?.addEventListener('click',async e=>{e.target.disabled=true;try{await KC.extend();toast('연장을 신청했어요.')}catch(r){toast(r.message||NET)}mine()})}
/* 이용 신청: 번호를 받고, 연구원이 승인하면 이 화면에 코드가 나옵니다 */
let tm;const STEP=$('ka').innerHTML;
function draw(gone){clearTimeout(tm);const b=$('ka'),a=KC.asked();
 if(!a){b.innerHTML=STEP;if(gone)b.insertAdjacentHTML('afterbegin','<p class="gn">앞의 신청은 끝났어요. 다시 신청해 주세요.</p>');$('kaB').onclick=async e=>{e.target.disabled=true;try{if(await KC.ask()){draw();return}toast('오늘은 신청이 많아요. 내일 다시 신청해 주세요.')}catch{toast(NET)}e.target.disabled=false};return}
 const t=`[SMAT 이용 신청] 신청 번호 ${a.tag}\n이름: \n소속: `;
 b.innerHTML=`<p>내 신청 번호</p><b class="kn">${E(a.tag)}</b><ol class="stp3"><li><b>1</b><span>아래 단추로 문자를 열어 이름과 소속을 적어 보내요. 받는 곳은 <span class="nb">${TEL}</span>이에요.</span></li><li><b>2</b><span>연구원이 승인하면 이 화면에 코드가 나와요. 닫았다가 이 기기로 다시 와도 돼요.</span></li></ol><div class="ac"><a class="b k" href="sms:${TEL}?&body=${encodeURIComponent(t)}">문자 보내기</a><button type="button" class="b l" id="kaC">문자 글 복사</button></div>`;
 $('kaC').onclick=()=>{const no=()=>toast('복사하지 못했어요. 번호를 적어 문자로 보내 주세요.');navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast('복사했어요. 휴대폰 문자에 붙여 보내 주세요.'),no):no()};tm=setTimeout(look,2e4)}
async function look(){clearTimeout(tm);if(!KC.asked()||KC.mine())return;if(!document.hidden)try{const r=await KC.see();if(r?.gone){draw(true);return}if(r?.code&&await KC.open(r.code)===true){KC.forget();mine(true);scrollTo({top:0,behavior:'smooth'});return}}catch{}tm=setTimeout(look,2e4)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)look()});
const say=s=>{$('kfErr').textContent=s;$('kfErr').hidden=!s};
$('kf').addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;say('');try{const r=await KC.open($('kfIn').value);if(r!==true)say(r);else if(KC.mine()){location.href=page();return}else say(ONE)}catch{say(NET)}b.disabled=false});
/* 다가오는 시험: 한국생산성본부가 알린 2027년 날짜 */
$('exl').innerHTML=EXAM.filter(e=>e[1]>=now()).slice(0,3).map(e=>`<li><b>${e[2]} 시험</b><span>${e[0]<=now()?'지금 접수 중, ':`<span>접수 ${md(e[0])}부터</span> `}<span>${md(e[1])}까지</span></span></li>`).join('');
/* 오늘의 한 문제와 난중일기 */
mountToday($('tq'),{go:()=>KC.mine()?page():''});$('qd').textContent=new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'long',timeZone:'Asia/Seoul'}).format(new Date)+', 손님을 만나는 순간';try{$('dq').textContent=DIARY[dayIdx(lunar())][3]}catch{}
if(/[?&]old\b/.test(location.search))location.replace('smat-old.html?old');
const had=(()=>{try{return !!JSON.parse(localStorage.getItem('ktc_pass'))?.token}catch{return false}})();draw();mine();
if(had)KC.check().then(p=>{mine();if(!p){say('이 코드의 기간이 끝났거나 새 코드로 바뀌었어요.');$('ask').scrollIntoView()}else if(!KC.mine())say(ONE);look()},()=>look());else look();
})();
