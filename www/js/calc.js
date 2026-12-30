// Simuladores. Dinheiro em centavos, taxas em % (12.5 = 12,5%). Aportes no fim de cada mês.
(function(G){
const mensal=a=>Math.pow(1+a/100,1/12)-1, anual=m=>(Math.pow(1+m/100,12)-1)*100, R=Math.round;
function juros({ini=0,mes=0,taxa,por='a',n}){const i=por==='a'?mensal(taxa):taxa/100;let s=ini;const L=[{m:0,s:ini,inv:ini}];for(let k=1;k<=n;k++){s=s*(1+i)+mes;L.push({m:k,s:R(s),inv:ini+mes*k})}const inv=ini+mes*n;return{final:R(s),investido:inv,juros:R(s)-inv,serie:L}}
// imposto regressivo da renda fixa, por tempo de cada aporte
const aliq=d=>d<=180?22.5:d<=360?20:d<=720?17.5:15, dias=m=>Math.floor(m*365/12);
// LCI e LCA emitidas a partir de 2027 pagam 5% (Lei 15.588/2026)
const irLetra=hoje=>hoje<'2027-01-01'?0:5;
function renda({ini=0,mes=0,n,i,ir}){let bruto=0,imp=0;const inv=ini+mes*n;const poe=(v,k)=>{if(!v)return;const f=v*Math.pow(1+i,k),g=f-v;bruto+=f;imp+=g*(typeof ir==='function'?ir(dias(k)):ir)/100};poe(ini,n);for(let k=1;k<=n;k++)poe(mes,n-k);return{bruto:R(bruto),imposto:R(imp),liquido:R(bruto)-R(imp),ganho:R(bruto)-R(imp)-inv,investido:inv}}
function investe({ini,mes,n,cdi,cdb,lci,tr,selic,hoje}){const iC=p=>mensal(cdi)*p/100,pou=(selic>8.5?.005:mensal(selic*.7)),iP=(1+pou)*(1+tr/100)-1,l=irLetra(hoje),a={cdb:renda({ini,mes,n,i:iC(cdb),ir:aliq}),lci:renda({ini,mes,n,i:iC(lci),ir:l}),poup:renda({ini,mes,n,i:iP,ir:0})};
 // quanto a LCI/LCA precisa pagar do CDI para empatar com o CDB
 let x=0,y=300;for(let k=0;k<60;k++){const z=(x+y)/2;renda({ini,mes,n,i:iC(z),ir:l}).liquido<a.cdb.liquido?x=z:y=z}return{...a,empate:R((x+y)/2*10)/10,irCdb:aliq(dias(n)),irLci:l}}
function financia({valor,entrada=0,taxa,n,sis='sac',tr=0,seg=0,extra=0}){const P=valor-entrada,i=mensal(taxa);let s=P,tot=0,jur=0,cor=0;const L=[];const am0=P/n;
 for(let k=1;k<=n&&s>.5;k++){const c=s*tr/100;s+=c;cor+=c;const j=s*i,f=n-k+1,am=sis==='sac'?(tr?s/f:Math.min(am0,s)):(i?s*i/(1-Math.pow(1+i,-f))-j:s/f),x=Math.min(extra,Math.max(0,s-am)),p=am+j+seg;s-=am+x;jur+=j;tot+=p+x;L.push({m:k,p:R(p),x:R(x),s:R(Math.max(0,s))})}
 return{financiado:P,primeira:L[0].p,ultima:L[L.length-1].p,total:R(tot),juros:R(jur),correcao:R(cor),seguros:seg*L.length,meses:L.length,serie:L}}
// percentuais sobre a carta; a carta e a parcela sobem uma vez por ano
function consorcio({carta,n,adm,fr=0,seg=0,reaj=0,mc,proprio=0,emb=0,modo='prazo'}){const T=100+adm+fr;let pct=T/n,s=T,tot=0,ate=0,L=[],cred=0,lance=0,p2=null,sg=0;mc=Math.min(Math.max(1,mc),n);
 for(let k=1;k<=n&&s>1e-7;k++){const c=carta*Math.pow(1+reaj/100,Math.floor((k-1)/12)),q=Math.min(pct,s),sv=c*s/100*seg/100,p=c*q/100+sv;s-=q;tot+=p;sg+=sv;L.push({m:k,p:R(p),s:R(c*s/100)});if(k>mc&&p2===null)p2=R(p);
  if(k===mc){const lp=Math.min(proprio,s),le=Math.min(emb,s-lp);ate=tot;lance=c*lp/100;tot+=lance;s-=lp+le;cred=c*(1-le/100);L[L.length-1].s=R(c*s/100);if(modo==='parcela'&&k<n)pct=s/(n-k)}}
 return{parcela:L[0].p,depois:p2,credito:R(cred),ate:R(ate),lance:R(lance),total:R(tot),custo:R(tot)-R(cred),seguros:R(sg),meses:L.length,maior:Math.max(...L.map(x=>x.p)),serie:L}}
G.CALC={mensal,anual,juros,aliq,irLetra,renda,investe,financia,consorcio};if(typeof module!=='undefined')module.exports=G.CALC;
})(typeof window!=='undefined'?window:globalThis);
