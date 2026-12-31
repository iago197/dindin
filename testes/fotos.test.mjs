import t from 'node:test';import A from 'node:assert/strict';import{destino}from'../worker/index.js';import{createRequire}from'node:module';
const F=createRequire(import.meta.url)('../www/js/fotos.js'),D=864e5,h=Date.UTC(2027,5,1),i=(f,o={})=>({id:'i',fotos:[{id:'a',...f}],...o});
t('foto vencida sai, foto mantida fica',()=>{A.equal(destino('a',i({em:h-91*D}),h),0);A.equal(destino('a',i({em:h-400*D,m:true}),h),h+7*D)});
t('deixou de manter: conta 90 dias de novo',()=>A.equal(destino('a',i({em:h-2*D}),h),h+88*D));
t('sem gasto, fora do gasto ou gasto apagado há mais de 30 dias: sai mesmo se mantida',()=>{A.equal(destino('a',undefined,h),0);A.equal(destino('b',i({em:h,m:true}),h),0);A.equal(destino('a',i({em:h,m:true},{del:h-31*D}),h),0);A.equal(destino('a',i({em:h,m:true},{del:h-5*D}),h),h+7*D)});
t('relógio do celular adiantado não segura a foto para sempre',()=>A.equal(destino('a',i({em:h+900*D}),h),h+90*D));
t('no app, some da tela no mesmo prazo',()=>{A.equal(F.vale({em:h-89*D},h),true);A.equal(F.vale({em:h-90*D},h),false);A.equal(F.vale({em:h-900*D,m:true},h),true);A.equal(F.de({}).length,0)});
