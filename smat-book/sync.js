/* 새 교재의 진도를 같은 개인용 코드로 연 기기끼리 잇습니다. 교재 화면(app.js)은 이 기기에 저장하던 그대로이고, 여기서 그 기록을 읽어 서버와 맞춥니다.
   base: 지난번에 서버와 맞춘 이 기기의 기록. 그 뒤로 이 기기와 서버에서 각각 달라진 것을 가려 둘 다 살립니다.
   연결이 끊기면 이 기기에만 쌓이고, 다시 이어지면 합칩니다. */
window.SMATsync=(()=>{
const K='smatA.v2',M='smatA.sync',OB=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const eq=(a,b)=>{if(a===b)return true;if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>eq(v,b[i]));if(!OB(a)||!OB(b))return (a??null)===(b??null);return [...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>eq(a[k],b[k]))};
/* 화면 설정(글자 크기, 바탕)은 기기마다 둡니다 */
const cut=g=>{const{fs,bg,...o}=g||{};return o};
const added=(a,b)=>{a=a||[];b=b||[];for(let k=Math.min(a.length,b.length);k>=0;k--)if(eq(b.slice(b.length-k),a.slice(0,k)))return a.slice(k);return a};
const max=(a,b)=>a===undefined?b:b===undefined?a:Math.max(a,b),has=v=>v!==undefined&&v!==null;
/* 두 기기에서 같은 것이 서로 다르게 바뀌었을 때 */
const both=(p,b,l,r)=>{const k=p[0],s=p[0]==='u'?p[2]:'';
 if(k==='rev')return l.d<=r.d?l:r;                                   // 더 일찍 다시 묻는 쪽
 if(k==='probe'||s==='diag')return l&&r;                             // 한쪽이라도 틀렸으면 처음부터 배우기
 if(s==='con'){const x=added(l,b),y=added(r,b),z=x.at(-1)?[...x,...y]:[...y,...x];return [...(b||[]),...z].slice(-4)} // 두 기기의 답을 모두 남김
 if(s==='les'){const done=l.done||r.done;return{...r,...l,pos:done?0:Math.max(l.pos||0,r.pos||0),...(done?{done:1}:{}),...(l.full||r.full?{full:1}:{})}}
 if(s==='role')return Math.max(l,r);
 if(s==='exam'||s==='ex')return l.n===r.n?{...l,best:max(l.best,r.best)}:l.n>r.n?l:r; // 실전 문제, 유형별 점수, 단원 평가
 if(k==='fast')return l.s>=r.s?l:r;                                 // 나중에 정한 시험 날
 if(s==='st')return l<r?l:r;
 if(k==='mock'){const n=q=>q?Object.keys(q.A||{}).length:-1,run=!r.run||n(l.run)>n(r.run)||n(l.run)===n(r.run)&&l.run.t>=r.run.t?l.run:r.run,o={...r,...l};delete o.run;if(run)o.run=run;const m=max(l.best,r.best);if(m!==undefined)o.best=m;return o}
 if(k==='day')return l.d!==r.d?(l.d>r.d?l:r):Object.keys(l.r||{}).length>=Object.keys(r.r||{}).length?l:r;
 if(k==='sc'&&OB(l)){const n=b?.n||0;return{...l,n:Math.max(l.n,r.n,l.n+r.n-n)}}
 return l};
const leaf=p=>p[0]==='fast'||['rev','mock','day','sc','probe'].includes(p[0])?p.length>=(p[0]==='day'?1:2):p[0]==='u'&&p.length>=(['exam','st'].includes(p[2])?3:4);
const m3=(b,l,r,p=[])=>{if(eq(l,r))return l;if(eq(l,b))return r;if(eq(r,b))return l;if(!has(l))return r;if(!has(r))return l;
 if(!leaf(p)&&OB(l)&&OB(r)){const o={};for(const k of new Set([...Object.keys(r),...Object.keys(l)])){const v=m3(OB(b)?b[k]:undefined,l[k],r[k],[...p,k]);if(v!==undefined)o[k]=v}return o}
 return both(p,b,l,r)};
let on=false,meta=null,rpc=null,app=null,busy=null,last=0,rest=0,raw=null,late=false,tok='';
const mine=()=>cut(get(K)||{v:2}),dirty=()=>{const t=localStorage.getItem(K);if(t===raw)return late;raw=t;return late=!eq(mine(),meta.base||{v:2})};
const atHome=()=>!app||!!document.querySelector('#app .home.bk');
const keep=o=>{meta={...meta,...o};raw=null;put(M,meta)};
const show=n=>{const g=get(K)||{},o={...n,fs:g.fs||0,bg:g.bg||'day'};if(app){app.put({...app.blank(),...o});app.book()}else put(K,o)};
const once=async(quick)=>{for(let i=0;i<5;i++){const l=mine(),b=meta.base||{v:2},d=!eq(l,b);
  const r=await rpc('ktc_book',{p_token:tok,p_ver:meta.behind?-1:meta.ver,...(d&&!meta.behind?{p_data:l}:{})},quick);
  if(r?.off){on=false;return}if(r.ok){keep({ver:r.ver,base:l});return}if(!r.data)return;
  const now=mine(),n={v:2,...m3(b,now,r.data)};
  if(atHome()){if(!eq(n,now))show(n);keep({ver:r.ver,base:cut(r.data),behind:0});if(eq(n,r.data)){keep({base:mine()});return}continue}
  /* 공부하는 중에는 화면의 기록을 바꾸지 않고, 합친 것을 서버에만 올려 둔 뒤 처음 화면에서 받습니다 */
  if(eq(n,r.data)){keep({behind:1});return}
  const w=await rpc('ktc_book',{p_token:tok,p_ver:r.ver,p_data:n},quick);if(w?.ok){keep({ver:w.ver,base:now,behind:1});return}}};
const sync=quick=>{if(!on)return Promise.resolve();if(busy)return busy;last=Date.now();return busy=once(quick).then(()=>{rest=0},e=>{if(e?.code==='28000'||e?.code==='22023')on=false;else rest=Math.min(6e4,(rest||5e3)*2)}).finally(()=>{busy=null})};
const tick=()=>{if(!on||busy||document.hidden||Date.now()-last<Math.max(rest,atHome()?0:6e4))return;if(dirty()||meta.behind&&atHome())sync()};
/* 이 기기에 다른 코드의 진도가 있으면 섞지 않고 따로 치워 두었다가, 그 코드로 돌아오면 다시 꺼냅니다 */
const own=p=>{meta=get(M);if(meta&&meta.o!==p.id){put(M+'.'+meta.o,{g:get(K),m:meta});const o=get(M+'.'+p.id);localStorage.removeItem(M+'.'+p.id);if(o?.g)put(K,o.g);else localStorage.removeItem(K);meta=o?.m||null}
 meta={ver:0,base:null,...(meta||{}),o:p.id};tok=p.token;put(M,meta)};
const start=async(p,call)=>{own(p);rpc=call;on=!(p.seats>2);setInterval(tick,5e3);
 document.addEventListener('visibilitychange',()=>{if(!on)return;if(document.hidden){if(dirty())sync(true)}else sync()});addEventListener('pagehide',()=>{if(on&&dirty())sync(true)});addEventListener('online',()=>{rest=0;sync()});
 await Promise.race([sync(),new Promise(r=>setTimeout(r,2500))])};
return{start,sync,m3,eq,hook:a=>{app=a},state:()=>({on,meta})}})();
