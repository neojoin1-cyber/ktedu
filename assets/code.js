/* 이용 코드. 개인용 코드(한 사람, 기기 두 대)는 SMAT과 자료실을, 공용 코드는 자료실을 엽니다.
   학습 기록은 이 기기에 두고, 개인용 코드로 열려 있으면 그 코드에도 이어 둡니다. */
window.KC=(()=>{
const P='ktc_pass',S='ktc_study';const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let db=null;const use=d=>db=d;
const call=async(n,a)=>{const{data,error}=await db.rpc(n,a);if(error)throw new Error(error.message);return data};
const pass=()=>{const p=get(P);if(!p?.token)return null;const d=new Date(Date.now()+9*36e5).toISOString().slice(0,10);return p.until>=d?p:null};
const token=()=>pass()?.token||null;
/* 코드 넣기: 맞으면 true, 틀리면 안내 글 */
const open=async v=>{const c=String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<8)return '코드 여덟 자리를 모두 넣어 주세요.';const r=await call('ktc_open',{p_code:c,p_old:token()});if(!r)return '맞는 코드가 아니에요. 받은 코드를 한 번 더 확인해 주세요.';if(r.wait)return '여러 번 틀려서 잠시 쉬고 있어요. 10분 뒤에 다시 넣어 주세요.';if(r.full)return `이 코드는 이미 ${r.seats>2?r.seats+'대':'두 대'}에서 쓰고 있어요. 쓰던 기기에서 "이 기기에서 닫기"를 누르거나 연구원에 알려 주세요.`;put(P,r);return true};
const mine=()=>{const p=pass();return p?.kind==='one'?p:null};
const check=async()=>{if(!pass())return null;const m=await call('ktc_me',{p_token:token()});if(!m){localStorage.removeItem(P);return null}put(P,{...get(P),...m});return pass()};
/* 연장: 끝나기 60일 전부터 신청합니다 */
const left=()=>{const m=mine();return m?Math.round((Date.parse(m.until)-Date.parse(new Date(Date.now()+9*36e5).toISOString().slice(0,10)))/864e5):null};
/* 신청: 이름 없이 번호만 받습니다. 승인되면 신청한 기기에 코드가 나옵니다 */
const A='ktc_ask',ring=()=>fetch(SUPA_URL+'/functions/v1/ask-alert',{method:'POST',keepalive:true,headers:{apikey:SUPA_KEY,Authorization:'Bearer '+SUPA_KEY}}).catch(()=>{});
const asked=()=>get(A);
const ask=async()=>{const r=await call('ktc_ask',{});if(!r)return null;put(A,r);ring();return r};
const see=async()=>{const a=get(A);if(!a)return null;const r=await call('ktc_ask_see',{p_token:a.token});if(!r){localStorage.removeItem(A);return{gone:true}}return r};
const forget=()=>localStorage.removeItem(A);
const extend=async()=>{const m=await call('ktc_extend_ask',{p_token:token()});put(P,{...get(P),...m});ring();return mine()};
const close=async()=>{const t=token();clearTimeout(tm);if(mine()&&study().o===mine().id)await push().catch(()=>{});book();localStorage.removeItem(P);localStorage.removeItem(S);if(t)await call('ktc_close',{p_token:t}).catch(()=>{})};
/* 새 교재의 진도: 서버와 다 맞춘 것이면 이 기기에서 치웁니다. 아직 못 보낸 것이 있거나 여럿이 쓰는 코드이면 남겨 둡니다 */
const book=()=>{const g=get('smatA.v2'),m=get('smatA.sync'),p=mine();if(!g||!p||p.seats>2||m?.o!==p.id||!m.base)return;const{fs,bg,...o}=g;if(!m.behind&&JSON.stringify(o)===JSON.stringify(m.base)){localStorage.removeItem('smatA.v2');localStorage.removeItem('smatA.sync')}};
/* 학습 기록: n 형광펜과 메모, p 풀던 자리, r 결과, o 기록 주인(개인용 코드) */
const study=()=>{const s=get(S)||{};return{o:s.o||null,n:s.n||{},x:s.x||[],p:s.p||{},r:s.r||[]}};
let tm;const save=s=>{put(S,s);clearTimeout(tm);if(mine())tm=setTimeout(()=>push().catch(()=>{}),1200)};
const body=s=>({n:s.n,x:s.x,p:s.p,r:s.r});
const push=async()=>{const s=study(),m=mine();if(!m||s.o!==m.id)return false;return call('ktc_keep',{p_token:token(),p_data:body(s)})};
const merge=(a,b)=>{const x=[...new Set([...(a.x||[]),...(b.x||[])])].slice(-500),n={},p={...(a.p||{})};
 for(const o of[a.n||{},b.n||{}])for(const k in o)for(const m of o[k]){if(x.includes(m.id))continue;const l=n[k]||(n[k]=[]),i=l.findIndex(y=>y.id===m.id);if(i<0)l.push(m);else if((m.t||0)>(l[i].t||0))l[i]=m}
 for(const k in b.p||{})if(!p[k]||(b.p[k].t||0)>(p[k].t||0))p[k]=b.p[k];
 const r=[];for(const m of[...(a.r||[]),...(b.r||[])])if(!r.some(y=>y.completed_at===m.completed_at&&y.exam_title===m.exam_title))r.push(m);r.sort((u,v)=>v.completed_at<u.completed_at?-1:1);return{n,x,p,r:r.slice(0,40)}};
/* 코드의 기록과 합칩니다. 이 기기에 다른 사람의 기록이 남아 있으면 섞지 않고 새로 엽니다. */
const sync=async()=>{const m=mine();if(!m)return;const d=await call('ktc_study',{p_token:token()})||{},s=study();put(S,{o:m.id,...merge(s.o&&s.o!==m.id?{}:s,d)});await push()};
const fc=c=>c?c.slice(0,4)+'-'+c.slice(4):'';
/* 형광펜 도구가 쓰는 네 가지 일 */
const notes={list:async id=>study().n[id]||[],
 create:async o=>{const s=study(),m={id:crypto.randomUUID(),gwid:o.gwid,quote:o.quote,occ:o.occ,color:o.color,star:false,memo:'',t:Date.now()};(s.n[o.contentId]||(s.n[o.contentId]=[])).push(m);save(s);return m},
 update:async(id,o)=>{const s=study();for(const k in s.n){const m=s.n[k].find(y=>y.id===id);if(m){Object.assign(m,o,{t:Date.now()});save(s);return m}}throw new Error('표시를 찾지 못했습니다.')},
 remove:async id=>{const s=study();for(const k in s.n)s.n[k]=s.n[k].filter(y=>y.id!==id);s.x=[...s.x,id].slice(-500);save(s)}};
return{use,pass,mine,left,extend,ask,asked,see,forget,token,open,check,close,study,save,sync,notes,fc,merge}})();
