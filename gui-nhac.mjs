// Chạy trên GitHub Actions theo giờ: lấy danh sách máy đã bật nhắc, mở khóa địa chỉ và gửi thông báo.
// Nhật ký của kho công khai ai cũng xem được, nên chỉ in số lượng, không in địa chỉ.
import{webcrypto as W,createCipheriv,createECDH,createHmac,createPrivateKey,randomBytes,sign}from'node:crypto';
const S=W.subtle,u=s=>Buffer.from(s,'base64url'),P={name:'ECDH',namedCurve:'P-256'};
const HOST=/^(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)$/;
const CRON={'15 0 * * *':'sang','45 4 * * *':'trua','45 10 * * *':'chieu','45 13 * * *':'toi'};
export async function open(box,jwk){const[a,iv,c]=box.split('.').map(u),{x,y,d,kty,crv}=jwk,k=await S.importKey('jwk',{x,y,d,kty,crv},P,false,['deriveBits']),z=await S.deriveBits({name:'ECDH',public:await S.importKey('raw',a,P,false,[])},k,256);
  const g=await S.importKey('raw',await S.digest('SHA-256',z),'AES-GCM',false,['decrypt']);return JSON.parse(Buffer.from(await S.decrypt({name:'AES-GCM',iv},g,c)))}
const hk=(salt,ikm,info,n)=>createHmac('sha256',createHmac('sha256',salt).update(ikm).digest()).update(info).update(Buffer.from([1])).digest().subarray(0,n);
// Mã hóa nội dung theo RFC 8291 (aes128gcm)
export function encrypt(text,p256dh,auth,priv,salt=randomBytes(16)){const e=createECDH('prime256v1');priv?e.setPrivateKey(priv):e.generateKeys();const me=e.getPublicKey(),to=u(p256dh);
  const ikm=hk(u(auth),e.computeSecret(to),Buffer.concat([Buffer.from('WebPush: info\0'),to,me]),32),key=hk(salt,ikm,'Content-Encoding: aes128gcm\0',16),iv=hk(salt,ikm,'Content-Encoding: nonce\0',12);
  const c=createCipheriv('aes-128-gcm',key,iv),rs=Buffer.alloc(4);rs.writeUInt32BE(4096);return Buffer.concat([salt,rs,Buffer.from([65]),me,c.update(Buffer.concat([Buffer.from(text),Buffer.from([2])])),c.final(),c.getAuthTag()])}
export function vapid(origin,jwk){const j=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),h=j({typ:'JWT',alg:'ES256'})+'.'+j({aud:origin,exp:Math.floor(Date.now()/1000)+43200,sub:'https://nguyenlekhanhvy816-ctrl.github.io/vuabat/'});
  const s=sign('sha256',Buffer.from(h),{key:createPrivateKey({key:jwk,format:'jwk'}),dsaEncoding:'ieee-p1363'}).toString('base64url');return`vapid t=${h}.${s}, k=${Buffer.concat([Buffer.from([4]),u(jwk.x),u(jwk.y)]).toString('base64url')}`}
export async function send(q,slot,jwk){const U=new URL(q.e);if(U.protocol!=='https:'||!HOST.test(U.host))throw Error('host');
  return(await fetch(U,{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{TTL:'5400',Urgency:'high','Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',Authorization:vapid(U.origin,jwk)},body:encrypt(JSON.stringify({slot}),q.k.p256dh,q.k.auth)})).status}
async function main(){if(!process.env.KHOA_THONG_BAO)throw Error('Chưa có khóa KHOA_THONG_BAO trong Settings > Secrets');
  const K=JSON.parse(process.env.KHOA_THONG_BAO),slot=CRON[process.env.CRON]||'thu',n={};let next='';
  do{const r=await fetch('https://firestore.googleapis.com/v1/projects/kg-a2fd7/databases/(default)/documents/push?pageSize=300'+(next&&'&pageToken='+encodeURIComponent(next)));if(!r.ok)throw Error('Firestore '+r.status);const j=await r.json();next=j.nextPageToken||'';
    for(const d of j.documents||[])for(const v of Object.values(d.fields?.m?.mapValue?.fields||{}).slice(0,10)){let s;try{const q=await open(v.stringValue,K.b);if(slot!=='thu'&&!q.s.includes(slot))continue;s=await send(q,slot,K.v)}catch{s='lỗi'}n[s]=(n[s]||0)+1}}while(next);
  console.log('Lượt',slot,'- kết quả theo mã trả về:',JSON.stringify(n));if(Object.keys(n).some(s=>!/^(2..|404|410)$/.test(s)))process.exitCode=1}
if(process.env.GITHUB_ACTIONS)await main();
