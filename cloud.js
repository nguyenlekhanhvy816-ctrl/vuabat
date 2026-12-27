// Đăng nhập và lưu dữ liệu theo tài khoản (Firebase).
// Khóa dưới đây là mã nhận dạng công khai của dự án, không phải mật khẩu. Quyền đọc, ghi do quy tắc Firestore quyết định.
const cloud=(()=>{
  const CONFIG={apiKey:'AIzaSyBNxGgYeQ_adeBGfPIeZSmfrq3ib0xg2qE',authDomain:'kg-a2fd7.firebaseapp.com',projectId:'kg-a2fd7',storageBucket:'kg-a2fd7.firebasestorage.app',messagingSenderId:'258272586784',appId:'1:258272586784:web:8b0c4ce2db52a8efcf2045'};
  const B='https://www.gstatic.com/firebasejs/13.5.0/firebase-';
  let A,S,auth,db,stop=()=>{};
  const box=()=>S.collection(db,'users',auth.currentUser.uid,'so');
  return{
    on:!!CONFIG,
    async start(cb){
      const[a,b,c]=await Promise.all(['app','auth','firestore'].map(m=>import(B+m+'.js')));A=b;S=c;
      const app=a.initializeApp(CONFIG);auth=A.getAuth(app);auth.languageCode='vi';
      db=S.initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:S.persistentLocalCache({tabManager:S.persistentMultipleTabManager()})});
      A.onAuthStateChanged(auth,u=>{stop();stop=()=>{};cb(u)})},
    watch(next,err){stop=S.onSnapshot(box(),s=>next(Object.fromEntries(s.docs.map(d=>[d.id,d.data()])),!s.metadata.fromCache),err)},
    save:(id,patch)=>S.setDoc(S.doc(box(),id),patch,{merge:true}),
    async saveAll(o){const l=Object.entries(o);for(let i=0;i<l.length;i+=400){const w=S.writeBatch(db);for(const[k,v]of l.slice(i,i+400))w.set(S.doc(box(),k),v,{merge:true});await w.commit()}},
    up:async(e,p)=>{const r=await A.createUserWithEmailAndPassword(auth,e,p);A.sendEmailVerification(r.user).catch(()=>{})},
    in:(e,p)=>A.signInWithEmailAndPassword(auth,e,p),
    // Mỗi tài khoản một tài liệu trong 'push', mỗi máy một ô đã khóa
    pushSet:(dev,v)=>S.setDoc(S.doc(db,'push',auth.currentUser.uid),{m:{[dev]:v??S.deleteField()}},{merge:true}),
    reset:e=>A.sendPasswordResetEmail(auth,e),
    // Chỉ đăng xuất khi mọi thay đổi đã lên máy chủ, rồi xóa bản tạm trên máy
    async out(){const ok=await Promise.race([S.waitForPendingWrites(db).then(()=>true),new Promise(r=>setTimeout(()=>r(false),6000))]);if(!ok)return false;
      stop();await A.signOut(auth);try{await S.terminate(db);await S.clearIndexedDbPersistence(db)}catch{}return true},
    async erase(p){const u=auth.currentUser;await A.reauthenticateWithCredential(u,A.EmailAuthProvider.credential(u.email,p));
      const l=(await S.getDocsFromServer(box())).docs;stop();for(let i=0;i<l.length;i+=400){const w=S.writeBatch(db);l.slice(i,i+400).forEach(d=>w.delete(d.ref));await w.commit()}
      await S.deleteDoc(S.doc(db,'push',u.uid));await A.deleteUser(u);try{await S.terminate(db);await S.clearIndexedDbPersistence(db)}catch{}}
  }})();
