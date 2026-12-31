/* 관리자 알림: SMAT 코드 신청이 들어오면 띄웁니다. 이름과 연락처는 담지 않습니다. */
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('SMAT 코드 신청 알림',{body:'새 신청이 있는지 관리자 화면에서 확인해 주세요.',icon:'images/site/icon-192.png',badge:'images/site/badge-96.png',tag:'smat-ask',renotify:true,data:'mypage.html#codes'})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.includes('mypage.html'));return c?c.navigate(c.url.split('#')[0]).then(w=>(w||c).focus()).catch(()=>c.focus()):self.clients.openWindow(e.notification.data)}))});
