// Barras (simples ou empilhadas). Cada coluna inteira é a área de toque.
(function(G){const teto=v=>{if(v<=0)return 100;const p=Math.pow(10,Math.floor(Math.log10(v)));for(const k of[1,1.5,2,3,4,5,6,8,10])if(k*p>=v)return k*p;return 10*p};
const curto=c=>{const v=c/100;return v>=1e6?(v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':v>=1000?(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil':Math.round(v).toLocaleString('pt-BR')};
// cols:[{r,v:[..],sub,desc}]
G.GRAF={barras(cols,{sel=-1,linha=null,larg=300}={}){const H=132,n=cols.length,E=40,pas=Math.max(20.5,(larg-E-2)/n),W=Math.max(larg-E,Math.ceil(pas*n)),w=Math.min(26,pas-5),mx=teto(Math.max(...cols.map(c=>c.v.reduce((a,b)=>a+Math.max(0,b),0)),linha||0)),y=v=>8+(H-8)*(1-v/mx);
 const g=[.5,1].map(k=>`<line class="gl" x1="0" x2="${W}" y1="${y(mx*k)}" y2="${y(mx*k)}"/>`).join('');
 const b=cols.map((c,i)=>{let base=0,o='';const x=i*pas+(pas-w)/2,ult=c.v.reduce((a,v,j)=>v>0?j:a,-1);c.v.forEach((v,j)=>{if(v<=0)return;const y0=y(base)-(base?2:0),y1=Math.min(y(base+v),y0-1),h=y0-y1,r=j===ult?Math.min(4,h):0;o+=`<path class="s${j+1}" d="M${x.toFixed(1)} ${y0.toFixed(1)}v${(-(h-r)).toFixed(1)}q0-${r} ${r}-${r}h${(w-2*r).toFixed(1)}q${r} 0 ${r} ${r}v${(h-r).toFixed(1)}z"/>`;base+=v});
  return`<g class="col${i===sel?' sel':''}" data-a="col" data-i="${i}" role="button" tabindex="0" aria-label="${c.desc}"><rect class="alvo" x="${i*pas}" y="0" width="${pas}" height="${H+36}"/>${o}<text x="${i*pas+pas/2}" y="${H+15}">${c.r}</text>${c.sub?`<text class="an" ${i===0?'style="text-anchor:start"':i===n-1?'style="text-anchor:end"':''} x="${i===0?0:i===n-1?W:i*pas+pas/2}" y="${H+29}">${c.sub}</text>`:''}</g>`}).join('');
 const l=linha?`<line class="md" x1="0" x2="${W}" y1="${y(linha)}" y2="${y(linha)}"/>`:'';
 return`<div class="graf"><svg class="eixo" width="${E}" height="${H+36}">${[0,.5,1].map(k=>`<text x="${E-6}" y="${y(mx*k)+4}">${curto(mx*k)}</text>`).join('')}</svg><div class="rol"><svg width="${W}" height="${H+36}" role="group">${g}${b}${l}<line class="bs" x1="0" x2="${W}" y1="${H}" y2="${H}"/></svg></div></div>`}};
})(window);
