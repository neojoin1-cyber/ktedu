/* 모든 쪽이 함께 쓰는 갈피와 알림. 메뉴는 tools/shell.py 에서 고칩니다. */
const $=i=>document.getElementById(i);
let _t;const toast=s=>{$('t').textContent=s;$('t').classList.add('on');clearTimeout(_t);_t=setTimeout(()=>$('t').classList.remove('on'),2000)};
const keys=box=>box.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const b=[...box.querySelectorAll('button,a')],i=b.indexOf(document.activeElement);if(i<0)return;const n=b[(i+d+b.length)%b.length];n.focus();n.click()});
const sel=(box,i)=>[...box.children].forEach((b,j)=>b.setAttribute('aria-selected',j===i));
/* 갈피: 주소의 # 뒤와 이어짐 */
const rooms=N=>{const el=$('rooms');if(el.querySelector('a'))return;el.innerHTML=N.map(([k,n])=>`<button role="tab" data-r="${k}" aria-controls="${k}">${n}</button>`).join('');
const show=()=>{let k=location.hash.slice(1);if(!N.some(n=>n[0]===k))k=N[0][0];N.forEach(([x])=>{$(x).hidden=x!==k});sel(el,N.findIndex(n=>n[0]===k))};
el.onclick=e=>{const b=e.target.closest('button');if(b){try{history.replaceState(null,'','#'+b.dataset.r)}catch(_){location.hash=b.dataset.r}show()}};addEventListener('hashchange',()=>{show();scrollTo({top:0,behavior:'instant'})});keys(el);show();if(location.hash){history.scrollRestoration='manual';scrollTo({top:0,behavior:'instant'});addEventListener('load',()=>scrollTo({top:0,behavior:'instant'}))}};
