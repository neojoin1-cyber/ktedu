/* 이용 코드와 내 학습 번호. 이름, 전화번호, 이메일을 받지 않습니다.
   코드로 열린 표시와 학습 기록은 이 기기의 브라우저에 두고, 학습 번호를 만들면 번호로만 서버에 이어 둡니다. */
window.KC=(()=>{
const P='ktc_pass',S='ktc_study';const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let db=null;const use=d=>db=d;
const call=async(n,a)=>{const{data,error}=await db.rpc(n,a);if(error)throw new Error(error.message);return data};
const pass=()=>{const p=get(P);if(!p?.token)return null;const d=new Date(Date.now()+9*36e5).toISOString().slice(0,10);return p.until>=d?p:null};
const token=()=>pass()?.token||null;
/* 코드 넣기: 맞으면 true, 틀리면 안내 글 */
const open=async v=>{const c=String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<8)return '코드 여덟 자리를 모두 넣어 주세요.';const r=await call('ktc_open',{p_code:c});if(!r)return '맞는 코드가 아니에요. 받은 코드를 한 번 더 확인해 주세요.';if(r.wait)return '여러 번 틀려서 잠시 쉬고 있어요. 10분 뒤에 다시 넣어 주세요.';put(P,r);return true};
const check=async()=>{if(!pass())return null;const m=await call('ktc_me',{p_token:token()});if(!m){localStorage.removeItem(P);return null}put(P,{...get(P),...m});return pass()};
const close=()=>{const t=token();localStorage.removeItem(P);if(t)call('ktc_close',{p_token:t}).catch(()=>{})};
/* 학습 기록: n 형광펜과 메모, p 풀던 자리, r 결과 */
const study=()=>{const s=get(S)||{};return{no:s.no||null,n:s.n||{},x:s.x||[],p:s.p||{},r:s.r||[]}};
let tm;const save=s=>{put(S,s);clearTimeout(tm);if(s.no&&token())tm=setTimeout(()=>push().catch(()=>{}),1200)};
const body=s=>({n:s.n,x:s.x,p:s.p,r:s.r});
const push=async()=>{const s=study();if(!s.no||!token())return false;return call('ktc_save',{p_token:token(),p_no:s.no,p_data:body(s)})};
const merge=(a,b)=>{const x=[...new Set([...(a.x||[]),...(b.x||[])])].slice(-500),n={},p={...(a.p||{})};
 for(const o of[a.n||{},b.n||{}])for(const k in o)for(const m of o[k]){if(x.includes(m.id))continue;const l=n[k]||(n[k]=[]),i=l.findIndex(y=>y.id===m.id);if(i<0)l.push(m);else if((m.t||0)>(l[i].t||0))l[i]=m}
 for(const k in b.p||{})if(!p[k]||(b.p[k].t||0)>(p[k].t||0))p[k]=b.p[k];
 const r=[];for(const m of[...(a.r||[]),...(b.r||[])])if(!r.some(y=>y.completed_at===m.completed_at&&y.exam_title===m.exam_title))r.push(m);r.sort((u,v)=>v.completed_at<u.completed_at?-1:1);return{n,x,p,r:r.slice(0,40)}};
const pull=async no=>{const r=await call('ktc_load',{p_token:token(),p_no:no});if(r?.wait)throw new Error('여러 번 틀려서 잠시 쉬고 있어요. 10분 뒤에 다시 넣어 주세요.');if(!r)return false;const s=study();put(S,{no,...merge(s,r.data||{})});await push();return true};
const make=async()=>{const no=await call('ktc_number',{p_token:token()});put(S,{...study(),no});await push();return no};
const link=async v=>{const no=String(v||'').replace(/\D/g,'');if(no.length!==12)return '학습 번호 열두 자리를 모두 넣어 주세요.';return await pull(no)||'맞는 학습 번호가 아니에요. 적어 둔 번호를 다시 확인해 주세요.'};
const sync=async()=>{const s=study();if(s.no&&token())await pull(s.no)};
const fmt=no=>String(no||'').replace(/(\d{4})(?=\d)/g,'$1 '),fc=c=>c?c.slice(0,4)+'-'+c.slice(4):'';
/* 형광펜 도구가 쓰는 네 가지 일 */
const notes={list:async id=>study().n[id]||[],
 create:async o=>{const s=study(),m={id:crypto.randomUUID(),gwid:o.gwid,quote:o.quote,occ:o.occ,color:o.color,star:false,memo:'',t:Date.now()};(s.n[o.contentId]||(s.n[o.contentId]=[])).push(m);save(s);return m},
 update:async(id,o)=>{const s=study();for(const k in s.n){const m=s.n[k].find(y=>y.id===id);if(m){Object.assign(m,o,{t:Date.now()});save(s);return m}}throw new Error('표시를 찾지 못했습니다.')},
 remove:async id=>{const s=study();for(const k in s.n)s.n[k]=s.n[k].filter(y=>y.id!==id);s.x=[...s.x,id].slice(-500);save(s)}};
return{use,pass,token,open,check,close,study,save,make,link,sync,notes,fmt,fc,merge}})();
