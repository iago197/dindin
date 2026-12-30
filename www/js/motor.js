// Regras do dinheiro. Valores em centavos, meses como 'AAAA-MM', datas como 'AAAA-MM-DD'.
// Tudo conta no mês em que o dinheiro sai da conta; cartão conta no mês em que a fatura vence.
(function(G){
const num=m=>+m.slice(0,4)*12+ +m.slice(5,7)-1, mes=i=>`${String(Math.floor(i/12)).padStart(4,'0')}-${String(i%12+1).padStart(2,'0')}`;
const soma=(m,k)=>mes(num(m)+k), ultimo=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
const dataEm=(m,d)=>`${m}-${String(Math.min(d,ultimo(m))).padStart(2,'0')}`;
const vivo=x=>!x.del;
// o cartão guarda versões de fechamento/vencimento, para uma mudança não mexer no passado
function regra(c,data){let r=c.vs[0];for(const v of c.vs)if(v.de<=data)r=v;return r}
function faturaMes(c,data){const r=regra(c,data),m=data.slice(0,7),d=+data.slice(8),f=Math.min(r.f,ultimo(m)),fecha=d>=f?soma(m,1):m;return r.v>r.f?fecha:soma(fecha,1)}
function faturaDatas(c,m){const r=regra(c,m+'-28');return{fecha:dataEm(r.v>r.f?m:soma(m,-1),r.f),vence:dataEm(m,r.v)}}
function parcelas(total,n){const b=Math.floor(total/n),r=total-b*n;return Array.from({length:n},(_,i)=>b+(i<r?1:0))}
function valorFixo(f,m){let v=f.vs[0].v;for(const x of f.vs)if(x.de<=m)v=x.v;const e=f.exc&&f.exc[m];return e&&e.v!=null?e.v:v}
function mesesFixo(f,fim){const o=[];const a=f.ate&&f.ate<fim?f.ate:fim;for(let i=num(f.de);i<=num(a);i++){const m=mes(i);if(!(f.exc&&f.exc[m]&&f.exc[m].pular))o.push(m)}return o}
// todas as ocorrências, já no mês em que contam
function indice(E,hoje){
 const cur=hoje.slice(0,7),fim=soma(cur,12),G_={},N_={},pg=(m,o)=>(G_[m]=G_[m]||[]).push(o),pe=(m,o)=>(N_[m]=N_[m]||[]).push(o),C=Object.fromEntries(E.cartoes.map(c=>[c.id,c]));
 for(const x of E.itens){if(!vivo(x))continue;
  const b={id:x.id,cat:x.cat,forma:x.forma,cartao:x.forma==='cartao'?x.cartao:null,p:x.p,d:x.d||''};
  if(x.t==='e'){pe(x.data.slice(0,7),{...b,v:x.v,data:x.data,tipo:'avulsa'});continue}
  if(x.t==='f'){for(const m of mesesFixo(x,fim)){const data=dataEm(m,x.dia),e=x.exc&&x.exc[m],est=!!x.est&&!(e&&e.v!=null),o={...b,v:valorFixo(x,m),data,ref:m,est,tipo:x.tp==='e'?(est?'estimada':'certa'):'fixo'};
    if(x.tp==='e')pe(m,o);else pg(b.cartao&&C[b.cartao]?faturaMes(C[b.cartao],data):m,o)}continue}
  const n=x.n||1,k0=x.k0||1,s=x.estorno?-1:1,vs=parcelas(x.v,n),ini=x.ini||x.data.slice(0,7),a=x.antec;
  for(let k=k0;k<=n;k++){if(a&&k>=a.k)break;const m=soma(ini,k-k0);pg(m,{...b,v:s*vs[k-1],data:x.data,venc:b.cartao?null:(k===k0&&k0===1?x.data:dataEm(m,+x.data.slice(8))),k,n,tipo:n>1?'parcela':'avulso',estorno:!!x.estorno})}
  if(a)pg(a.mes,{...b,v:a.v,data:a.data||x.data,k:a.k,n,antec:true,tipo:'parcela'});
 }
 return{g:G_,e:N_,cur,hoje}
}
const tot=L=>(L||[]).reduce((s,o)=>s+o.v,0);
function resumo(I,m){const g=I.g[m]||[],e=I.e[m]||[],real=e.filter(o=>o.tipo!=='estimada'&&o.data<=I.hoje),certas=tot(e.filter(o=>o.tipo==='certa')),avu=tot(e.filter(o=>o.tipo==='avulsa')),est=tot(e.filter(o=>o.tipo==='estimada'));
 const cats={};for(const o of g)cats[o.cat]=(cats[o.cat]||0)+o.v;
 return{gastos:tot(g),entrou:tot(real),esperado:certas+Math.max(avu,est),temEst:est>0||certas+avu>tot(real),cats:Object.entries(cats).filter(c=>c[1]!==0).sort((a,b)=>b[1]-a[1]),lista:g,entradas:e}}
// média do dia a dia: gastos avulsos dos últimos três meses fechados que têm registro
function media(I){const v=[1,2,3].map(k=>(I.g[soma(I.cur,-k)]||[]).filter(o=>o.tipo==='avulso')).filter(L=>L.length).map(tot);return v.length?Math.max(0,Math.round(v.reduce((a,b)=>a+b,0)/v.length)):0}
function mediaCats(I){const v=[1,2,3].map(k=>(I.g[soma(I.cur,-k)]||[]).filter(o=>o.tipo==='avulso')).filter(L=>L.length),c={};for(const L of v)for(const o of L)c[o.cat]=(c[o.cat]||0)+o.v;return Object.entries(c).map(([k,t])=>[k,Math.round(t/v.length)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])}
function previsao(I,n=12){const md=media(I);return Array.from({length:n},(_,i)=>{const m=soma(I.cur,i+1),g=I.g[m]||[],T=t=>tot(g.filter(o=>o.tipo===t)),fixos=T('fixo'),parc=T('parcela'),lanc=T('avulso'),dia=Math.max(md,lanc),r=resumo(I,m),tem=(I.e[m]||[]).length>0;
 return{mes:m,fixos,parc,lanc,certo:fixos+parc+lanc,dia,ent:tem?r.esperado:null,sobra:tem?r.esperado-fixos-parc-dia:null}})}
function primeiro(I){const k=Object.keys(I.g).filter(m=>I.g[m].length&&m<=I.cur).sort();return k[0]||I.cur}
function historico(I,{de,ate,cat,p,forma,cartao,por='mes'}={}){
 const p0=primeiro(I);de=!de||de<p0?p0:de;ate=!ate||ate>I.cur?I.cur:ate;const ok=o=>(!cat||o.cat===cat)&&(!p||o.p===p)&&(!forma||o.forma===forma)&&(!cartao||o.cartao===cartao),B=[],cats={};let t=0;
 for(let i=num(de);i<=num(ate);i++){const m=mes(i),L=(I.g[m]||[]).filter(ok),v=tot(L);t+=v;for(const o of L)cats[o.cat]=(cats[o.cat]||0)+o.v;const c=por==='ano'?m.slice(0,4):m,u=B[B.length-1];if(u&&u.c===c)u.v+=v;else B.push({c,v})}
 const F=[];for(let i=num(de);i<=num(ate);i++)if(mes(i)!==I.cur)F.push(tot((I.g[mes(i)]||[]).filter(ok)));
 return{barras:B,total:t,media:F.length?Math.round(F.reduce((a,b)=>a+b,0)/F.length):null,maior:B.reduce((a,b)=>!a||b.v>a.v?b:a,null),cats:Object.entries(cats).filter(c=>c[1]>0).sort((a,b)=>b[1]-a[1]),de,ate}}
// parcelamentos com algo a pagar deste mês em diante
function andamento(E,I){return E.itens.filter(x=>vivo(x)&&x.t==='g'&&(x.n||1)>1&&!x.antec).map(x=>{const vs=parcelas(x.v,x.n),k0=x.k0||1,ini=x.ini||x.data.slice(0,7),k=Math.max(k0,k0+num(I.cur)-num(ini)),fim=soma(ini,x.n-k0),q=Math.max(0,x.n-k+1);return{x,k,n:x.n,vp:vs[Math.min(k,x.n)-1],falta:vs.slice(k-1).reduce((a,b)=>a+b,0),qtd:q,fim,pagas:k-1}}).filter(a=>a.qtd>0).sort((a,b)=>a.fim<b.fim?-1:1)}
function vencer(E,I,pagas,antes=5,depois=15){const d=(k)=>{const t=new Date(I.hoje+'T12:00');t.setDate(t.getDate()+k);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`},a=d(-antes),b=d(depois),O=[];
 for(const m of [soma(I.cur,-1),I.cur,soma(I.cur,1)]){const g=I.g[m]||[];
  for(const c of E.cartoes){const L=g.filter(o=>o.cartao===c.id);if(!L.length)continue;const v=faturaDatas(c,m).vence,k=c.id+'|'+m;if(v>=a&&v<=b&&!pagas[k]&&tot(L)>0)O.push({k,fatura:c.id,mes:m,d:c.n,data:v,v:tot(L)})}
  for(const o of g){if(o.cartao)continue;const dt=o.tipo==='fixo'?o.data:o.venc;if(!dt||(o.forma==='debito'&&dt<I.hoje)||(o.tipo==='avulso'&&dt<=I.hoje)||(o.tipo==='parcela'&&o.k===1&&dt<=I.hoje))continue;const k=o.id+'|'+m;if(dt>=a&&dt<=b&&!pagas[k])O.push({k,id:o.id,mes:m,d:o.d,cat:o.cat,data:dt,v:o.v,est:o.est})}}
 return O.sort((x,y)=>x.data<y.data?-1:1)}
// tetos: cartão pela fatura aberta (tudo o que está nela); geral pelas compras do dia a dia feitas no mês
const NIVEIS=[50,70,85,95,100],difDias=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
function tetos(E,I){const h=I.hoje,O=[],por=(k,tipo,nome,mes,v,usado,ate,dias)=>{const pct=usado/v*100,falta=v-usado;O.push({k,tipo,nome,mes,v,usado,ate,dias,pct:usado>=v?Math.max(100,Math.floor(pct)):Math.max(0,Math.floor(pct)),falta,porDia:falta>0?Math.floor(falta/Math.max(1,dias)):0,nivel:NIVEIS.filter(n=>pct>=n).pop()||0})};
 for(const c of E.cartoes)if(!c.arq&&c.teto>0){const m=faturaMes(c,h),f=faturaDatas(c,m).fecha;por(c.id,'cartao',c.n,m,c.teto,tot((I.g[m]||[]).filter(o=>o.cartao===c.id)),f,difDias(h,f))}
 const g=E.marcas.find(x=>x.id==='teto-geral');if(g&&g.on&&g.v>0){const m=h.slice(0,7),u=E.itens.filter(x=>vivo(x)&&x.t==='g'&&(x.n||1)===1&&x.data.slice(0,7)===m).reduce((s,x)=>s+(x.estorno?-x.v:x.v),0),f=dataEm(m,31);por('geral','geral','Dia a dia',m,g.v,u,f,difDias(h,f)+1)}
 return O}
// metas: o guardado é a soma dos depósitos (retiradas são negativas)
function meta(E,x,hoje){const L=E.deps.filter(d=>!d.del&&d.meta===x.id),tem=tot(L),falta=Math.max(0,x.v-tem),r={tem,falta,pct:x.v>0?Math.max(0,Math.min(100,Math.floor(tem/x.v*100))):0,ok:tem>=x.v,lista:[...L].sort((a,b)=>a.data<b.data?1:-1)};
 if(x.ate&&falta){const k=num(x.ate)-num(hoje.slice(0,7));r.meses=k;r.porMes=k>0?Math.ceil(falta/k):null}return r}
const somaDia=(d,n)=>{const t=new Date(d+'T12:00');t.setDate(t.getDate()+n);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
G.MOTOR={meta,tetos,somaDia,NIVEIS,num,mes,soma,ultimo,dataEm,faturaMes,faturaDatas,regra,parcelas,valorFixo,indice,tot,resumo,media,mediaCats,previsao,historico,primeiro,andamento,vencer};
if(typeof module!=='undefined')module.exports=G.MOTOR;
})(typeof window!=='undefined'?window:globalThis);
