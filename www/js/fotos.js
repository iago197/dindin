// Fotos dos gastos: reduzidas no aparelho e guardadas no IndexedDB. As já enviadas à nuvem ficam aqui só enquanto são recentes.
(function(G){
const DIAS=90,DIA=864e5,MAX=3,GUARDA=40;let base;
const abre=()=>base=base||new Promise((ok,er)=>{const r=indexedDB.open('dindin-fotos',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>{base=null;er(r.error)}});
const faz=async(modo,f)=>{const b=await abre();return new Promise((ok,er)=>{const t=b.transaction('f',modo),q=f(t.objectStore('f'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>er(t.error)})};
G.FOTOS={DIAS,MAX,
 vale:(f,agora=Date.now())=>!!f.m||f.em+DIAS*DIA>agora,
 de:x=>((x&&x.fotos)||[]).filter(f=>G.FOTOS.vale(f)),
 fim:f=>f.em+DIAS*DIA,
 // refazer a imagem também tira a localização e os outros dados que a câmera grava
 async reduz(arq){const im=await createImageBitmap(arq),ma=Math.max(im.width,im.height),mi=Math.min(im.width,im.height);let k=Math.min(1,Math.max(1600/ma,900/mi),4200/ma),q=.62,b;try{for(let i=0;i<7;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);b=await new Promise(r=>c.toBlob(r,'image/webp',q));if(b&&b.size<6e5)break;k*=.85;q=Math.max(.45,q-.05)}}finally{im.close()}if(!b||b.size>8e5)throw Error('foto');return b.arrayBuffer()},
 async poe(id,buf,up=''){await faz('readwrite',s=>s.put({id,b:buf,t:G.FOTOS.tipo(buf),up,uso:Date.now()}));if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})},
 tipo:b=>{const a=new Uint8Array(b,0,4);return a[0]===0x52?'image/webp':a[0]===0x89?'image/png':'image/jpeg'},
 async pega(id){try{return await faz('readonly',s=>s.get(id))||null}catch(e){return null}},
 async todas(){try{return await faz('readonly',s=>s.getAll())}catch(e){return[]}},
 async enviada(id,eid){const r=await G.FOTOS.pega(id);if(r)await faz('readwrite',s=>s.put({...r,up:eid}))},
 apaga:id=>faz('readwrite',s=>s.delete(id)).catch(()=>{}),
 zera:()=>faz('readwrite',s=>s.clear()).catch(()=>{}),
 async enxuga(eid){const L=(await G.FOTOS.todas()).filter(r=>r.up===eid).sort((a,b)=>b.uso-a.uso);for(const r of L.slice(GUARDA))await G.FOTOS.apaga(r.id)}};
if(typeof module!=='undefined')module.exports=G.FOTOS;
})(typeof window!=='undefined'?window:globalThis);
