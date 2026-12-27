// Thông báo đẩy. Địa chỉ nhận của máy được khóa lại ngay trên máy; chỉ phần gửi theo giờ (có khóa riêng) mở được.
const Push=(()=>{
  const VAPID='BEJwAcOefwO2GCPZjSa15Ftl54CqYvZQ_O2p9xTFTaxMy4XlevBIVjodNoxsRFUjV0qhLCKvbkUxzb_a8YMCi20',BOX='BAv3jLd5yB_OpuGfgkNi4X46s4fg503V3nPBgdbcksu7RErvPW5_gP--eTlHxNqCaG6kp7zToaCEWhch3ZbUkEk',SLOT={sang:['Sáng','7:15'],trua:['Trưa','11:45'],chieu:['Chiều','17:45'],toi:['Tối','20:45']};
  const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const get=k=>{try{return JSON.parse(localStorage.getItem('vuabat-'+k))}catch{return null}},set=(k,v)=>{try{v==null?localStorage.removeItem('vuabat-'+k):localStorage.setItem('vuabat-'+k,JSON.stringify(v))}catch{}};
  const P256={name:'ECDH',namedCurve:'P-256'};
  async function seal(o){const S=crypto.subtle,me=await S.generateKey(P256,false,['deriveBits']),to=await S.importKey('raw',un(BOX),P256,false,[]),z=await S.deriveBits({name:'ECDH',public:to},me.privateKey,256);
    const k=await S.importKey('raw',await S.digest('SHA-256',z),'AES-GCM',false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12)),c=await S.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o)));
    return[b64(await S.exportKey('raw',me.publicKey)),b64(iv),b64(c)].join('.')}
  const dev=()=>{let d=get('may');if(!d)set('may',d='m'+Math.random().toString(36).slice(2,10));return d};
  const reg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,n)=>setTimeout(()=>n(Error('sw')),8000))]);
  async function sub(){const g=await reg();return await g.pushManager.getSubscription()||await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:un(VAPID)})}
  return{SLOT,seal,
    can:()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,
    ios:()=>/iPhone|iPad/.test(navigator.userAgent),
    on:()=>!!get('nhac')&&window.Notification?.permission==='granted',slots:()=>get('nhac')?.s||['sang','trua','toi'],
    async enable(s){if(await Notification.requestPermission()!=='granted')throw Error('denied');const q=(await sub()).toJSON();await cloud.pushSet(dev(),await seal({e:q.endpoint,k:q.keys,s}));set('nhac',{s,e:q.endpoint})},
    async disable(){set('nhac',null);await cloud.pushSet(dev(),null);const g=await reg();await(await g.pushManager.getSubscription())?.unsubscribe();await caches.delete('nhac')},
    // Máy có thể đổi địa chỉ nhận, nên mỗi lần mở app kiểm tra lại
    async sync(){const n=get('nhac');if(!n||Notification.permission!=='granted')return;const q=(await sub()).toJSON();if(q.endpoint!==n.e){await cloud.pushSet(dev(),await seal({e:q.endpoint,k:q.keys,s:n.s}));set('nhac',{...n,e:q.endpoint})}},
    // Việc còn lại chỉ ghi trên máy này, để thông báo đọc ra; không gửi lên máy chủ
    note:o=>{if(get('nhac'))caches.open('nhac').then(c=>c.put('./nhac-viec',new Response(JSON.stringify(o)))).catch(()=>{})},
    test:async()=>(await reg()).showNotification('Vừa Bát',{body:'Thông báo đã bật trên máy này.',icon:'icon.png',tag:'vuabat'})}})();
