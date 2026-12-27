// Có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu
const C='vuabat-6',SHELL=['./','index.html','app.js','core.js','cloud.js','data.js','pet.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vuabat-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin&&!['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.host))return; // không đụng vào Firestore và đăng nhập
  // 'no-cache': luôn hỏi lại máy chủ, không dùng bản cũ trình duyệt đang giữ
  e.respondWith((u.origin===location.origin?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||Response.error()))});
