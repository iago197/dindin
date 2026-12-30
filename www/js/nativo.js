// Armazenamento no aparelho, compartilhamento de arquivos e botão voltar.
(function(G){const CH='dindin.estado',cap=()=>!!(G.Capacitor&&G.Capacitor.isNativePlatform&&G.Capacitor.isNativePlatform()),pl=n=>G.Capacitor&&G.Capacitor.Plugins&&G.Capacitor.Plugins[n];let tela;
const b64=t=>{let s='';const a=new TextEncoder().encode(t);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
const abre=t=>{try{const o=t?JSON.parse(t):null;return o&&Array.isArray(o.itens)?o:null}catch(e){return null}};
G.NATIVO={cap,
 cor(hex,claro){if(cap())try{tela=tela||G.Capacitor.registerPlugin('Tela');tela.cor({hex,claro}).catch(()=>{})}catch(e){}},
 // duas cópias no aparelho; vale a mais recente que estiver inteira
 async ler(){let a=null,b=null;try{a=abre(localStorage.getItem(CH))}catch(e){}if(cap()&&pl('Preferences'))try{b=abre((await pl('Preferences').get({key:CH})).value)}catch(e){}return a&&b?((b.salvo||0)>(a.salvo||0)?b:a):a||b},
 async gravar(o){const t=JSON.stringify(o);let ok=false;try{localStorage.setItem(CH,t);ok=true}catch(e){}if(cap()&&pl('Preferences'))try{await pl('Preferences').set({key:CH,value:t});ok=true}catch(e){}return ok},
 async apagar(){try{localStorage.removeItem(CH)}catch(e){}if(cap()&&pl('Preferences'))await pl('Preferences').remove({key:CH})},
 async compartilhar(nome,texto,tipo){if(cap()){const r=await pl('Filesystem').writeFile({path:nome,data:b64(texto),directory:'CACHE'});await pl('Share').share({title:nome,files:[r.uri]});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:tipo}));a.download=nome;a.click()},
 voltar(fn){const A=pl('App');if(cap()&&A)A.addListener('backButton',fn)},retomar(fn){const A=pl('App');if(cap()&&A)A.addListener('resume',fn);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fn()})},sair(){const A=pl('App');if(A)A.minimizeApp()}};
})(window);
