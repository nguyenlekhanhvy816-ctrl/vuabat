// Có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu
const C='vuabat-8',SHELL=['./','index.html','app.js','core.js','cloud.js','data.js','pet.js','push.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vuabat-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin&&!['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.host))return; // không đụng vào Firestore và đăng nhập
  // 'no-cache': luôn hỏi lại máy chủ, không dùng bản cũ trình duyệt đang giữ
  const net=(u.origin===location.origin?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
  const saved=()=>caches.match(e.request,{ignoreSearch:true});
  // Mạng treo quá 4 giây thì mở bằng bản đã lưu, không để trang trắng
  const slow=new Promise(ok=>setTimeout(()=>saved().then(r=>r&&ok(r)),4000));
  e.respondWith(Promise.race([net.catch(async()=>await saved()||Response.error()),slow]))});

// Thông báo đẩy: máy chủ chỉ báo "tới giờ", nội dung lấy từ danh sách việc lưu trên máy
const LOI={sang:'Chào buổi sáng! Mở app xem hôm nay có việc gì nhé.',trua:'Tới giờ ăn trưa rồi. Ăn xong nhớ ghi món nhé.',chieu:'Chiều rồi, vận động một chút rồi ăn tối nhé.',toi:'Tối rồi. Xem lại hôm nay còn việc nào không nhé.',thu:'Thông báo đã tới được máy này rồi!'};
self.addEventListener('push',e=>e.waitUntil((async()=>{let slot='sang',v=null;try{slot=e.data.json().slot}catch{}
  try{v=await(await(await caches.open('nhac')).match('./nhac-viec')).json()}catch{}
  const d=new Date(),t=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');let body=LOI[slot]||LOI.sang;
  if(v?.t===t&&slot!=='thu'){const l=v.l.filter(q=>q.f<=d.getHours()).map(q=>q.n);body=l.length?`Còn ${l.length} việc: ${l.slice(0,3).join(', ')}${l.length>3?'…':''}`:'Xong hết việc tới giờ này rồi. Giỏi lắm!'}
  await self.registration.showNotification(v?.p?v.p+' nhắc bạn':'Vừa Bát',{body,icon:'icon.png',tag:'vuabat'})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
