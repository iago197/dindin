// Armazenamento no aparelho, compartilhamento de arquivos e botão voltar.
(function(G){const CH='dindin.estado',cap=()=>!!(G.Capacitor&&G.Capacitor.isNativePlatform&&G.Capacitor.isNativePlatform()),pl=n=>G.Capacitor&&G.Capacitor.Plugins&&G.Capacitor.Plugins[n];let tela,leitor,ouvindo=false;
const b64=t=>{let s='';const a=new TextEncoder().encode(t);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
const abre=t=>{try{const o=t?JSON.parse(t):null;return o&&Array.isArray(o.itens)?o:null}catch(e){return null}};
const SY='dindin.sync';
G.NATIVO={cap,
 async lerSync(){let t=null;try{t=localStorage.getItem(SY)}catch(e){}if(!t&&cap()&&pl('Preferences'))try{t=(await pl('Preferences').get({key:SY})).value}catch(e){}try{const s=t?JSON.parse(t):null;return s&&s.eid?s:null}catch(e){return null}},
 gravarSync(s){try{if(s)localStorage.setItem(SY,JSON.stringify(s));else localStorage.removeItem(SY)}catch(e){}if(cap()&&pl('Preferences')){const p=pl('Preferences');(s?p.set({key:SY,value:JSON.stringify(s)}):p.remove({key:SY})).catch(()=>{})}},
 async texto(t){if(cap())await pl('Share').share({text:t});else if(navigator.share)await navigator.share({text:t});else await navigator.clipboard.writeText(t)},
 cor(hex,claro){if(cap())try{tela=tela||G.Capacitor.registerPlugin('Tela');tela.cor({hex,claro}).catch(()=>{})}catch(e){}},
 // duas cópias no aparelho; vale a mais recente que estiver inteira
 async ler(){let a=null,b=null;try{a=abre(localStorage.getItem(CH))}catch(e){}if(cap()&&pl('Preferences'))try{b=abre((await pl('Preferences').get({key:CH})).value)}catch(e){}return a&&b?((b.salvo||0)>(a.salvo||0)?b:a):a||b},
 async gravar(o){const t=JSON.stringify(o);let ok=false;try{localStorage.setItem(CH,t);ok=true}catch(e){}if(cap()&&pl('Preferences'))try{await pl('Preferences').set({key:CH,value:t});ok=true}catch(e){}return ok},
 async apagar(){try{localStorage.removeItem(CH)}catch(e){}if(cap()&&pl('Preferences'))await pl('Preferences').remove({key:CH})},
 async compartilhar(nome,texto,tipo){if(cap()){const r=await pl('Filesystem').writeFile({path:nome,data:b64(texto),directory:'CACHE'});await pl('Share').share({title:nome,files:[r.uri]});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:tipo}));a.download=nome;a.click()},
 // L: [{id,quando:Date,titulo,texto}]. Sem valores no aviso, porque ele aparece com a tela bloqueada
 async avisos(L,pedir){const P=pl('LocalNotifications');if(!cap()||!P)return'web';try{const p=await P.getPending();if(p.notifications.length)await P.cancel({notifications:p.notifications.map(n=>({id:n.id}))});if(!L.length)return'ok';const st=(await (pedir?P.requestPermissions():P.checkPermissions())).display;if(st!=='granted')return'negado';await P.createChannel({id:'contas',name:'Lembretes',importance:4});await P.schedule({notifications:L.map(n=>({id:n.id,channelId:'contas',title:n.titulo,body:n.texto,schedule:n.todo?{on:n.todo,allowWhileIdle:true}:{at:n.quando,allowWhileIdle:true}}))});return'ok'}catch(e){return'erro'}},
 // foto da nota: reduz, lê no aparelho e apaga o temporário da câmera
 async leNota(arq){const im=await createImageBitmap(arq),k=Math.min(1,2200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();try{if(!cap())throw Error('web');leitor=leitor||G.Capacitor.registerPlugin('Leitor');return(await leitor.ler({dados:c.toDataURL('image/jpeg',.9).split(',')[1]})).linhas}finally{this.limpaFotos()}},
 async limpaFotos(){if(!cap())return;try{const F=pl('Filesystem'),r=await F.readdir({path:'Pictures',directory:'EXTERNAL'});for(const f of r.files)await F.deleteFile({path:'Pictures/'+f.name,directory:'EXTERNAL'}).catch(()=>{})}catch(e){}},
 // aviso na hora (teto). Também sem valores
 async avisa(id,titulo,texto){const P=pl('LocalNotifications');if(!cap()||!P)return;try{if((await P.checkPermissions()).display!=='granted')return;await P.createChannel({id:'teto',name:'Teto de gastos',importance:5});await P.schedule({notifications:[{id,channelId:'teto',title:titulo,body:texto}]})}catch(e){}},
 async permite(){const P=pl('LocalNotifications');if(!cap()||!P)return true;try{return(await P.requestPermissions()).display==='granted'}catch(e){return false}},
 // registra este celular para receber avisos com o app fechado
 async push(token,chegou){const P=pl('PushNotifications');if(!cap()||!P||!G.PUSH||!G.PUSH.ligado)return;try{if((await P.checkPermissions()).receive!=='granted')return;if(!ouvindo){ouvindo=true;await P.addListener('registration',t=>token(t.value));await P.addListener('registrationError',()=>{});await P.addListener('pushNotificationReceived',m=>chegou(m.title||'',m.body||''));await P.createChannel({id:'teto',name:'Teto de gastos',importance:5})}await P.register()}catch(e){}},
 fila(L){try{if(L)localStorage.setItem('dindin.fila',JSON.stringify(L));return JSON.parse(localStorage.getItem('dindin.fila')||'[]')}catch(e){return L||[]}},
 voltar(fn){const A=pl('App');if(cap()&&A)A.addListener('backButton',fn)},retomar(fn){const A=pl('App');if(cap()&&A)A.addListener('resume',fn);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fn()})},sair(){const A=pl('App');if(A)A.minimizeApp()}};
})(window);
