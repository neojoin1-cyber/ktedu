/* SMAT 모듈 A 대화형 이북. 내용은 한 쪽씩 받아 와서 보여 주고, 진도는 이 기기에 저장한다.
   서버에 붙일 때는 이 파일보다 먼저 window.SMAT = { get: async id => 한 쪽 } 을 정의한다. */
{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/==(.+?)==/g,'<mark>$1</mark>');
const app=$('#app'),live=$('#live'),say=t=>{live.textContent='';setTimeout(()=>live.textContent=String(t).replace(/\*\*|==/g,''),30)};
const I={
 back:'<path d="M15 5l-7 7 7 7"/>',home:'<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>',talk:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',exam:'<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>',
 again:'<path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5"/>',map:'<path d="M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7z"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/>',
 ok:'<path d="M4 12.5l5.5 5.5L20 6.5"/>',time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'};
const svg=(k,w=2.4)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

/* 내용 받아 오기 */
const cache=new Map();
const get=id=>{if(!cache.has(id))cache.set(id,(window.SMAT?.get?window.SMAT.get(id):fetch('c/'+id+'.json').then(r=>{if(!r.ok)throw Error(id);return r.json()})).catch(e=>{cache.delete(id);throw e}));return cache.get(id)};

/* 검토판에서만 쓰는 자리: 지금 보이는 쪽을 알린다 */
const seen=id=>window.SMAT?.seen?.(id);

/* 저장: G 는 책 전체, S 는 지금 단원의 기록 */
const KEY='smatA.v2',blank=()=>({v:2,u:{},rev:{},probe:{},mock:{},day:null,sc:{},fast:null,fs:0,bg:'day',last:null}),blankU=()=>({diag:{},les:{},con:{},exam:null,ex:{},role:{}});
let G=blank();try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.v===2)G={...blank(),...o};else{const a=JSON.parse(localStorage.getItem('smatA.u1.v1'));if(a?.v===1){const{rev,fs,bg,v,...u}=a;G.u.u01={...blankU(),...u};G.fs=fs||0;G.bg=bg||'day';G.last='u01';for(const k in rev||{})G.rev['u01/'+k]=rev[k]}}}catch{}
let B,X=null,uid=null,S=blankU(); // B 책 차례, X 지금 단원의 차례(글은 없음)
const U=id=>({...blankU(),...(G.u[id]||{})}),UW=id=>G.u[id]=U(id);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch{}};
const day=(d=0)=>{const t=new Date();t.setDate(t.getDate()+d);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
const GAP=[1,3,7,14,30];
/* 한 문제의 첫 답을 기록: 개념 상태 + 다음에 다시 물을 날 */
const log=(id,c,ok,rev,u)=>{u=u||id.split('/')[0];const o=u===uid?S:UW(u);(o.con[c]??=[]).push(ok?1:0);o.con[c]=o.con[c].slice(-4);
 const q=G.rev[id],n=Math.min((q?.b??0)+1,4);if(rev)G.rev[id]=ok?{b:n,d:day(GAP[n])}:{b:0,d:day(1)};
 else if(!q||!ok)G.rev[id]=ok?{b:1,d:day(3)}:{b:0,d:day(1)};save()};
const conSt=(c,o=S)=>{const a=o.con[c];if(!a?.length)return 'x';const k=a.slice(-3),p=k.reduce((x,y)=>x+y,0)/k.length;return a.at(-1)&&p>=.67?'g':a.at(-1)?'m':'b'};
const ST={x:'아직',g:'튼튼',m:'조금 더',b:'약함'};
/* 1단원만 여는 화면처럼 이 책에 없는 단원의 기록은 건너뛴다. 저장된 기록은 그대로 둔다 */
const here=k=>{const u=String(k).split('/')[0];return B.units.some(v=>v.id===u)||B.mocks.some(v=>v.id===u)};
const due=()=>Object.entries(G.rev).filter(([k,v])=>v.d<=day()&&here(k)).map(([k])=>k);
const items=x=>[...x.lessons.flatMap(l=>l.steps.filter(s=>s.c&&!['write','fig','say'].includes(s.k))),...x.exam];
const L=id=>X.lessons.find(l=>l.id===id),done=id=>!!S.les[id]?.done,core=()=>X.lessons.filter(l=>!l.x);
const order=()=>{const w=l=>S.diag[l.id]===true?1:0;return core().sort((a,b)=>w(a)-w(b))};
const mode=id=>S.diag[id]===true&&!S.les[id]?.full?'q':'f';
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* 화면 틀 */
const theme=()=>{const r=document.documentElement;r.dataset.fs=G.fs;r.dataset.bg=G.bg};
const top_=(t,on,extra='')=>`<div class="top"><button class="ib" data-back aria-label="처음 화면으로">${svg('back')}</button>${t}${extra}</div>`;
const bar=(i,n)=>`<div class="bar" role="progressbar" aria-label="진도" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="width:${i/n*100}%"></i></div><span class="cnt">${i} / ${n}</span>`;
const FACE={'지우':'jiwoo','도윤 선배':'doyun','한 팀장':'han','까치':'m_hi','거래처 오 부장':'oh','오 부장':'oh','손님':'jiwoo','한빛여행 고객':'jiwoo'};
const face=(w,k)=>{const f=k||X?.faces?.[w]||FACE[w]||'m_hi';return `<span class="face ${f.startsWith('m_')?'bird':''}"><img src="a/${f}.webp" alt=""></span>`};
const bub=(w,t,cls='',k)=>`<div class="row pop">${face(w,k)}<div class="bub ${cls}"><span class="nm">${esc(w)}</span><p>${md(t)}</p></div></div>`;
const note=n=>n?`<div class="note">${md(n)}</div>`:'';
const stage=s=>s.fig!==undefined?`<div class="stage fig" id="stg">${s.svg||''}</div>`:'';
/* 삽화는 말하는 이 옆에 작게만. 이야기(pre)는 질문이나 설명과 한 쪽에 놓는다 */
const th=a=>`a/t_${({call2:'call'})[a]||a}.webp`,pic=a=>`<span class="pic"><img src="${th(a)}" alt=""></span>`;
const say1=(v,q,cls='')=>{const in_=`<div class="bub ${cls}">${v.pic?pic(v.pic):''}<span class="nm">${esc(v.who)}</span><p class="${q?'pt':''}">${md(v.t)}</p>${q?`<p>${md(q)}</p>`:''}</div>`;return `<div class="row pop ${q?'both':'pre'}">${face(v.who)}${in_}</div>`};
/* 이야기의 마지막 사람이 그대로 물으면 한 말풍선에 담는다 */
const lead=(s,t,cls='',k)=>{const w=s.who||'까치',p=s.pre||[],l=p.at(-1);return p.slice(0,l?.who===w?-1:undefined).map(v=>say1(v)).join('')+(l?.who===w?say1(l,t,cls+' two2'):s.pic?say1({who:w,t,pic:s.pic},'',cls):bub(w,t,cls,k))};
const keyc=k=>k?`<div class="key">${k.word?`<div class="kw"><b>${esc(k.word[0])}</b><p>${md(k.word[1])}</p></div>`:''}${k.vs?`<div class="kv">${k.vs.map(([h,t])=>`<div><b>${esc(h)}</b><p>${md(t)}</p></div>`).join('')}</div>`:''}${k.rows?`<dl class="kr">${k.rows.map(([h,t])=>`<div><dt>${esc(h)}</dt><dd>${md(t)}</dd></div>`).join('')}</dl>`:''}${k.flow?`<ol class="kf">${k.flow.map(v=>Array.isArray(v)?`<li><b>${esc(v[0])}</b><small>${esc(v[1])}</small></li>`:`<li><b>${esc(v)}</b></li>`).join('')}</ol>`:''}${k.x?`<p class="kx"><b>시험</b>${md(k.x)}</p>`:''}</div>`:'';
const chips=(cs,f)=>`<div class="weak got">${cs.map(c=>{const v=f(c);return `<span class="${v===1?'y':v===0?'n':'z'}">${v===1?'✓ ':v===0?'↺ ':''}${esc(c)}</span>`}).join('')}</div>`,conV=(c,o=S)=>({g:1,m:0,b:0})[conSt(c,o)];
const foot=(...b)=>`<div class="foot">${b.filter(Boolean).map(([id,t,go,dis])=>`<button class="btn ${go?'go':''}" id="${id}" ${dis?'disabled':''}>${t}</button>`).join('')}</div>`;
const color=c=>{document.body.dataset.c=c||'butter'};
/* 화면에 안 들어가면 차례로 줄인다: 여백 → 글자 16px → 그림 접기 → 마지막에만 안쪽 스크롤 */
const fit=()=>{const m=$('.scene')||$('.fitme');if(!m)return;if(m.classList.contains('p1'))unsplit(m);m.classList.remove('z1','z2','z3','z4','zz','nostage','scr');const t=$('.talk',m)||m,st=$('.stage',m),wide=innerWidth>=900;
 const need=(k=.5)=>{const s=st&&getComputedStyle(st).display!=='none'?(wide?0:Math.min(st.classList.contains('fig')?(innerWidth-28)*k:104,m.clientHeight*Math.max(.5,k))+10):0;return t.scrollHeight+s>m.clientHeight+1};
 if(!m.classList.contains('exam0'))m.classList.toggle('nostage',!st);
 if(need())m.classList.add('z1');if(need())m.classList.add('z2');if(need(.62)&&!m.classList.contains('p2')&&$('.pre,.both',t)&&$('#next')&&t.children.length>1){if(m.dataset.t)m.classList.add('p2');else split(m)}if(need()&&st&&!st.classList.contains('fig')&&!wide)m.classList.add('nostage');if(need())m.classList.add('z3');if(need()&&!G.fs)m.classList.add('z4');if(need()){t.classList.add('scr')}else{t.classList.remove('scr');if(!m.classList.contains('z1')&&!m.classList.contains('fitme')&&!st&&m.clientHeight-t.scrollHeight>70){m.classList.add('zz');if(need()||m.clientHeight-t.scrollHeight<8)m.classList.remove('zz')}}};
/* 아주 낮은 화면에서 합친 쪽이 넘치면 이야기를 먼저 보이고, 같은 자리의 단추로 이어 보인다 */
const split=m=>{const n=$('#next');m.classList.remove('z1','z2');m.classList.add('p1');n.dataset.l=n.textContent;n.dataset.d=n.disabled?1:'';n.disabled=false;n.textContent='이어 보기'};
const unsplit=m=>{const n=$('#next');m.classList.remove('p1');if(n?.dataset.l){n.textContent=n.dataset.l;n.disabled=!!n.dataset.d;delete n.dataset.l}};
addEventListener('click',e=>{const m=$('.scene.p1');if(!m||!e.target.closest('#next'))return;e.stopImmediatePropagation();e.preventDefault();unsplit(m);m.classList.add('p2');fit()},true);
addEventListener('click',e=>{const m=e.target.closest('.scene');if(m&&e.target.closest('.talk'))m.dataset.t=1},true);
addEventListener('resize',fit);document.fonts?.ready.then(fit);
let back=()=>home();
app.addEventListener('click',e=>{if(e.target.closest('[data-back]'))back()});
const fail=(e,again)=>{console.error(e);app.innerHTML=top_('<h2>'+(e?.say?'잠시 쉬어 가요':'연결을 확인해 주세요')+'</h2>')+`<div class="scene nostage"><div class="talk">${bub('까치',e?.say||'이 쪽을 받아 오지 못했어요. 인터넷 연결을 살핀 뒤 다시 눌러 주세요.')}</div></div>`+foot(['re','다시 받기',1]);$('#re').onclick=again};

/* ───── 문제 하나를 묻고 답하는 부분. cb(첫 답이 맞았는지) ───── */
function ask(s,box,cb,o={}){
 const talk=$('.talk',box),next=$('#next');let first=null;const mark=v=>{if(first===null){first=v}};
 const fin=(r,bad)=>{const a=$('.ans',talk);if(a)a.innerHTML=bub(s.who||'까치',r,bad?'bad':'good',bad?undefined:s.who==='까치'?'m_cheer':undefined)+note(s.n);say(r);next.disabled=false;next.focus({preventScroll:true});fit();cb(first)};
 const q=lead(s,s.q,'q'),qs=bub(s.who||'까치',s.q,'q');
 if(s.k==='pick'||s.k==='ox'||s.k==='diag'){
  let left=(s.k==='ox'?[['O','맞는 말이에요?'],['X','틀린 말이에요?']]:s.o.map(v=>Array.isArray(v)?v:[v])).map((v,i)=>({t:v[0],r:v[1],i}));const right=s.k==='ox'?(s.a?0:1):s.a;
  if(s.k!=='ox')left=shuf(left);if(s.k==='diag')left.push({t:'잘 모르겠어요',i:-1});
  const draw=(head)=>{talk.innerHTML=head+`<div class="opts ${s.k==='ox'?'ox':''}">${left.map(v=>`<button class="opt" data-i="${v.i}" ${s.k==='ox'?`aria-label="${v.t==='O'?'맞다':'틀리다'}"`:''}>${md(v.t)}</button>`).join('')}</div>`;
   $$('.opt',talk).forEach(b=>b.onclick=()=>{const v=left.find(z=>z.i==b.dataset.i),ok=v.i===right;mark(ok);
    const me=`<div class="mine pop">${md(v.t)}</div>`;
    if(ok||s.k==='ox'||s.k==='diag'){const t=ok?(s.r&&s.k!=='pick'?s.r:v.r||s.r):s.r;
      talk.innerHTML=`<div class="keepq">${qs}</div>`+me+`<div class="ans"></div>`;
      fin((ok?(s.k==='pick'?'':'맞아요. '):s.k==='diag'?`정답은 ‘${left.find(z=>z.i===right).t.replace(/\*\*|==/g,'')}’. `:'아니에요. ')+(s.k==='pick'?t:t.replace(/^맞아요\. /,'')),!ok);
    }else{left=left.filter(z=>z!==v);say(v.r);draw(`<p class="ql">${md(s.q)}</p>`+me+bub(s.who||'까치',v.r,'bad'));fit()}
   });fit()};
  draw(q);
 }else if(s.k==='sort'){
  const it=shuf(s.i.map((v,i)=>({t:v[0],b:v[1],i})));let n=0,miss=0;
  talk.innerHTML=q+`<div class="perch"><img src="a/m_look.webp" alt=""></div><div class="card1" aria-live="polite"></div><div class="two" style="grid-template-columns:repeat(${s.b.length},1fr)">${s.b.map((b,i)=>`<button class="opt" data-b="${i}" style="text-align:center;font-family:var(--hd);font-size:1.12rem">${esc(b)}</button>`).join('')}</div><div class="cnt" style="text-align:center"></div><div class="ans"></div>`;
  const c=$('.card1',talk),ct=$('.cnt',talk);const show=()=>{c.textContent=it[n].t;ct.textContent=`${n+1} / ${it.length}`};show();fit();
  $$('[data-b]',talk).forEach(b=>b.onclick=()=>{const v=it[n],ok=+b.dataset.b===v.b;if(!v.seen){v.seen=1;if(!ok){miss++;v.wrong=1}}
   if(!ok){b.classList.add('wrong');ct.innerHTML='한 번 더 생각해 볼까요?';say('한 번 더 생각해 볼까요?');setTimeout(()=>b.classList.remove('wrong'),500);return}
   b.classList.add('right');setTimeout(()=>b.classList.remove('right'),260);
   if(++n<it.length)setTimeout(show,180);else{mark(miss<=(it.length>4?1:0));c.outerHTML='';$('.perch',talk).remove();$('.two',talk).outerHTML=`<div class="two" style="grid-template-columns:repeat(${s.b.length},1fr);align-items:start">${s.b.map((b,i)=>`<div class="bub nt" style="padding:6px 10px"><span class="nm">${esc(b)}</span>${it.filter(v=>v.b===i).map(v=>`<p style="font-size:.9rem;line-height:1.4">${v.wrong?'↺ ':'· '}${esc(v.t)}</p>`).join('')}</div>`).join('')}</div>`;ct.remove();fin(s.r,miss>1)}});
 }else if(s.k==='match'){
  const l=s.p.map((v,i)=>i),r=shuf(l);let cur=null,n=0,miss=0;
  talk.innerHTML=q+`<div class="two">${l.map((i,j)=>`<button class="opt" data-l="${i}">${esc(s.p[i][0])}</button><button class="opt" data-r="${r[j]}">${esc(s.p[r[j]][1])}</button>`).join('')}</div><div class="ans"></div>`;
  const col=['#ffdf7e','#b5daf7','#b4e3cd','#d6ccf4','#ffc6b0'];const hit=(a,b)=>{const i=n++;[a,b].forEach(z=>{z.disabled=true;z.classList.add('keep');z.classList.remove('sel');z.style.background=col[i];z.style.color='#1e2a44';z.insertAdjacentHTML('afterbegin',`<b>${i+1}. </b>`)});cur=null;
   if(n===l.length){mark(miss<=(l.length>4?1:0));fin(s.r,miss>1)}else say('짝이 맞아요')};
  $$('.opt',talk).forEach(b=>b.onclick=()=>{const side=b.dataset.l!==undefined?'l':'r';if(!cur||cur.side===side){cur?.b.classList.remove('sel');cur={b,side};b.classList.add('sel');return}
   const x=cur.b,a=side==='l'?b:x,z=side==='l'?x:b;if(a.dataset.l===z.dataset.r)hit(a,z);else{miss++;say('다른 짝을 찾아보세요');[a,z].forEach(v=>v.classList.add('wrong'));setTimeout(()=>[a,z].forEach(v=>v.classList.remove('wrong','sel')),450);cur=null}});fit();
 }else if(s.k==='order'||s.k==='fill'){
  const seq=s.k==='order'?s.i:s.slots,st=$('#stg');let n=0,miss=0;const has=!!s.steps;
  const draw=()=>{if(has)st.innerHTML=s.steps[n]};draw();
  const list=s.k==='order'&&!has;
  talk.innerHTML=q+(list?`<ol class="opts" style="margin:0;padding:0;list-style:none">${seq.map((_,i)=>`<li class="bub nt sl" style="padding:5px 12px;flex:none"><b>${i+1}.</b> <span>…</span></li>`).join('')}</ol>`:'')+`<div class="bank">${shuf((s.bank||seq)).map(t=>`<button class="opt" ${list?'style="flex:1 1 100%;font-family:inherit;font-size:1rem;text-align:left"':''}>${esc(t)}</button>`).join('')}</div><div class="ans"></div>`;
  if(list&&$$('.sl',talk).length)$$('.sl',talk).forEach(e=>e.style.display='none');
  $$('.bank .opt',talk).forEach(b=>b.onclick=()=>{if(b.textContent!==seq[n]){miss++;b.classList.add('wrong');say('조금 뒤에 올 차례예요. 다른 것을 골라 보세요');setTimeout(()=>b.classList.remove('wrong'),450);return}
   if(list){const e=$$('.sl',talk)[n];e.style.display='';$('span',e).textContent=seq[n]}b.remove();n++;draw();
   if(n===seq.length){mark(miss<=(seq.length>3?1:0));$('.bank',talk).remove();$('.keepq')?.remove();fin(s.r,miss>1)}else{say(seq[n-1]+', 맞아요');fit()}});fit();
 }else if(s.k==='write'){
  let tries=0;const form=(head,v='')=>{talk.innerHTML=head+`<label class="sr" for="wr">내 답</label><textarea id="wr" maxlength="200" placeholder="내 말로 짧게 써 보세요"></textarea><div class="two"><button class="opt" id="hint" style="text-align:center">힌트 보기</button><button class="opt" id="send" style="text-align:center;font-family:var(--hd);font-size:1.12rem">말하기</button></div><div class="ans"></div>`;
   const t=$('#wr');t.value=v;fit();const go=()=>{const a=t.value.trim();if(!a){t.focus();return}tries++;const low=a.toLowerCase().replace(/\s+/g,'');const lack=s.keys.map((k,i)=>k.some(w=>low.includes(w.toLowerCase()))?-1:i).filter(i=>i>=0);mark(!lack.length);
     if(!lack.length||tries>=3){talk.innerHTML=`<div class="mine pop">${esc(a)}</div><div class="ans"></div>`;fin((lack.length?'여기까지 해 본 것도 좋아요. 이렇게 말해 보면 어때요? ':'잘 전해졌어요! 제가 들은 모범 답도 견주어 보세요. ')+`=='${s.model}'==`.replace(/'/g,''),false)}
     else{const m=s.miss[lack[0]];say(m);form(`<div class="mine pop">${esc(a)}</div>`+bub(s.who,m,'bad'),a);$('#wr').focus({preventScroll:true})}};
   $('#send').onclick=go;$('#hint').onclick=()=>{mark(false);const m=s.miss[0];say(m);form(bub(s.who,m,'q'),t.value)}};form(q);
 }
}

/* ───── 과(이야기) ───── */
async function lesson(id,at){
 const l=L(id),st=S.les[id]??={pos:0},m=mode(id);color(l.color);back=()=>home();
 // 확인만: 설명을 건너뛰고 묻는 쪽만. 틀리면 바로 앞 설명을 다시 끼워 넣는다
 let path=l.steps.map((_,i)=>i).filter(i=>m==='f'||!['say','fig','rest','goal'].includes(l.steps[i].k));
 let i=at??(st.done?0:Math.min(st.pos||0,path.length-1));const retry=[];
 const go=async()=>{
  if(i>=path.length)return retry.length?again():end();
  const n=path[i],meta=l.steps[n];let s;try{s=await get(meta.id)}catch(e){return fail(e,go)}
  if(path[i+1]!==undefined)get(l.steps[path[i+1]].id).catch(()=>{});
  if(!st.done){st.pos=i;save()}
  seen(meta.id);const t=top_('',0,bar(i+1,path.length)),prev=i>0?['prev','이전']:null;
  if(s.k==='goal'){app.innerHTML=t+`<div class="scene nostage"><div class="talk narrow"><div class="row gh"><span class="pic big"><img src="${th(s.art)}" alt=""></span><div><small>${esc(l.time)} ${esc(l.place)}</small><h1>${esc(l.title)}</h1></div></div><div class="gbox"><b class="gt">이 과를 마치면</b><ul>${s.goal.map(g=>`<li>${svg('ok',3)}<span>${esc(g)}</span></li>`).join('')}</ul></div><div class="gbox"><b class="gt">만날 개념 ${l.concepts.length}가지</b>${chips(l.concepts,c=>conV(c))}<div class="meta"><span>예상 ${l.min}분</span><span>묻고 답하기 ${l.n}번</span>${s.ex?`<span>실전 문제 ${s.ex}개로 이어짐</span>`:''}${l.x?'<span>더 알아보기</span>':l.imp===3?'<span class="must">꼭 볼 과</span>':''}</div></div></div></div>`+foot(['next','시작하기',1])}
  else if(s.k==='rest'){app.innerHTML=t+`<div class="scene nostage"><div class="talk">${(s.pre||[]).map(v=>say1(v)).join('')}${bub('까치',s.t,'','m_read')}<div class="gbox"><b class="gt">여기까지 만난 개념</b>${chips(s.sum||[],c=>conV(c))}<p class="gp">눈을 쉬면서, 하나만 골라 내 말로 떠올려 보세요.</p></div></div></div>`+foot(['prev','여기서 멈추기'],['next','이어서 하기',1]);$('#prev').onclick=home;$('#next').onclick=()=>{i++;go()};fit();return}
  else if(s.k==='say'||s.k==='fig'){app.innerHTML=t+`<div class="scene">${stage(s)}<div class="talk">${lead(s,s.t,'',s.who==='까치'?(s.k==='fig'?'m_point':'m_hi'):undefined)}${keyc(s.key)}${note(s.n)}</div></div>`+foot(prev,['next','다음',1])}
  else if(s.k==='cover'){app.innerHTML=t+`<div class="scene nostage"><div class="talk narrow">${s.pre?s.pre.map(v=>say1(v)).join('')+'<p class="ql">책을 덮은 셈 치고, 떠올린 다음 눌러 보세요.</p>':bub('까치','책을 덮은 셈 치고 먼저 떠올려 보세요. 떠올렸으면 눌러서 맞춰 봐요.','q','m_look')}<div class="flip">${s.rows.map((r,j)=>`<button class="fl" data-j="${j}"><b>${esc(r[0])}</b><span class="hid">눌러서 확인</span></button>`).join('')}</div></div></div>`+foot(prev,['next',i===path.length-1&&!retry.length?'마치기':'다음',1,1]);
   let o=0;$$('.fl').forEach(b=>b.onclick=()=>{const h=$('.hid',b);if(!h)return;h.className='';h.textContent=s.rows[b.dataset.j][1];say(s.rows[b.dataset.j][1]);if(++o===s.rows.length)$('#next').disabled=false;fit()})}
  else{app.innerHTML=t+`<div class="scene">${stage(s)}<div class="talk"></div></div>`+foot(prev,['next','다음',1,1]);
   ask(s,$('.scene'),ok=>{log(meta.id,s.c,ok);if(!ok&&!retry.includes(n)){retry.push(n);
     if(m==='q'&&!s.pre){let r=n-1;while(r>=0&&!l.steps[r].j&&!['say','fig'].includes(l.steps[r].k))r--;if(r>=0&&['say','fig'].includes(l.steps[r].k)&&!path.includes(r)){path.splice(i+1,0,r);$('#next').textContent='설명 보기'}}}})}
  if($('#prev'))$('#prev').onclick=()=>{i--;go()};$('#next').onclick=()=>{i++;go()};fit();
 };
 // 과가 끝날 때, 처음에 틀린 것을 한 번 더 묻는다
 const again=async()=>{const n=retry.shift(),meta=l.steps[n];seen(meta.id);let s;try{s=await get(meta.id)}catch(e){retry.unshift(n);return fail(e,again)}
  if(s.k==='write')return retry.length?again():end();
  app.innerHTML=top_('<h2>아까 헷갈린 것, 한 번 더</h2>',0,`<span class="cnt">남은 문제 ${retry.length+1}</span>`)+`<div class="scene">${stage(s)}<div class="talk"></div></div>`+foot(['next','다음',1,1]);
  ask(s,$('.scene'),ok=>log(meta.id,s.c,ok));$('#next').onclick=()=>retry.length?again():end();fit()};
 const end=()=>{const first=!st.done&&!S.st;st.done=1;st.pos=0;if(core().every(l=>done(l.id))&&first){S.st=day();save();return stampView(uid)}save();const w=l.concepts.filter(c=>'bm'.includes(conSt(c))),nx=order().find(x=>!done(x.id));
  app.innerHTML=top_(`<h2>${esc(l.title)}</h2>`)+`<div class="scene nostage"><div class="talk">${bub('까치',w.length?`수고했어요! 거의 다 왔어요. 아직 말랑한 개념이 ${w.length}개 있어서, 내일 다시 물어볼게요.`:'수고했어요! 이 과의 개념을 모두 튼튼하게 답했어요. 사흘 뒤에 잊지 않았는지 다시 물어볼게요.','good','m_cheer')}<div class="gbox"><b class="gt">이 과의 개념</b>${chips(l.concepts,c=>conV(c))}<p class="gp">✓ 튼튼해요  ↺ 내일 다시 물어볼게요</p></div></div></div>`+foot(['prev','홈으로'],['next',nx?`다음: ${esc(nx.title)}`:'실전 문제로',1]);
  $('#prev').onclick=home;$('#next').onclick=()=>nx?lesson(nx.id):examIntro();fit()};
 go();
}

/* ───── 묶음 문제: 진단, 복습, 약한 개념 ───── */
async function quiz(ids,{title,head,each,end,c,at=0,had=0}){color(c||'sky');back=home;let i=at,ok=had;const res={},cs=[];
 const go=async()=>{if(i>=ids.length)return end(ok,cs);let s;const id=ids[i];try{s=await get(id)}catch(e){return fail(e,go)}if(ids[i+1])get(ids[i+1]).catch(()=>{});
  seen(id);if(s.ty)s={...s,k:'diag',who:'까치',o:s.o};
  app.innerHTML=top_('',0,bar(i+1,ids.length))+`<div class="scene">${s.pass?'':stage(s)}<div class="talk"></div></div>`+foot(['next',i===ids.length-1?'결과 보기':'다음',1,1]);
  if(s.pass){s={...s,q:s.q}}
  ask(s,$('.scene'),v=>{v=!!v;res[id]=v;cs.push([s.c,v]);if(v)ok++;each?.(id,s,v)});
  if(s.pass){$('.talk').insertAdjacentHTML('afterbegin',`<div class="pass">${md(s.pass)}</div>`)}
  $('#next').onclick=()=>{i++;go()};fit()};
 if(head){app.innerHTML=top_(`<h2>${esc(title)}</h2>`)+head+foot(['next','시작하기',1]);$('#next').onclick=go;fit()}else go()}
const diag=()=>quiz(X.diag.map(d=>d.id),{title:'시작 전 진단',c:'sky',
 head:`<div class="scene nostage"><div class="talk">${bub('까치',`과마다 한 문제씩, 모두 ${X.diag.length}문제로 이미 아는 것을 찾아요.`,'','m_look')}${keyc({rows:[['맞히면','그 과는 확인 문제로 빠르게 지나가요'],['틀리면','그 과는 처음부터 이야기로 배워요'],['모르겠으면','‘잘 모르겠어요’를 눌러요. 찍는 것보다 정확해요']]})}</div></div>`,
 each:(id,s,v)=>{S.diag[s.L]=v;(S.con[s.c]??=[]).push(v?1:0);save()},end:plan});
function plan(){color('sky');back=home;const o=order(),w=o.filter(l=>S.diag[l.id]!==true).length;
 app.innerHTML=top_('<h2>나에게 맞춘 차례</h2>')+`<div class="scene nostage fitme plan"><div class="talk">${bub('까치',w?`처음부터 배울 과가 ${w}개, 확인만 할 과가 ${o.length-w}개예요. 모르는 과부터 차례를 짰어요.`:'모두 맞혔어요! 확인 문제로 빠르게 지나가요. 틀리면 그 자리에서 설명을 보여 드릴게요.','good','m_point')}<div class="list ${o.length>8?'c2':''}">${o.map((l,i)=>`<button class="li" data-l="${l.id}"><h3>${i+1}. ${esc(l.title)}</h3><span class="st">${S.diag[l.id]===true?'확인만':'처음부터'}</span></button>`).join('')}</div></div></div>`+foot(['next','첫 과 시작하기',1]);
 $$('[data-l]').forEach(b=>b.onclick=()=>lesson(b.dataset.l));$('#next').onclick=()=>lesson((o.find(l=>!done(l.id))||o[0]).id);fit()}
const mix=a=>{const g={};shuf(a).forEach(k=>(g[k.replace(/-?\d+$/,'')]??=[]).push(k));const o=[];while(Object.values(g).some(v=>v.length))for(const k in g)if(g[k].length)o.push(g[k].pop());return o};
const got=cs=>{const m=new Map();cs.forEach(([c,v])=>m.set(c,m.get(c)===false?false:v));return chips([...m.keys()],c=>m.get(c)?1:0)};
const ends=(t,ok,n,cs)=>{app.innerHTML=top_(`<h2>${esc(t)}</h2>`)+`<div class="scene nostage"><div class="talk">${bub('까치',`${n}문제 가운데 **${ok}문제**를 한 번에 맞혔어요. ${ok<n?'틀린 것은 내일 다시 물어볼게요.':'다음에는 더 뒤에 물어볼게요.'}`,'good',ok/n>=.7?'m_cheer':'m_read')}<div class="gbox"><b class="gt">오늘 다시 만난 개념</b>${got(cs)}</div></div></div>`+foot(['next','홈으로',1]);$('#next').onclick=home;fit()};
function review(){color('mint');back=home;const d=mix(due()).slice(0,10);
 if(d.length)return quiz(d,{title:'오늘의 복습',c:'mint',head:`<div class="scene nostage"><div class="talk">${bub('까치',`오늘 다시 물어볼 문제가 ${d.length}개예요. 여러 단원을 섞었어요. 잊을 만할 때 떠올리는 것이 가장 오래 남아요.`,'','m_write')}${keyc({rows:[['맞히면','사흘, 이레, 열나흘, 서른 날로 간격이 늘어요'],['틀리면','내일 다시 만나요']]})}<div class="gbox"><b class="gt">오늘 나올 단원</b>${chips([...new Set(d.map(k=>k.split('/')[0]))].map(u=>u[0]==='u'?B.units.find(v=>v.id===u).short:'모의고사'),()=>2)}</div></div></div>`,each:(id,s,v)=>log(id,s.c,v,1,s.u),end:(ok,cs)=>ends('오늘의 복습',ok,d.length,cs)});
 const n=Object.entries(G.rev).filter(([k])=>here(k)).map(([,v])=>v.d).sort()[0];
 app.innerHTML=top_('<h2>오늘의 복습</h2>')+`<div class="scene nostage"><div class="talk">${bub('까치',n?`오늘은 다시 물을 것이 없어요. 다음 복습은 **${+n.slice(5,7)}월 ${+n.slice(8)}일**이에요. ${X?'그동안 한 장 정리를 가볍게 넘겨 볼까요?':'그날 다시 만나요.'}`:'한 과를 마치면 여기에서 다시 물어볼게요. 틀린 것은 다음 날, 맞힌 것은 사흘 뒤, 그다음은 이레, 열나흘 뒤예요.','','m_write')}${keyc({flow:[['1일','틀린 것'],['3일','맞힌 것'],['7일',''],['14일',''],['30일','']]})}</div></div>`+foot(['prev','홈으로'],...(X?[['next','한 장 정리',1]]:[]));$('#prev').onclick=home;if(X)$('#next').onclick=()=>sheet(0);fit()}
async function sheet(i){color('lilac');back=home;let s;try{s=await get(uid+'/S'+(i+1))}catch(e){return fail(e,()=>sheet(i))}seen(uid+'/S'+(i+1));
 app.innerHTML=top_(`<h2>한 장 정리: ${esc(s.t)}</h2>`,0,`<span class="cnt" style="margin-left:auto">${i+1} / ${X.sheets}</span>`)+`<div class="scene nostage"><div class="talk narrow"><div class="flip">${s.rows.map((r,j)=>`<button class="fl" data-j="${j}"><b>${esc(r[0])}</b><span class="hid">먼저 떠올리고, 눌러서 확인</span></button>`).join('')}</div></div></div>`+foot(['prev','이전'],['next',i+1<X.sheets?'다음':'마치기',1]);
 $$('.fl').forEach(b=>b.onclick=()=>{const h=$('.hid',b);if(h){h.className='';h.textContent=s.rows[b.dataset.j][1];fit()}});$('#prev').onclick=()=>i?sheet(i-1):home();$('#next').onclick=()=>i+1<X.sheets?sheet(i+1):home();fit()}

/* ───── 역할 연습 ───── */
function roles(){color('peach');back=home;app.innerHTML=top_('<h2>역할 연습</h2>')+`<div class="scene nostage fitme"><div class="talk" style="width:100%">${bub('까치','상대가 말을 걸면 내 대답을 골라요. 대답에 따라 상대의 마음이 달라져요. 아쉬운 대답에는 되물을게요.','','m_listen')}<div class="list roles">${X.roles.map(r=>`<button class="li" data-r="${r.id}"><img src="a/${r.art.split('@')[0]}.webp" alt=""><div><h3>${esc(r.title)}</h3><small>${esc(r.sub)}</small><br><span class="st">${S.role[r.id]!==undefined?`가장 좋은 기록 ${S.role[r.id]}점`:'아직 해 보지 않았어요'}</span></div></button>`).join('')}</div></div></div>`+foot(['next','홈으로',1]);
 $('.scene').style.gridTemplateColumns='minmax(0,1fr)';$$('[data-r]').forEach(b=>b.onclick=()=>role(b.dataset.r));$('#next').onclick=home;fit()}
async function role(id){color('peach');back=roles;const meta=X.roles.find(r=>r.id===id);let mood=50,pts=0,i=0;
 const M=()=>`<span class="mood">${mood<35?'굳음':mood<65?'보통':'풀림'}<b><i style="width:${mood}%"></i></b></span>`,frame=(h,f)=>{app.innerHTML=top_(`<h2>${esc(meta.title)}</h2>`,0,`<span class="cnt" style="margin-left:auto">${Math.min(i+1,meta.n)} / ${meta.n}</span>`)+`<div class="scene nostage"><div class="talk"><div class="md">${esc(R.partner)}의 마음 ${M()}</div>${h}</div></div>`+f};
 let R;try{R=await get(uid+'/'+id)}catch(e){return fail(e,()=>role(id))}seen(uid+'/'+id);
 frame(say1({who:'까치',t:R.intro,pic:meta.art.split('@')[0]})+`<div class="gbox"><b class="gt">이렇게 해요</b><ul><li>${svg('ok',3)}<span>내 대답을 고르면 ${esc(R.partner)}의 마음이 달라져요.</span></li><li>${svg('ok',3)}<span>아쉬운 대답에는 되물어요. 다시 고르면 돼요.</span></li><li>${svg('ok',3)}<span>${R.turns.length}번 주고받으면 끝나요.</span></li></ul></div>`,foot(['next','시작하기',1]));$('#next').onclick=()=>turn();fit();
 const turn=()=>{const t=R.turns[i];let left=shuf(t.o),first=true;const P=(x,c='')=>bub(R.partner,x,c,meta.face);
  const draw=h=>{frame(h+`<div class="opts">${left.map((o,j)=>`<button class="opt" data-j="${j}">${md(o[0])}</button>`).join('')}</div>`,foot(['next','다음',1,1]));
   $$('.opt').forEach(b=>b.onclick=()=>{const o=left[b.dataset.j],me=`<div class="mine pop">${md(o[0])}</div>`;if(first){pts+=o[2]===2?10:o[2]===1?5:0;first=false}mood=Math.max(8,Math.min(96,mood+[-16,3,17][o[2]]));say(o[1]+' '+o[3]);
     if(o[2]===2){frame(me+P(o[1],'good')+bub('까치',o[3],'','m_cheer'),foot(['next',i+1<R.turns.length?'이어서':'마치기',1]));$('#next').onclick=()=>{i++;i<R.turns.length?turn():fin()};$('#next').focus({preventScroll:true});fit()}
     else{left=left.filter(z=>z!==o);draw(me+P(o[1],'bad')+bub('까치',o[3]+' 다시 골라 보세요.','','m_look'))}});fit()};
  draw(P(t.p)+`<div class="note" style="font-weight:700;opacity:1;font-size:1rem">${esc(t.q)}</div>`)};
 const fin=()=>{const sc=Math.round(pts/R.turns.length*10);S.role[id]=Math.max(S.role[id]??0,sc);save();i=R.turns.length-1;frame(`<div class="row"><span class="score">${sc}</span><p style="align-self:end;font-weight:700">점, 첫 대답 기준</p></div>`+bub('까치',R.end,'good','m_cheer'),foot(['prev','한 번 더'],['next','다른 연습',1]));$('#prev').onclick=()=>role(id);$('#next').onclick=roles;fit()};
}

/* ───── 실전 문제(단원)와 모의고사(50문제, 70분) ───── */
/* 실전 묶음: 기본 20문제, 그 뒤는 도전 묶음. 한 지문을 나눠 쓰는 두 문제는 떼지 않는다 */
const packs=()=>{const n=X.exam.length,x=n-20,k=x>20?2:x>0?1:0,o=[{k:'',t:'기본 문제',d:'배운 것을 고루 확인해요',list:X.exam.slice(0,20)}];for(let i=0;i<k;i++)o.push({k:'c'+(i+1),t:'도전 문제'+(k>1?' '+(i+1):''),d:'시험처럼 헷갈리는 문제예요',list:X.exam.slice(20+Math.round(x*i/k),20+Math.round(x*(i+1)/k))});return o};
const rec=k=>k?S.ex[k]:S.exam,recT=e=>e?`${e.best} / ${e.n}`:'아직';
function examIntro(){color('sky');back=home;const ps=packs();app.innerHTML=top_('<h2>실전 문제</h2>')+`<div class="scene nostage fitme one"><div class="talk narrow">${bub('까치','시험과 같은 다섯 유형이에요. 답과 까닭은 **다 푼 뒤에** 보여 드려요. 50문제에 70분이라 한 문제에 80초쯤 쓸 수 있어요.','','m_write')}<div class="list c1">${ps.map((p,i)=>`<button class="li" data-p="${i}"><h3>${p.t} ${p.list.length}개</h3><span class="st">${recT(rec(p.k))}</span><small>${p.d}</small></button>`).join('')}<button class="li" id="ut"><h3>단원 평가 10문제</h3><span class="st">${recT(S.ex.t)}</span><small>시험지 번호가 같으면 같은 문제가 나와요</small></button><button class="li" id="tip"><h3>유형별 요령</h3><small>풀기 전에 한 장만 보고 가요</small></button></div></div></div>`+foot(['next','홈으로',1]);
 $$('[data-p]').forEach(b=>b.onclick=()=>exam({part:ps[b.dataset.p]}));$('#ut').onclick=()=>unitTest();$('#tip').onclick=()=>sheet(X.tip??X.sheets-1);$('#next').onclick=home;fit()}
/* 단원 평가: 번호가 같으면 어느 기기에서나 같은 열 문제. 과를 고루 섞고 어려운 문제를 절반쯤 넣는다 */
const paper=n=>{let q=n*7919+X.n*104729;const rnd=()=>(q=(q*48271)%2147483647)/2147483647,mix_=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const ls=mix_([...new Set(X.exam.filter(e=>!L(e.L)?.x).map(e=>e.L))]),pool=Object.fromEntries(ls.map(l=>[l,mix_(X.exam.filter(e=>e.L===l&&!e.t2))])),out=[];for(let g=0;out.length<10&&g<9;g++)for(const l of ls)if(out.length<10&&pool[l][g])out.push(pool[l][g]);return out.sort((a,b)=>a.id<b.id?-1:1)};
function unitTest(from){color('sky');back=from||examIntro;let n=1;const draw=()=>{app.innerHTML=top_('<h2>단원 평가</h2>')+`<div class="scene nostage fitme one"><div class="talk narrow">${bub('까치',`${X.n}단원에서 열 문제를 골라 15분 안에 풀어요. 함께 배우는 사람끼리 **같은 번호**를 고르면 같은 시험지예요.`,'','m_look')}<div class="gbox"><b class="gt">시험지 번호</b><div class="nums">${[1,2,3,4,5,6].map(i=>`<button class="opt ${i===n?'sel':''}" data-n="${i}" aria-pressed="${i===n}">${i}</button>`).join('')}</div></div>${keyc({rows:[['10점씩','다 맞히면 100점이에요'],['70점','합격 기준과 같은 점수예요'],['끝나면','틀린 문제의 과로 바로 갈 수 있어요']]})}</div></div>`+foot(['prev','돌아가기'],['next',`${n}번 시험지 시작`,1]);
  $$('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;draw()});$('#prev').onclick=()=>back();$('#next').onclick=()=>exam({part:{k:'t',t:`단원 평가 ${n}번`,list:paper(n)}});fit()};draw()}
function mocks(){color('sky');back=home;app.innerHTML=top_('<h2>모의고사</h2>')+`<div class="scene nostage fitme" style="grid-template-columns:minmax(0,820px);justify-content:center"><div class="talk narrow">${bub('까치','실제 시험처럼 50문제를 70분 안에 풀어요. 중간에 나가도 이어서 풀 수 있고, 채점하면 약한 단원부터 다시 차례를 짜 드려요.','','m_write')}<div class="list" style="grid-template-columns:1fr">${B.mocks.map(m=>{const e=G.mock[m.id];return `<button class="li" data-m="${m.id}"><h3>${esc(m.title)}</h3><span class="st">${e?.run?'이어서 풀기':e?.best!==undefined?`가장 좋은 기록 ${e.best}점`:'아직'}</span><small>${esc(m.sub)}</small></button>`}).join('')}</div></div></div>`+foot(['next','홈으로',1]);
 $$('[data-m]').forEach(b=>b.onclick=()=>mock(b.dataset.m));$('#next').onclick=home;fit()}
async function mock(id,at){let M;try{M=await get(id+'/index')}catch(e){return fail(e,()=>mock(id))}exam({id,list:M.exam,min:M.min},at)}
function exam(cfg,at){color('sky');const mk=cfg?.id,pt=cfg?.part,list=cfg?.list||pt?.list||X.exam,ids=list.map(e=>e.id),st=mk?(G.mock[mk]??={}):null,run=st?(st.run??={A:{},i:0,t:0}):{A:{},i:0,t:0},A=run.A;let i=at??run.i,t1=Date.now(),ask2=0,tm;
 const used=()=>run.t+(Date.now()-t1),lim=mk?cfg.min*6e4:0,left=()=>Math.max(0,lim-used()),keep=()=>{if(st?.run){run.i=i;run.t=used();t1=Date.now();save()}},stop=()=>clearInterval(tm);
 const clock=()=>{const m=Math.ceil(left()/6e4);return m>0?`남은 ${m}분`:'시간 끝'};
 if(mk)tm=setInterval(()=>{const e=$('#tm');if(!e)return stop();e.textContent=clock();if(!left()){keep();stop();over()}},5000);
 const bye=()=>{keep();stop();mk?mocks():home()};back=()=>{if(mk||i===0||ask2)bye();else{ask2=1;$('.top .cnt').textContent='한 번 더 누르면 나가요'}};
 const over=()=>{back=bye;app.innerHTML=top_('<h2>시간이 끝났어요</h2>')+`<div class="scene nostage"><div class="talk">${bub('까치',`70분이 지났어요. ${ids.length}문제 가운데 ${Object.keys(A).length}문제에 답했어요. 여기까지 채점해 볼까요?`,'','m_look')}</div></div>`+foot(['next','채점하기',1]);$('#next').onclick=grade;fit()};
 const go=async()=>{ask2=0;let s;try{s=await get(ids[i])}catch(e){return fail(e,go)}if(ids[i+1])get(ids[i+1]).catch(()=>{});keep();seen(ids[i]);
  app.innerHTML=top_('',0,bar(i+1,ids.length)+(mk?`<button class="tmb" id="all" aria-label="문제 목록 보기"><span id="tm">${clock()}</span></button>`:''))+`<div class="scene exam exam0"><div class="talk">${s.pass?`<div class="pass">${md(s.pass)}</div>`:''}<div class="bub nt" style="flex:none"><p><span class="ty">${esc(s.ty)}</span><b>${md(s.q)}</b></p></div><div class="opts ${s.o.length===2?'ox':''}">${s.o.map((o,j)=>`<button class="opt ${A[i]===j?'sel':''}" data-j="${j}" aria-pressed="${A[i]===j}">${s.o.length===2?o:'①②③④⑤'[j]+' '+md(o)}</button>`).join('')}</div></div></div>`+foot(i?['prev','이전']:null,['next',i+1<ids.length?'다음':mk?'문제 목록':'채점하기',1,!mk&&A[i]===undefined]);
  $$('.opt').forEach(b=>b.onclick=()=>{A[i]=+b.dataset.j;keep();$$('.opt').forEach(z=>{z.classList.toggle('sel',z===b);z.setAttribute('aria-pressed',z===b)});$('#next').disabled=false});
  if(mk)$('#all').onclick=board;if(i)$('#prev').onclick=()=>{i--;go()};$('#next').onclick=()=>{if(i+1<ids.length){i++;go()}else mk?board():grade()};fit()};
 const board=()=>{keep();const n=Object.keys(A).length;app.innerHTML=top_('<h2>문제 목록</h2>',0,`<span class="cnt" id="tm" style="margin-left:auto">${clock()}</span>`)+`<div class="scene nostage"><div class="talk narrow"><p class="ql">${n} / ${ids.length}문제에 답했어요. 빈칸을 누르면 그 문제로 가요.</p><div class="board">${ids.map((_,j)=>`<button data-g="${j}" class="${A[j]!==undefined?'on':''}" aria-label="${j+1}번 ${A[j]!==undefined?'답함':'빈칸'}">${j+1}</button>`).join('')}</div></div></div>`+foot(['prev','이어 풀기'],['next',n<ids.length?`${ids.length-n}문제 비우고 채점`:'채점하기',1]);
  $$('[data-g]').forEach(b=>b.onclick=()=>{i=+b.dataset.g;go()});$('#prev').onclick=()=>{const e=ids.findIndex((_,j)=>A[j]===undefined);if(e>=0)i=e;go()};$('#next').onclick=grade;fit()};
 const grade=async()=>{stop();let all;try{all=await Promise.all(ids.map(get))}catch(e){return fail(e,grade)}const w=[],ty={},su={},bu={};let ok=0;all.forEach((s,j)=>{const v=A[j]===s.a;v?ok++:w.push(j);const add=(o,k)=>{const q=o[k]??=[0,0];q[1]++;if(v)q[0]++};add(ty,s.ty);if(mk){add(su,B.units.find(u=>u.id===s.u).s);add(bu,s.u)}log(ids[j],s.c,v,0,s.u)});
  const mn=Math.max(1,Math.round(used()/6e4)),sc=Math.round(ok/ids.length*100),pass=sc>=70,rows=mk?B.subj.map((n,k)=>[n,su[k]]).filter(v=>v[1]):Object.entries(ty);let tags,wu;
  if(mk){wu=Object.entries(bu).filter(([,[a,b]])=>a/b<.67).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(v=>v[0]);tags=wu.slice(0,4).map(u=>B.units.find(x=>x.id===u).short);delete st.run;st.best=Math.max(st.best||0,sc);st.last=sc;st.weak=wu}
  else{const wl=[...new Set(w.map(j=>all[j].L))];tags=wl.map(x=>L(x).title);if(tags.length>6)tags=[...tags.slice(0,5),`그 밖에 ${tags.length-5}과`];const o=rec(pt?.k),e={ok,n:ids.length,best:Math.max(o?.n===ids.length?o.best:0,ok),weak:wl};pt?.k?S.ex[pt.k]=e:S.exam=e}save();back=home;
  const res=()=>{app.innerHTML=top_('<h2>채점 결과</h2>')+`<div class="scene nostage"><div class="talk narrow"><div class="row" style="align-items:end"><span class="score">${mk||pt?.k==='t'?sc+'점':`${ok} / ${ids.length}`}</span><p style="font-weight:700">${mk?`${ok}문제 맞음, `:''}${mn}분 걸렸어요</p></div>${bub('까치',pass?'합격 기준인 70점을 이 문제들로는 넘었어요. 틀린 문제의 까닭까지 보면 더 단단해져요.':'합격 기준은 70점이에요. 아래 약한 곳부터 다시 보면 가장 빨리 올라요.',pass?'good':'bad',pass?'m_cheer':'m_point')}<div class="gbox" style="padding:9px 13px">${rows.map(([k,[a,b]])=>`<div style="display:grid;grid-template-columns:${mk?'minmax(0,7.4em)':'76px'} 1fr 52px;gap:9px;align-items:center;padding:2px 0"><b style="line-height:1.3">${esc(k)}</b><span class="seg">${Array.from({length:b},(_,q)=>`<i class="${q<a?'g':''}"></i>`).join('')}</span><span class="cnt" style="text-align:right">${a} / ${b}</span></div>`).join('')}</div>${tags.length?`<div class="weak">${tags.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}</div></div>`+foot(['prev',mk&&wu.length?'약한 단원부터':'홈으로'],['next',w.length?`틀린 ${w.length}문제 보기`:'모든 까닭 보기',1]);
  $('#prev').onclick=()=>mk&&wu.length?enter(wu[0]):home();$('#next').onclick=()=>look(w.length?w:ids.map((_,j)=>j),0);fit()};
  const look=(ls,q)=>{const s=all[ls[q]],me=A[ls[q]];seen(ids[ls[q]]);back=res;app.innerHTML=top_('',0,bar(q+1,ls.length))+`<div class="scene exam exam0"><div class="talk">${s.pass?`<div class="pass">${md(s.pass)}</div>`:''}<div class="bub nt" style="flex:none"><p><span class="ty">${esc(s.ty)}</span><b>${md(s.q)}</b></p></div><div class="opts">${me!==s.a?`<button class="opt wrong" disabled>내 답: ${me===undefined?'비움':md(s.o[me])}</button>`:''}<button class="opt right" disabled>정답: ${md(s.o[s.a])}</button></div>${bub('까치',s.r,'','m_point')}</div></div>`+foot(['prev',mk?'이 단원 보기':'이 과 다시 보기'],['next',q+1<ls.length?'다음':'마치기',1]);
   $('#prev').onclick=()=>{if(mk)return enter(s.u);(S.les[s.L]??={}).full=1;lesson(s.L,0)};$('#next').onclick=()=>q+1<ls.length?look(ls,q+1):res();fit()};res()};
 go()}

/* ───── 내 지도 ───── */
function map(){color('mint');back=home;const wk=X.lessons.flatMap(l=>l.concepts).filter(c=>conSt(c)==='b'||conSt(c)==='m');
 app.innerHTML=top_('<h2>내 지도</h2>',0,`<button class="ib" id="set" style="margin-left:auto" aria-label="화면 설정">${svg('gear')}</button>`)+`<div class="scene nostage fitme" style="grid-template-columns:minmax(0,1fr)"><div class="talk" style="width:100%">${bub('까치',wk.length?`지금 가장 먼저 볼 개념은 **${wk[0]}**이에요. 약한 개념만 모아 다시 물어볼게요.`:'꽉 찬 칸은 튼튼, 반만 찬 칸은 조금 더, 빗금은 약한 개념이에요. 문제를 풀수록 지도가 채워져요.','','m_look')}<div class="list ${X.lessons.length>8?'c2':''}">${X.lessons.map(l=>`<button class="li lv" style="--p:${Math.round(l.concepts.reduce((a,c)=>a+({g:1,m:.5}[conSt(c)]||0),0)/l.concepts.length*100)}%" data-l="${l.id}"><h3>${esc(l.title)}</h3><span class="st">${done(l.id)?'✓ 마침':S.les[l.id]?.pos?'하는 중':l.x?'더 보기':'아직'}</span><span class="seg" style="grid-column:1/3" role="img" aria-label="${l.concepts.map(c=>c+' '+ST[conSt(c)]).join(', ')}">${l.concepts.map(c=>`<i class="${conSt(c)}"></i>`).join('')}</span></button>`).join('')}</div></div></div>`+foot(['prev','홈으로'],['next',wk.length?'약한 개념만 다시 묻기':'한 장 정리',1]);
 $('#set').onclick=settings;$('#prev').onclick=home;$$('[data-l]').forEach(b=>b.onclick=()=>lesson(b.dataset.l));
 $('#next').onclick=()=>{if(!wk.length)return sheet(0);const ids=mix(items(X).filter(q=>wk.includes(q.c)).map(q=>q.id)).slice(0,10);quiz(ids,{title:'약한 개념만',c:'peach',each:(id,s,v)=>log(id,s.c,v,1,s.u),end:(ok,cs)=>ends('약한 개념만',ok,ids.length,cs)})};fit()}
function settings(){color('lilac');back=X?map:home;const seg=(k,o)=>`<div class="two">${o.map(([v,t])=>`<button class="opt ${String(G[k])===String(v)?'sel':''}" data-k="${k}" data-v="${v}" style="text-align:center" aria-pressed="${String(G[k])===String(v)}">${t}</button>`).join('')}</div>`;
 app.innerHTML=top_('<h2>화면 설정</h2>')+`<div class="scene nostage"><div class="talk narrow set"><h3>글자 크기</h3>${seg('fs',[[0,'보통'],[1,'크게'],[2,'더 크게']])}<h3>바탕</h3>${seg('bg',[['day','밝게'],['night','어둡게']])}<h3>선생님께</h3><button class="opt" id="tch">수업 차례와 단원 평가 보기</button><h3>처음부터 다시</h3><button class="opt" id="rs">기록 지우고 새로 시작하기</button></div></div>`+foot(['next','돌아가기',1]);
 $$('[data-k]').forEach(b=>b.onclick=()=>{G[b.dataset.k]=b.dataset.k==='fs'?+b.dataset.v:b.dataset.v;save();theme();settings()});$('#tch').onclick=()=>teach();let n=0;$('#rs').onclick=e=>{if(!n++){e.target.textContent='한 번 더 누르면 지금까지의 기록이 모두 지워져요';return}G={...blank(),fs:G.fs,bg:G.bg};if(uid)S=UW(uid);save();home()};$('#next').onclick=()=>back();fit()}

/* ───── 홈 ───── */
function home(){return X?unitHome():bookHome()}
/* 첫 화면의 칸이 좁으면 때만 보인다(곳은 과의 첫 쪽에 나온다) */
const when=l=>{const t=l.time+' '+l.place,w=[...t].reduce((a,c)=>a+(c===' '?3.6:/[0-9:]/.test(c)?7.4:11.7),0);return esc(innerWidth<900&&w>84?l.time:t)};
/* 과가 많은 단원은 여섯 과까지씩 묶고, 더 알아보기는 따로 둔다 */
const pages=()=>{const c=core(),x=X.lessons.filter(l=>l.x),o=[];if(c.length<=8&&!x.length)return[{l:c}];const k=Math.ceil(c.length/6),z=Math.ceil(c.length/k);for(let i=0;i<k;i++){const l=c.slice(i*z,(i+1)*z);o.push({t:k>1?`핵심 ${i*z+1}~${i*z+l.length}`:`핵심 ${l.length}과`,l})}if(x.length)o.push({t:'더 알아보기',l:x});return o};
let pi=0,pu=null;
function unitHome(pgi){color('butter');back=book;const o=order(),nx=o.find(l=>!done(l.id)),pg=pages();if(pgi!==undefined)pi=pgi;else{const i=pg.findIndex(p=>p.l.some(l=>l.id===nx?.id));if(pu!==uid||i>=0)pi=Math.max(0,i)}pu=uid;pi=Math.min(pi,pg.length-1);const d=due().length,dg=Object.keys(S.diag).length;
 const [t,f]=!dg?[`시작 전 진단 ${X.diag.length}문제`,diag]:d?[`오늘의 복습 ${Math.min(d,10)}문제`,review]:nx?[`${S.les[nx.id]?.pos?'이어서':'다음'}: ${esc(nx.title)}`,()=>lesson(nx.id)]:S.exam?[packs().some(p=>!rec(p.k))?'도전 문제 풀기':'실전 문제 다시 풀기',examIntro]:['실전 문제 풀기',examIntro];
 const badge=l=>done(l.id)?'✓ 마침':S.les[l.id]?.pos?'하는 중':!dg?`예상 ${l.min}분`:S.diag[l.id]===true?'확인만':'처음부터';
 app.innerHTML=`<div class="home"><div class="hero"><div><button class="crumb" data-back>${svg('back',2.8)}전체 단원<span>${X.n}단원</span></button><h1>${esc(X.hero).replace('\n',' <br>')}</h1></div><img src="a/m_fly.webp" alt=""></div>
 <div class="dw">${pg.length>1?`<div class="pgs" role="tablist" aria-label="과 묶음">${pg.map((p,i)=>`<button role="tab" aria-selected="${i===pi}" data-pg="${i}">${p.t}</button>`).join('')}</div>`:''}<div class="days k${pg[pi].l.length}">${pg[pi].l.map(l=>`<button class="day ${dg&&nx?.id===l.id?'next':''}" data-l="${l.id}">${l.imp===3?'<i class="must">꼭</i>':''}<img src="a/t_${l.thumb}.webp" alt=""><div><time>${when(l)}</time><strong ${l.title.length>10?'class="lt"':''}>${esc(l.title)}</strong><em>${badge(l)}</em></div></button>`).join('')}</div></div>
 ${foot(['go',t,1])}</div><nav class="tabs" aria-label="다른 연습">${[['talk','역할 연습'],['exam','실전 문제'],['again','복습'],['map','내 지도']].map(([k,n])=>`<button data-t="${k}">${svg(k,2)}${n}${k==='again'&&d?`<i>${Math.min(d,99)}</i>`:''}</button>`).join('')}</nav>`;
 if(innerWidth>=900)$('.home').append($('.tabs'));
 $('#go').onclick=f;$$('[data-pg]').forEach(b=>b.onclick=()=>{unitHome(+b.dataset.pg);$(`[data-pg="${pi}"]`).focus({preventScroll:true})});$$('[data-l]').forEach(b=>b.onclick=()=>lesson(b.dataset.l));$$('[data-t]').forEach(b=>b.onclick=()=>({talk:roles,exam:examIntro,again:review,map})[b.dataset.t]())}

/* ───── 오늘의 5분: 복습할 것과 약한 개념에서 다섯 문제. 쉬어도 아무것도 잃지 않는다 ───── */
const T0=()=>G.day?.d===day()&&G.day.ids.every(k=>here(k)||SI?.some(v=>v.id===k))?G.day:null;
const weakList=()=>B.units.map(u=>{const o=U(u.id),n={g:0,m:0,b:0};Object.keys(o.con).forEach(c=>{const k=conSt(c,o);if(n[k]!==undefined)n[k]++});return{u,n,o}});
const pick5=async()=>{const out=[],add=a=>a.forEach(k=>{if(out.length<5&&!out.includes(k))out.push(k)}),d=due().sort((a,b)=>G.rev[a].d<G.rev[b].d?-1:1),st=weakList(),old=T0()?.ids||[],fresh=a=>a.filter(k=>!old.includes(k));
 add(mix(d.slice(0,8)).slice(0,3));
 for(const v of st.filter(v=>v.n.b+v.n.m).sort((a,b)=>b.n.b-a.n.b||b.n.m-a.n.m).slice(0,3)){const x=await get(v.u.id+'/index');add(fresh(mix(items(x).filter(q=>'bm'.includes(conSt(q.c,v.o))).map(q=>q.id))).slice(0,2))}
 add(d);const un=uOrder().filter(u=>G.probe[u.id]===undefined&&!uDone(u.id)),one=B.subj.map((_,k)=>un.find(u=>u.s===k)).filter(Boolean);add([...one,...un].map(u=>u.id+'/P'));
 for(const v of shuf(st.filter(v=>v.n.g)).slice(0,3)){if(out.length>4)break;const x=await get(v.u.id+'/index');add(fresh(mix(items(x).filter(q=>v.o.con[q.c]).map(q=>q.id))))}
 if(out.length<5){const x=await get(uOrder()[0].id+'/index');add(shuf(x.exam.map(q=>q.id)))}return out};
async function today(more){color('butter');back=home;let t=T0();if(t?.done&&!more)return todayEnd();
 if(!t||more){let ids;try{ids=await pick5()}catch(e){return fail(e,()=>today(more))}t=G.day={d:day(),ids,r:{},c:{}};save()}
 const n=Object.keys(t.r).length,rv=t.ids.filter(k=>G.rev[k]&&!t.r[k]).length;if(n>=t.ids.length){t.done=1;save();return todayEnd()}
 quiz(t.ids,{title:'오늘의 5분',at:n,had:Object.values(t.r).filter(Boolean).length,c:'butter',head:n?'':`<div class="scene nostage"><div class="talk">${bub('까치',rv?'오늘은 다섯 문제만 함께해요. 다시 만날 때가 된 것과 아직 말랑한 개념에서 골랐어요. 쉬고 싶은 날은 그냥 지나가도 좋아요.':'오늘은 다섯 문제만 함께해요. 과목마다 하나씩 골랐어요. 모르면 ‘잘 모르겠어요’를 눌러도 좋고, 쉬고 싶은 날은 그냥 지나가도 좋아요.','','m_hi')}<div class="gbox"><b class="gt">오늘 고른 다섯 문제</b><ol class="pk">${t.ids.map(k=>{const u=B.units.find(v=>v.id===k.split('/')[0]);return `<li><b>${u?u.n+'단원':'모의고사'}</b><span>${u?esc(u.short):''}</span><small>${G.rev[k]?.d<=day()?'복습':k.endsWith('/P')?'처음':'약한 개념'}</small></li>`}).join('')}</ol></div></div></div>`,
  each:(id,s,v)=>{const u=id.split('/')[0];if(id.endsWith('/P')){G.probe[u]=v;const o=UW(u);(o.con[s.c]??=[]).push(v?1:0)}else log(id,s.c,v,1,s.u);t.r[id]=v;t.c[id]=s.c;save()},end:()=>{t.done=1;save();todayEnd()}})}
function todayEnd(){color('butter');back=home;const t=T0(),ks=t.ids.filter(k=>t.r[k]!==undefined),ok=ks.filter(k=>t.r[k]).length,d=due().length;
 app.innerHTML=top_('<h2>오늘의 5분</h2>')+`<div class="scene nostage"><div class="talk">${bub('까치',`오늘 몫을 마쳤어요. ${ks.length}문제 가운데 **${ok}문제**를 한 번에 맞혔어요. ${ok<ks.length?'다시 볼 개념은 내일 또 물어볼게요.':'모두 단단해지고 있어요.'}${d?' 남은 복습은 다음에 해도 괜찮아요.':''}`,'good','m_cheer')}<div class="gbox"><b class="gt">오늘 만난 개념</b>${got(ks.map(k=>[t.c[k],t.r[k]]))}<p class="gp">✓ 한 번에 맞힘  ↺ 다시 물어볼 것</p></div></div></div>`+foot(['prev','다섯 문제 더'],['next','홈으로',1]);
 $('#prev').onclick=()=>today(1);$('#next').onclick=home;fit()}

/* ───── 한 장면 도전: 손님 장면 하나에 답하면 바로 반응한다 ───── */
let SI=null;const sceneList=async()=>SI??=(await get('s1/index')).list;
/* 아직 안 본 장면부터. 배우는 단원과 약한 개념의 장면을 먼저, 같은 단원이 이어지지 않게 */
const nextScene=()=>{if(!SI)return null;const g=G.sc,lu=SI.find(v=>v.id===g.last)?.u,w=v=>{const o=U(v.u),k=conSt(v.c,o),e=g[v.id];return (e?-100*e.n+(e.ok?0:20):0)+('bm'.includes(k)?6:0)+(v.u===G.last?4:0)+(weakU(v.u)?3:0)+(Object.keys(o.con).length?1:0)+(SI.some(z=>z!==v&&z.u===v.u&&!g[z.id])?1.5:0)-(v.u===lu?20:0)-(v.id===g.last?200:0)};return SI.reduce((a,v)=>w(v)>w(a)?v:a)};
async function scene(id){color('peach');back=home;let s;try{await sceneList();id??=nextScene().id;s=await get(id)}catch(e){return fail(e,()=>scene(id))}seen(id);
 let left=shuf(s.o),first=true;const u=B.units.find(v=>v.id===s.u),P=(t,c)=>bub(s.who,t,c,s.face);
 const frame=(h,f)=>{app.innerHTML=top_('<h2>한 장면 도전</h2>')+`<div class="scene nostage"><div class="talk">${h}</div></div>`+f;fit()};
 const draw=h=>{frame(h+`<div class="opts">${left.map((o,j)=>`<button class="opt" data-j="${j}">${md(o[0])}</button>`).join('')}</div>`,foot(['next','한 장면 더',1,1]));
  $$('.opt').forEach(b=>b.onclick=()=>{const o=left[b.dataset.j],ok=o[2]===2,me=`<div class="mine pop">${md(o[0])}</div>`;
   if(first){first=false;const e=G.sc[id]??={n:0};e.n++;e.ok=ok?1:0;G.sc.last=id;const q=s.u===uid?S:UW(s.u);(q.con[s.c]??=[]).push(ok?1:0);q.con[s.c]=q.con[s.c].slice(-4);save()}say(o[1]+' '+o[3]);
   if(!ok){left=left.filter(z=>z!==o);return draw(`<p class="ql">${esc(s.q)}</p>`+me+P(o[1],'bad')+bub('까치',o[3],'','m_look'))}
   frame(me+P(o[1],'good')+bub('까치',o[3],'','m_cheer')+`<button class="go2" id="see">${u.n}단원에서 더 배우기: ${esc(s.c)}${svg('back',2.8)}</button>`,foot(['prev','홈으로'],['next','한 장면 더',1]));
   $('#prev').onclick=home;$('#next').onclick=()=>scene();$('#see').onclick=()=>enter(s.u).then(()=>X&&lesson(s.L));$('#next').focus({preventScroll:true})})};
 draw(`<div class="row sitr">${pic(s.art.split('@')[0])}<div><b class="gt">${esc(s.w)}</b><p class="sit">${esc(s.s)}</p></div></div>`+P(s.p)+`<p class="ql">${esc(s.q)}</p>`)}

/* ───── 단원 도장 ───── */
const stamp=(u,cls='')=>`<svg class="stp ${cls}" viewBox="0 0 120 120" role="img" aria-label="${u.n}단원 마침 도장"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="60" r="45" fill="none" stroke="currentColor" stroke-width="2"/>${cls?`<text x="60" y="44" text-anchor="middle" font-size="17">${u.n}단원</text><text x="60" y="73" text-anchor="middle" font-size="30">마침</text>`:'<text x="60" y="64" text-anchor="middle" font-size="35">마침</text>'}<path d="M46 86l9 8 19-17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function stampView(id){color('mint');back=home;const u=unit(id),n=B.units.filter(v=>uDone(v.id)).length,w=X.lessons.flatMap(l=>l.concepts).filter(c=>'bm'.includes(conSt(c)));
 app.innerHTML=top_(`<h2>${esc(u.title)}</h2>`)+`<div class="scene nostage"><div class="talk"><div class="stpbox">${stamp(u,'big')}</div>${bub('까치',`${u.n}단원의 핵심 ${core().length}과를 모두 마쳤어요! 전체 지도에 도장을 찍어 두었어요. ${n<B.units.length?`지금까지 모은 도장은 **${n}개**예요.`:'==열일곱 단원의 도장을 모두 모았어요!=='}`,'good','m_cheer')}${w.length?`<p class="ql">조금 더 볼 개념</p><div class="weak">${w.slice(0,5).map(c=>`<span>${esc(c)}</span>`).join('')}</div>`:''}</div></div>`+foot(['prev','지도 보기'],['next','실전 문제로',1]);
 $('#prev').onclick=()=>{book();bookMap()};$('#next').onclick=examIntro;fit()}
/* 첫 화면의 두 단추 */
const strip=()=>{const t=T0(),n=t?Object.keys(t.r).length:0,k=t?.ids.length||5,d=due().length,a=t?.done?'✓ 마쳤어요':n?`${k-n}문제 남음`:d?'복습부터':'다섯 문제만',f=nextScene()?.face||'lady_f';
 return `<div class="today"><button class="tq" id="t5"><img src="a/m_write.webp" alt=""><span><b>오늘의 5분</b><small>${a}</small><i class="pips" aria-hidden="true">${Array.from({length:k},(_,i)=>`<u class="${t&&i<n?'on':''}"></u>`).join('')}</i></span></button><button class="tq" id="t1"><img class="rf" src="a/${f}.webp" alt=""><span><b>한 장면 도전</b><small>이 손님, 어떻게?</small></span></button></div>`};

/* ───── 책 전체: 단원 고르기, 맞춤 찾기, 전체 지도 ───── */
let tab=null;const unit=id=>B.units.find(u=>u.id===id),nDone=id=>{const o=U(id).les;return unit(id).ls.filter(v=>!v[3]&&o[v[0]]?.done).length},uDone=id=>nDone(id)>=unit(id).L;
const weakU=id=>G.probe[id]===false||B.mocks.some(m=>G.mock[m.id]?.weak?.includes(id));
const uOrder=()=>[...B.units].sort((a,b)=>(weakU(b.id)?1:0)-(weakU(a.id)?1:0));
async function enter(id){let x;try{x=await get(id+'/index')}catch(e){return fail(e,()=>enter(id))}X=x;uid=id;S=UW(id);G.last=id;save();unitHome()}
function book(){X=null;uid=null;S=blankU();bookHome()}
function bookHome(){color('butter');back=()=>{};const pr=Object.keys(G.probe).length,d=due().length,o=uOrder(),cur=G.last&&here(G.last)&&!uDone(G.last)&&(nDone(G.last)||Object.keys(U(G.last).diag).length)?unit(G.last):null,nx=cur||o.find(u=>!uDone(u.id));
 tab??=(nx||B.units[0]).s;const [t,f]=pr<B.units.length&&!cur?[pr?`단원 찾기 이어 하기`:'내게 맞는 단원 찾기',probe]:nx?[`${cur?'이어서':'다음'}: ${nx.n}단원 ${esc(nx.short)}`,()=>enter(nx.id)]:['모의고사 풀기',mocks];
 const all=B.units.filter(u=>uDone(u.id)).length,badge=u=>uDone(u.id)?'✓ 마침':nDone(u.id)?`${nDone(u.id)} / ${u.L}과`:weakU(u.id)?'먼저 보기':`${u.L}과`;
 app.innerHTML=`<div class="home bk"><div class="hero"><div><a class="crumb site" href="../index.html">${svg('back',2.8)}홈페이지</a><small>SMAT 모듈 A${all?`  ${B.units.length}단원 가운데 ${all}단원 마침`:'  비즈니스 커뮤니케이션'}</small><h1>말과 태도가 <br>실력이 되는 책</h1></div><img src="a/m_fly.webp" alt=""></div>
 ${strip()}<div class="pane"><div class="subj" role="tablist" aria-label="과목">${B.subj.map((n,i)=>`<button role="tab" aria-selected="${tab===i}" data-s="${i}">${esc(B.sshort[i])}</button>`).join('')}</div><div class="units n${B.units.filter(u=>u.s===tab).length}">${B.units.filter(u=>u.s===tab).map(u=>`<button class="day unit ${nx?.id===u.id&&(pr||cur)?'next':''}" data-u="${u.id}"><img src="a/t_${u.thumb}.webp" alt="">${uDone(u.id)?stamp(u):''}<div><time>${u.n}단원</time><strong>${esc(u.title)}</strong><em>${badge(u)}</em></div></button>`).join('')}</div></div>
 ${foot(['fast',G.fast?left()>0?`시험까지 ${left()}일`:'시험 먼저':'시험 먼저'],['go',t,1])}</div><nav class="tabs" aria-label="다른 연습">${[['again','복습'],['exam','모의고사'],['map','전체 지도'],['gear','화면 설정']].map(([k,n])=>`<button data-t="${k}">${svg(k,2)}${n}${k==='again'&&d?`<i>${Math.min(d,99)}</i>`:''}</button>`).join('')}</nav>`;
 if(innerWidth>=900)$('.home').append($('.tabs'));
 $('#go').onclick=f;$('#fast').onclick=()=>fast();$('#t5').onclick=()=>today();$('#t1').onclick=()=>scene();$$('[data-u]').forEach(b=>b.onclick=()=>enter(b.dataset.u));$$('[data-s]').forEach(b=>b.onclick=()=>{tab=+b.dataset.s;bookHome();$(`[data-s="${tab}"]`).focus({preventScroll:true})});$$('[data-t]').forEach(b=>b.onclick=()=>({again:review,exam:mocks,map:bookMap,gear:settings})[b.dataset.t]())}
/* ───── 시험 먼저: 남은 날에 맞춰 중요도와 진단 결과로 차례를 짠다. 과목마다 문항 수가 같아 과목을 돌아가며 고른다 ───── */
const left=()=>G.fast?Math.max(0,Math.round((new Date(G.fast.end+'T00:00')-new Date(day()+'T00:00'))/864e5)):0;
const fastAll=()=>{const g=B.subj.map(()=>[]);for(const u of B.units){const o=U(u.id);for(const [id,t,imp,x] of u.ls)if(!x)g[u.s].push({u,id,t,imp,done:!!o.les[id]?.done,w:imp*10+(weakU(u.id)?6:0)+(o.diag[id]===false?5:o.diag[id]===true?-15:0)+(G.probe[u.id]===true?-4:0)})}
 g.forEach(a=>a.sort((a,b)=>b.w-a.w||a.u.n-b.u.n));const out=[];for(let i=0;g.some(a=>a[i]);i++)for(const a of g)if(a[i])out.push(a[i]);return out.sort((a,b)=>b.imp-a.imp||0)};
const fastPlan=d=>{const all=fastAll(),need=d>=14?1:3,ls=all.filter(v=>v.imp>=need),rest=ls.filter(v=>!v.done),per=Math.max(1,Math.ceil(rest.length/Math.max(1,d-1)));return{all:ls,rest,per,ok:ls.length-rest.length}};
function fast(edit){color('peach');back=home;const d=left();if(!G.fast||edit||d<=0){let n=G.fast&&d>0?d:7;const over=G.fast&&d<=0&&!edit;const draw=()=>{const p=fastPlan(n);app.innerHTML=top_('<h2>시험 먼저</h2>')+`<div class="scene nostage fitme one"><div class="talk narrow">${bub('까치',over?'정해 둔 시험 날이 지났어요. 다시 볼 날이 있으면 남은 날을 골라 주세요. 지금까지 배운 기록은 그대로예요.':'시험까지 며칠 남았어요? 자주 묻는 과와 내가 약한 과부터 차례를 짜 드려요.','','m_look')}<div class="gbox"><b class="gt">시험까지 남은 날</b><div class="nums">${[3,7,14,30].map(v=>`<button class="opt ${v===n?'sel':''}" data-n="${v}" aria-pressed="${v===n}">${v}일</button>`).join('')}</div><div class="stepr"><button class="opt" data-d="-1" aria-label="하루 줄이기">−</button><b>${n}일 뒤</b><button class="opt" data-d="1" aria-label="하루 늘리기">+</button></div></div>${keyc({rows:[['배울 과',`${n>=14?'핵심':'꼭 볼'} ${p.all.length}과${p.ok?`, ${p.ok}과 마침`:''}`],['하루에',p.rest.length?`${p.per}과, ${p.per*7}분쯤`:'복습과 모의고사'],['마지막 날','모의고사와 한 장 정리']],...(p.per>12?{x:'하루 몫이 많아요. 앞에서부터 하는 만큼만 해도 좋아요.'}:{})})}</div></div>`+foot(['prev','홈으로'],['next','이 차례로 시작',1]);
   $$('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;draw()});$$('[data-d]').forEach(b=>b.onclick=()=>{n=Math.min(90,Math.max(1,n+ +b.dataset.d));draw()});$('#prev').onclick=home;$('#next').onclick=()=>{G.fast={end:day(n),s:day()};save();fast()};fit()};return draw()}
 const p=fastPlan(d),mk=B.mocks.find(m=>G.mock[m.id]?.best===undefined),mn=B.mocks.filter(m=>G.mock[m.id]?.best!==undefined).length,share=p.ok/p.all.length,due_=mk&&(d<=1||!p.rest.length||share>=(mn+1)/(B.mocks.length+1)),ls=p.rest.slice(0,due_?4:5);
 app.innerHTML=top_('<h2>시험 먼저</h2>',0,`<span class="cnt" style="margin-left:auto">시험까지 ${d}일</span>`)+`<div class="scene nostage fitme one"><div class="talk narrow">${bub('까치',p.rest.length?`오늘은 **${Math.min(p.per,p.rest.length)}과**쯤 하면 시험 전까지 다 볼 수 있어요. 못 한 날이 있어도 남은 날에 맞춰 다시 짜 드려요.`:'정해 둔 과를 모두 마쳤어요! 남은 날은 모의고사와 복습으로 다져요.',p.rest.length?'':'good',p.rest.length?'m_point':'m_cheer')}<div class="gbox pgb"><b class="gt">배운 과 ${p.ok} / ${p.all.length}</b><div class="bar"><i style="width:${share*100}%"></i></div></div><div class="list c1">${due_?`<button class="li hot" data-m="${mk.id}"><h3>${esc(mk.title)}</h3><span class="st">지금 풀 때</span></button>`:''}${ls.map(v=>`<button class="li" data-u="${v.u.id}" data-l="${v.id}"><h3>${esc(v.t)}</h3><span class="st">${v.u.n}단원${v.imp===3?' 꼭':''}</span></button>`).join('')}</div></div></div>`+foot(['prev','날짜 바꾸기'],['next',p.rest.length?'첫 과 시작하기':mk?'모의고사 풀기':'복습하기',1]);
 const go=(u,l)=>enter(u).then(()=>X&&lesson(l));$$('[data-l]').forEach(b=>b.onclick=()=>go(b.dataset.u,b.dataset.l));$$('[data-m]').forEach(b=>b.onclick=()=>mock(b.dataset.m));$('#prev').onclick=()=>fast(1);$('#next').onclick=()=>p.rest.length?go(p.rest[0].u.id,p.rest[0].id):mk?mock(mk.id):review();fit()}

/* ───── 선생님께: 50분 차시 나누기. 두 과를 한 차시로 묶고, 끝 차시는 역할 연습과 단원 평가 ───── */
const periods=x=>{const c=x.lessons.filter(l=>!l.x),o=[];for(let i=0;i<c.length;i+=2)o.push(c.slice(i,i+2));if(o.length>1&&o.at(-1).length===1&&o.at(-2).length===2&&c.length>3){const a=o.pop();o.push(a)}return o};
function teach(){color('mint');back=settings;app.innerHTML=top_('<h2>수업에 쓰기</h2>')+`<div class="scene nostage fitme one"><div class="talk">${bub('까치','단원을 고르면 50분씩 나눈 수업 차례가 나와요. 끝 차시에는 같은 시험지로 단원 평가를 해요.','','m_read')}<div class="tiles tc">${B.units.map(u=>`<button class="tile" data-u="${u.id}"><b>${u.n}</b><span>${esc(u.short)}</span><small>${Math.ceil(u.L/2)+1}차시</small></button>`).join('')}</div></div></div>`+foot(['next','돌아가기',1]);$$('[data-u]').forEach(b=>b.onclick=()=>enter(b.dataset.u).then(()=>X&&teachU()));$('#next').onclick=()=>settings();fit()}
function teachU(){color('mint');back=()=>{book();teach()};const ps=periods(X);app.innerHTML=top_(`<h2>${X.n}단원 수업 차례</h2>`)+`<div class="scene nostage fitme one"><div class="talk narrow"><div class="list c1">${ps.map((p,i)=>`<button class="li" data-i="${i}"><h3>${i+1}차시</h3><span class="st">50분</span><small>${p.map(l=>esc(l.title)).join(' / ')}</small></button>`).join('')}<button class="li" data-i="${ps.length}"><h3>${ps.length+1}차시</h3><span class="st">50분</span><small>역할 연습 / 단원 평가</small></button></div></div></div>`+foot(['next','다른 단원',1]);$$('[data-i]').forEach(b=>b.onclick=()=>teachP(+b.dataset.i));$('#next').onclick=()=>back();fit()}
async function teachP(i){color('mint');back=teachU;const p=periods(X)[i];let rows,g=[];if(p){try{g=(await Promise.all(p.map(l=>get(l.steps[0].id)))).map(v=>v.goal)}catch(e){return fail(e,()=>teachP(i))}
  rows=p.length>1?[['열기 5분','지난 시간 복습 두세 문제'],['배우기 13분',p[0].title],['말해 보기 7분',`짝에게 ‘${p[0].concepts[0]}’ 설명하기`],['배우기 13분',p[1].title],['견주기 8분','고른 답이 갈린 물음의 까닭 나누기'],['닫기 4분','가리고 떠올리기 함께 하기']]:[['열기 5분','지난 시간 복습 두세 문제'],['배우기 15분',p[0].title],['말해 보기 10분',`짝에게 ‘${p[0].concepts[0]}’ 설명하기`],['풀기 15분','실전 기본 문제에서 이 과의 문제'],['닫기 5분','가리고 떠올리기 함께 하기']]}
 else rows=[['역할 연습 20분',X.roles.map(r=>r.title).join(', ')],['단원 평가 15분','모두 같은 시험지 번호로 열 문제'],['함께 풀이 10분','많이 틀린 문제의 까닭 나누기'],['닫기 5분','한 장 정리로 마무리']];
 app.innerHTML=top_(`<h2>${X.n}단원 ${i+1}차시</h2>`)+`<div class="scene nostage fitme one"><div class="talk narrow">${g.length?`<div class="gbox"><b class="gt">이 시간의 목표</b><ul>${g.flatMap(v=>v.slice(0,2)).map(v=>`<li>${svg('ok',3)}<span>${esc(v)}</span></li>`).join('')}</ul></div>`:bub('까치','단원을 마무리하는 시간이에요. 역할을 바꿔 가며 말해 보고, 시험지로 확인해요.','','m_cheer')}${keyc({rows})}</div></div>`+foot(['prev',p?.[1]?'둘째 과 열기':p?'차례로':'역할 연습'],['next',p?'첫 과 열기':'단원 평가 열기',1]);
 $('#prev').onclick=()=>p?.[1]?lesson(p[1].id,0):p?teachU():roles();$('#next').onclick=()=>p?lesson(p[0].id,0):unitTest(teachU);fit()}
const probe=()=>{const no=B.units.filter(u=>G.probe[u.id]===undefined),ls=no.length?no:B.units;return quiz(ls.map(u=>u.id+'/P'),{title:'내게 맞는 단원 찾기',c:'sky',head:`<div class="scene nostage"><div class="talk">${bub('까치',`단원마다 한 문제씩, ${ls.length<B.units.length?'남은':'모두'} ${ls.length}문제예요. 틀린 단원부터 배우도록 차례를 짜 드려요. 처음부터 차례대로 배우고 싶으면 뒤로 가서 1단원을 눌러도 좋아요.`,'','m_look')}${keyc({rows:[['맞히면','그 단원은 뒤로 미뤄요'],['틀리면','그 단원부터 먼저 배워요'],['중간에 나가도','남은 문제부터 이어서 해요']]})}</div></div>`,each:(id,s,v)=>{const u=id.split('/')[0];G.probe[u]=v;const o=UW(u);(o.con[s.c]??=[]).push(v?1:0);save()},end:probed})};
function probed(){color('sky');back=home;const o=uOrder(),w=o.filter(u=>weakU(u.id)),ls=(w.length?w:o).slice(0,5);tab=null;
 app.innerHTML=top_('<h2>나에게 맞춘 차례</h2>')+`<div class="scene nostage fitme plan"><div class="talk">${bub('까치',w.length?`먼저 볼 단원이 ${w.length}개예요. ${w.length>5?'앞의 다섯 단원부터 시작해요.':'이 차례로 시작해요.'} 아는 단원은 들어가서 확인 문제로 빠르게 지나가요.`:'모두 맞혔어요! 1단원부터 확인 문제로 빠르게 지나가요.','good','m_point')}<div class="list">${ls.map((u,i)=>`<button class="li" data-u="${u.id}"><h3>${i+1}. ${esc(u.title)}</h3><span class="st">${u.n}단원</span></button>`).join('')}</div></div></div>`+foot(['prev','홈으로'],['next','첫 단원 시작하기',1]);
 $$('[data-u]').forEach(b=>b.onclick=()=>enter(b.dataset.u));$('#prev').onclick=home;$('#next').onclick=()=>enter(ls[0].id);fit()}
function bookMap(){color('mint');back=home;const st=weakList(),sn=B.units.filter(u=>uDone(u.id)).length,wk=st.filter(v=>v.n.b+v.n.m).sort((a,b)=>b.n.b-a.n.b||b.n.m-a.n.m);
 app.innerHTML=top_('<h2>전체 지도</h2>')+`<div class="scene nostage fitme" style="grid-template-columns:minmax(0,1fr)"><div class="talk" style="width:100%">${bub('까치',wk.length?`약한 개념이 가장 많은 단원은 **${esc(wk[0].u.title)}**이에요. 여러 단원의 약한 개념만 모아 다시 물어볼게요.${sn?` 도장은 ${sn}개 모았어요.`:''}`:sn?`도장을 ${sn}개 모았어요. 약한 개념이 하나도 없어요. 익힌 만큼 칸이 초록으로 차올라요.`:'익힌 만큼 칸이 초록으로 차오르고, 단원을 마치면 도장이 찍혀요. 꽉 찬 칸은 튼튼, 반만 찬 칸은 조금 더, 빗금은 약한 개념이에요.','','m_look')}<div class="tiles">${st.map(({u,n})=>{const x=Math.max(0,u.C-n.g-n.m-n.b);return `<button class="tile ${uDone(u.id)?'sealed':''}" style="--p:${Math.round((n.g+n.m*.5)/u.C*100)}%" data-u="${u.id}" aria-label="${u.n}단원 ${esc(u.title)}${uDone(u.id)?', 마침 도장 받음':''}, 튼튼 ${n.g}, 조금 더 ${n.m}, 약함 ${n.b}, 아직 ${x}"><b>${u.n}</b><span>${esc(u.short)}</span><span class="seg" style="grid-auto-flow:initial;grid-template-columns:${[n.g,n.m,n.b,x].filter(Boolean).map(v=>v+'fr').join(' ')}">${[['g',n.g],['m',n.m],['b',n.b],['x',x]].filter(v=>v[1]).map(v=>`<i class="${v[0]}"></i>`).join('')}</span></button>`}).join('')}</div></div></div>`+foot(['prev','홈으로'],['next',wk.length?'약한 개념만 다시 묻기':'단원 고르기',1]);
 $$('[data-u]').forEach(b=>b.onclick=()=>enter(b.dataset.u).then(()=>X&&map()));$('#prev').onclick=home;
 $('#next').onclick=async()=>{if(!wk.length)return home();let ids=[];try{for(const v of wk.slice(0,5)){const x=await get(v.u.id+'/index');ids.push(...items(x).filter(q=>'bm'.includes(conSt(q.c,v.o))).map(q=>q.id))}}catch(e){return fail(e,bookMap)}ids=mix(ids).slice(0,10);if(!ids.length)return home();quiz(ids,{title:'약한 개념만',c:'peach',each:(id,s,v)=>log(id,s.c,v,1,s.u),end:(ok,cs)=>ends('약한 개념만',ok,ids.length,cs)})};fit()}

/* 통째로 가져가는 길 막기: 인쇄, 저장, 복사, 끌기, 오른쪽 단추 */
for(const e of ['contextmenu','copy','cut','dragstart'])document.addEventListener(e,v=>{if(!v.target.closest?.('textarea'))v.preventDefault()});
document.addEventListener('selectstart',v=>{const t=v.target.nodeType===1?v.target:v.target.parentElement;if(!t?.closest('textarea'))v.preventDefault()});
addEventListener('keydown',v=>{if((v.ctrlKey||v.metaKey)&&'psu'.includes(v.key.toLowerCase()))v.preventDefault()});
let TEST=0;try{TEST=localStorage.getItem('smatA.test')}catch{}if(TEST)window.SMATtest={S:()=>S,G:()=>G,X:()=>X,B:()=>B,enter,book,bookHome,probe,probed,bookMap,mocks,mock,lesson,home,map,roles,role,review,exam,examIntro,diag,plan,sheet,settings,fit,log,today,todayEnd,scene,pick5,stampView,nextScene,fast,teach,teachU,teachP,unitTest,unitHome,paper,packs,fastPlan};
window.SMAT?.hook?.({enter,book,lesson,role,scene,sheet,exam,mock,quiz,home,settings,fit,theme,blank,G:()=>G,X:()=>X,put:g=>{G=g;save();theme()}});
theme();const boot=()=>get('book').then(async x=>{B=x;try{await sceneList()}catch{}bookHome()}).catch(e=>fail(e,boot));boot();
}
