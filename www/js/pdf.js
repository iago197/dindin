// Lê o texto de um PDF letra por letra, com posição. Alguns bancos gravam cada letra separada,
// então as palavras são remontadas pela distância real entre as letras.
(function(G){
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
function letras(o,OPS){const L=[];let ctm=[1,0,0,1,0,0],pilha=[],tm=ctm,lm=ctm,fs=1,cs=0,ws=0,hs=1,ld=0;const I=[1,0,0,1,0,0];
 for(let i=0;i<o.fnArray.length;i++){const a=o.argsArray[i];switch(o.fnArray[i]){
  case OPS.save:pilha.push([ctm,fs,cs,ws,hs,ld]);break;case OPS.restore:if(pilha.length)[ctm,fs,cs,ws,hs,ld]=pilha.pop();break;
  case OPS.transform:ctm=mul(ctm,a);break;case OPS.paintFormXObjectBegin:pilha.push([ctm,fs,cs,ws,hs,ld]);if(a[0])ctm=mul(ctm,Array.from(a[0]));break;case OPS.paintFormXObjectEnd:if(pilha.length)[ctm,fs,cs,ws,hs,ld]=pilha.pop();break;
  case OPS.beginText:tm=lm=I;break;case OPS.setFont:fs=a[1];break;case OPS.setCharSpacing:cs=a[0];break;case OPS.setWordSpacing:ws=a[0];break;case OPS.setHScale:hs=a[0]/100;break;case OPS.setLeading:ld=-a[0];break;
  case OPS.setTextMatrix:tm=lm=Array.from(a.length===1?a[0]:a);break;case OPS.moveText:lm=mul(lm,[1,0,0,1,a[0],a[1]]);tm=lm;break;case OPS.setLeadingMoveText:ld=a[1];lm=mul(lm,[1,0,0,1,a[0],a[1]]);tm=lm;break;case OPS.nextLine:lm=mul(lm,[1,0,0,1,0,ld]);tm=lm;break;
  case OPS.showText:for(const g of a[0]){if(typeof g==='number'){tm=mul(tm,[1,0,0,1,-g/1000*fs*hs,0]);continue}if(!g)continue;const m=mul(ctm,tm),w=(g.width||0)/1000*fs*hs,t=Math.hypot(m[2],m[3])*fs,sx=Math.hypot(m[0],m[1]);if(g.unicode&&g.unicode.trim()&&Math.abs(m[1])<Math.abs(m[0])*.1)L.push({c:g.unicode,x:m[4],y:m[5],w:w*sx,t});tm=mul(tm,[1,0,0,1,w+(cs+(g.isSpace?ws:0))*hs,0])}break}}
 return L}
// junta letras em pedaços: mesma linha e sem vão grande (vão > 1,4 letra separa colunas)
function pedacos(L,esp=.2){const R=[],lin=[];for(const l of [...L].sort((a,b)=>b.y-a.y)){const u=lin.find(q=>Math.abs(q.y-l.y)<Math.max(1.2,l.t*.22));if(u)u.l.push(l);else{lin.push({y:l.y,l:[l]});if(lin.length>6)lin.shift();R.push(lin[lin.length-1])}}
 return R.map(q=>{q.l.sort((a,b)=>a.x-b.x);const P=[];let p=null;for(const l of q.l){const v=p?l.x-p.f:0;if(p&&v<l.t*1.4){if(l.x<p.ux+l.w*.25&&l.c===p.uc)continue;p.s+=(v>l.t*esp?' ':'')+l.c;p.f=l.x+l.w}else P.push(p={s:l.c,x:l.x,f:l.x+l.w});p.ux=l.x;p.uc=l.c}return{y:q.y,p:P}}).sort((a,b)=>b.y-a.y)}
async function lePdf(lib,dados,senha){const doc=await lib.getDocument({data:dados,password:senha,isEvalSupported:false,verbosity:0,...(G.document?{}:{useSystemFonts:true})}).promise,P=[];try{for(let i=1;i<=Math.min(doc.numPages,30);i++){const pg=await doc.getPage(i);P.push(pedacos(letras(await pg.getOperatorList(),lib.OPS)));pg.cleanup()}}finally{doc.destroy()}return P}
G.PDFTXT={letras,pedacos,lePdf};if(typeof module!=='undefined')module.exports=G.PDFTXT;
})(typeof window!=='undefined'?window:globalThis);
