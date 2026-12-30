/* 깊이 보기: 펼치는 자리를 만드는 공통 틀 */
const ZR={p:l=>`<div class="zpg">${l.map(x=>`<div><h4>${x[0]}</h4><p>${x[1]}</p></div>`).join('')}</div>`,
t:l=>`<ol class="ztl">${l.map(x=>`<li><time>${x[0]}</time><p>${x[1]}</p></li>`).join('')}</ol>`,
s:l=>`<ol class="zsq">${l.map(x=>`<li><h4>${x[0]}</h4><p>${x[1]}</p></li>`).join('')}</ol>`,
o:l=>`<div class="zog">${l.map(x=>`<p class="zhj" lang="zh-Hant">${x[0]}</p><p>${x[1]}</p>`).join('')}</div>`,
d:l=>`<ul class="zdi">${l.map(x=>`<li><time>${x[0]}</time><p>${x[1]}</p><p class="zhj" lang="zh-Hant">${x[2]}</p></li>`).join('')}</ul>`};
const dig=(e,title,secs,note,open)=>{e.classList.add('zz');const L=secs.filter(s=>s&&s[2]);
e.innerHTML=`<div class="zbh2"><h3>${title}</h3><button class="b l" type="button" aria-expanded="false">모두 펼치기</button></div>`+L.map((s,i)=>`<details${i===(open??0)?' open':''}><summary>${s[0]}<span>${s[1]}</span></summary><div class="zbb">${s[2]}</div></details>`).join('')+(note?`<p class="zbn">${note}</p>`:'');
const b=e.querySelector('.zbh2 button');b.onclick=()=>{const o=b.getAttribute('aria-expanded')!=='true';e.querySelectorAll('details').forEach(x=>x.open=o);b.setAttribute('aria-expanded',o);b.textContent=o?'모두 접기':'모두 펼치기'}};
const ZN='『이충무공전서』의 한문을 직접 읽고 풀어 썼어요. 전문가 감수는 받지 않았어요. 날짜는 음력이에요.';
const TB=(h,l)=>`<div class="ztb"><table class="zgg"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(r=>`<tr>${r.map((x,j)=>j?`<td${/요$/.test(h[j])?'':` data-h="${h[j]}"`}>${x}</td>`:`<th>${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const OL=l=>`<ol class="zq">${l.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const BI=l=>`<div class="zbi n${l.length}">${l.map(x=>`<figure><img src="images/${x[0]}.jpg" alt="${x[1]}" loading="lazy"><figcaption>${x[1]}</figcaption></figure>`).join('')}</div>`;
