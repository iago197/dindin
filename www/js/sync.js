// Liga os celulares pelo Firestore. O aparelho é a fonte: tudo funciona sem internet e sobe depois.
// Cada registro é um documento; se os dois mudam o mesmo, vale a última alteração (campo em).
(function(G){
const CFG={apiKey:'AIzaSyCbBKAEcDxBUyVIYlFps8qU_vGbl86M5wM',authDomain:'dindin-ad738.firebaseapp.com',projectId:'dindin-ad738',storageBucket:'dindin-ad738.firebasestorage.app',messagingSenderId:'539180868499',appId:'1:539180868499:web:9e6d1fb9ee8081f3a4fe66'};
const TIPOS=['pessoas','cats','cartoes','itens','metas','deps','marcas'],ALF='ABCDEFGHJKMNPQRSTUVWXYZ23456789',DIA=864e5;
const codigo=n=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n)))if(b<ALF.length*8&&s.length<n)s+=ALF[b%ALF.length];return s};
const limpa=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''),bonito=c=>c.replace(/(.{4})(?=.)/g,'$1 ');
const resumo=async c=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dindin:'+limpa(c)))),b=>b.toString(16).padStart(2,'0')).join('');
const did=(k,id)=>k+'_'+encodeURIComponent(id);
class Falha extends Error{}
// o: {fb, app, estado(), recebeu(qtd,quem), mudou(), guarda(S)}
function cria(o){const {fb,app}=o,auth=app.auth(),db=app.firestore(),FV=fb.firestore.FieldValue,TS=fb.firestore.Timestamp;let S=null,uid=null,parar=[],enviando=false,tempo=null,vez=0,primeiro=null;const cruzou=new Set;
 const st={ligado:false,pronto:false,rede:true,membros:0,fora:false,ultimo:0};
 const raiz=e=>db.collection('espacos').doc(e),chave=h=>db.collection('chaves').doc(h),unico=()=>db.collection('unico').doc('espaco');
 const prazo=(p,ms=20000)=>Promise.race([p,new Promise((_,e)=>setTimeout(()=>e(new Falha('Sem conexão com a internet. Tente de novo.')),ms))]);
 const traduz=e=>e instanceof Falha?e:new Falha(/unavailable|offline|network|deadline/i.test((e.code||'')+e.message)?'Sem conexão com a internet. Tente de novo.':/operation-not-allowed|admin-restricted/.test(e.code||'')?'O acesso Anônimo não está ativado no Firebase.':/permission/.test((e.code||'')+e.message)?'O Firebase recusou o acesso. Confira se as regras foram publicadas.':'Não deu certo agora. Tente de novo.');
 const seguro=f=>async(...a)=>{try{return await f(...a)}catch(e){if(typeof console!=='undefined'&&!(e instanceof Falha))console.warn('sync',e.code||'',e.message);throw traduz(e)}};
 async function login(){if(uid)return uid;await new Promise(r=>{const f=auth.onAuthStateChanged(()=>{f();r()})});if(!auth.currentUser)await prazo(auth.signInAnonymously());return uid=auth.currentUser.uid}
 const guarda=()=>o.guarda(S);
 function pend(){const E=o.estado(),L=[];for(const k of TIPOS)for(const x of E[k]||[])if((x.em||0)!==S.env[did(k,x.id)])L.push([k,x]);return L}
 async function envia(){clearTimeout(tempo);if(!S||!st.pronto||enviando)return;enviando=true;const v=vez;try{for(;;){const L=pend().slice(0,300);if(!L.length||v!==vez)break;const b=db.batch(),F=L.map(([k,x])=>{const d=did(k,x.id),em=x.em||0;b.set(raiz(S.eid).collection('dados').doc(d),{k,j:JSON.stringify(x),em,q:x.q||'',s:FV.serverTimestamp()});return[d,em]});cruzou.clear();await b.commit();if(v!==vez)break;for(const[d,em]of F)if(!cruzou.has(d))S.env[d]=em;st.ultimo=Date.now();guarda();o.mudou()}}
  catch(e){if(v===vez){if(/permission/.test(e.code||''))reentra(v);else tempo=setTimeout(envia,15000)}}finally{enviando=false;if(v!==vez)envia()}}
 function recebe(docs){const E=o.estado();let n=0,quem='';for(const d of docs){const t=d.data({serverTimestamps:'none'});if(d.metadata.hasPendingWrites||!t.s||!TIPOS.includes(t.k))continue;S.ate=Math.max(S.ate||0,t.s.toMillis());let r;try{r=JSON.parse(t.j)}catch(e){continue}if(!r||r.id==null)continue;
   const L=E[t.k],x=L.find(y=>y.id===r.id),le=x?x.em||0:-1,k=did(t.k,r.id);cruzou.add(k); // o que chega durante um envio vale mais que a resposta dele
   if(t.em>le||(t.em===le&&t.j>JSON.stringify(x))){if(x){for(const c in x)delete x[c];Object.assign(x,r)}else L.push(r);S.env[k]=t.em;n++;quem=r.q||quem}
   else S.env[k]=t.em===le&&t.j!==JSON.stringify(x)?-1:t.em}
  return[n,quem]}
 function ouve(){const v=++vez;parar.forEach(f=>f());parar=[];st.ligado=true;st.pronto=false;
  const er=e=>{if(v===vez&&/permission/.test(e.code||''))reentra(v);else if(v===vez){clearTimeout(tempo);tempo=setTimeout(()=>v===vez&&ouve(),20000)}};
  parar.push(raiz(S.eid).onSnapshot(d=>{if(v!==vez||!d.exists)return;const t=d.data();st.membros=t.membros.length;if(t.rec&&t.rec!==S.rec){S.rec=t.rec;guarda()}o.mudou()},er));
  parar.push(raiz(S.eid).collection('dados').where('s','>',TS.fromMillis(Math.max(0,(S.ate||0)-12e4))).orderBy('s').onSnapshot({includeMetadataChanges:true},q=>{if(v!==vez)return;st.rede=!q.metadata.fromCache;const[n,quem]=recebe(q.docChanges({includeMetadataChanges:true}).filter(c=>c.type!=='removed').map(c=>c.doc));const ini=!st.pronto;if(st.rede){st.pronto=true;st.ultimo=Date.now();if(primeiro){primeiro();primeiro=null}}if(n){guarda();o.recebeu(n,ini?'':quem)}o.mudou();envia()},er))}
 // o login anônimo pode se perder; o código de recuperação guardado traz o celular de volta
 async function reentra(v){if(v!==vez||!S)return;const s=S;para();try{uid=auth.currentUser?auth.currentUser.uid:null;await entraCom(s.rec);if(S===s||!S){S=s;ouve()}}catch(e){if(!/Código não encontrado/.test(e.message)){S=s;st.rede=false;o.mudou();tempo=setTimeout(()=>S===s&&ouve(),30000);return}S=null;st.ligado=false;st.fora=true;o.guarda(null);o.mudou()}}
 function para(){vez++;clearTimeout(tempo);parar.forEach(f=>f());parar=[];st.pronto=false}
 async function entraCom(c){const h=await resumo(c);await login();const d=await prazo(chave(h).get({source:'server'}));if(!d.exists)throw new Falha('Código não encontrado. Confira as letras ou peça um novo convite.');const t=d.data();if(t.tipo==='convite'&&t.exp.toMillis()<Date.now())throw new Falha('Esse convite expirou. Peça um novo.');
  let dentro=null;try{dentro=await prazo(raiz(t.eid).get({source:'server'}))}catch(e){if(!/permission/.test(e.code||''))throw e}
  if(!dentro){const b=db.batch();b.update(raiz(t.eid),{membros:FV.arrayUnion(uid),chave:h});if(t.tipo==='convite')b.delete(chave(h));await prazo(b.commit());dentro=await prazo(raiz(t.eid).get({source:'server'}))}
  return{eid:t.eid,rec:dentro.data().rec}}
 const api={st,pendentes:()=>S?pend().length:0,rec:()=>S?S.rec:'',eid:()=>S?S.eid:'',uid:()=>uid||'',token:()=>auth.currentUser?auth.currentUser.getIdToken():Promise.reject(Error('login')),
  liga(s){S=s;st.fora=false;login().then(()=>{if(S===s)ouve()},()=>{tempo=setTimeout(()=>S===s&&api.liga(s),20000);st.ligado=true;st.rede=false;o.mudou()})},
  envia(){clearTimeout(tempo);tempo=setTimeout(envia,400)},para,
  cria:seguro(async()=>{await login();const u=await prazo(unico().get({source:'server'}));if(u.exists)throw new Falha('Já existe um espaço de vocês. Entre com um convite ou com o código de recuperação.');const eid=codigo(24),rec=codigo(20),b=db.batch();b.set(raiz(eid),{membros:[uid],rec,criado:FV.serverTimestamp()});b.set(unico(),{eid});b.set(chave(await resumo(rec)),{eid,tipo:'rec'});await prazo(b.commit());S={eid,rec,ate:0,env:{}};st.fora=false;guarda();ouve()}),
  convida:seguro(async()=>{const c=codigo(8),h=await resumo(c),d=await prazo(raiz(S.eid).get({source:'server'})),v=d.data().conv,b=db.batch();if(v)b.delete(chave(v));b.set(chave(h),{eid:S.eid,tipo:'convite',exp:TS.fromMillis(Date.now()+DIA)});b.update(raiz(S.eid),{conv:h});await prazo(b.commit());return c}),
  // devolve depois de baixar tudo
  entra:seguro(async(c,antes)=>{const r=await entraCom(c);antes&&antes();S={...r,ate:0,env:{}};st.fora=false;guarda();const p=new Promise(ok=>primeiro=ok);ouve();await prazo(p,60000)}),
  fotos:{sobe:(id,item,buf,ate)=>prazo(raiz(S.eid).collection('fotos').doc(id).set({b:fb.firestore.Blob.fromUint8Array(new Uint8Array(buf)),item,ate:TS.fromMillis(ate)}),60000),
   async baixa(id){const d=await prazo(raiz(S.eid).collection('fotos').doc(id).get({source:'server'}),40000);return d.exists?d.data().b.toUint8Array().slice().buffer:null},
   apaga:id=>raiz(S.eid).collection('fotos').doc(id).delete().catch(()=>{})},
  outros:seguro(async()=>{const rec=codigo(20),d=await prazo(raiz(S.eid).get({source:'server'})),t=d.data(),b=db.batch();b.update(raiz(S.eid),{membros:[uid],rec,conv:''});b.delete(chave(await resumo(t.rec)));if(t.conv)b.delete(chave(t.conv));b.set(chave(await resumo(rec)),{eid:S.eid,tipo:'rec'});await prazo(b.commit());S.rec=rec;guarda()}),
  sai:seguro(async()=>{const s=S,d=await prazo(raiz(s.eid).get({source:'server'})),t=d.data();para();try{if(t.membros.length>1)await prazo(raiz(s.eid).update({membros:FV.arrayRemove(uid)}));else{for(const[c,n]of[['fotos',10],['dados',300]])for(;;){let q;try{q=await prazo(raiz(s.eid).collection(c).limit(n).get({source:'server'}))}catch(e){if(c==='fotos'&&/permission/.test(e.code||''))break;throw e}if(q.empty)break;const b=db.batch();q.docs.forEach(x=>b.delete(x.ref));await prazo(b.commit())}const b=db.batch();b.delete(chave(await resumo(t.rec)));if(t.conv)b.delete(chave(t.conv));b.delete(unico());b.delete(raiz(s.eid));await prazo(b.commit())}}catch(e){S=s;ouve();throw e}S=null;st.ligado=false;st.membros=0;o.guarda(null);o.mudou()})};
 return api}
G.SYNC={CFG,TIPOS,cria,limpa,bonito,resumo,
 carrega:()=>G.firebase&&G.firebase.firestore?Promise.resolve():['app','auth','firestore'].reduce((p,n)=>p.then(()=>new Promise((ok,er)=>{const s=document.createElement('script');s.src=`vendor/fb-${n}.js`;s.onload=ok;s.onerror=er;document.head.append(s)})),Promise.resolve())};
if(typeof module!=='undefined')module.exports=G.SYNC;
})(typeof window!=='undefined'?window:globalThis);
