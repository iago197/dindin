// Recebe o log do Android com as linhas lidas das fotos e confere o que o app entenderia.
const F=require('../www/js/fatura.js'),fs=require('fs'),L=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(l=>l.includes('DINDIN_NOTA')).map(l=>JSON.parse(l.slice(l.indexOf('{'))));let ok=true;
for(const [arq,v,data,nome,forma] of [['nota.jpg',5380,'2027-01-15',/estrela/i,'debito'],['nota2.jpg',4735,'2027-01-03',/lua nova/i,'pix']]){const M=L.filter(l=>l.arq===arq),n=F.nota(M,'2027-01-18'),b=n.v===v&&n.data===data&&nome.test(n.nome)&&n.forma===forma;ok=ok&&b;console.log('RESULTADO',arq,b?'certo':'ERRADO',JSON.stringify(n),'graus',M.map(l=>l.a).join(' '));if(!b)console.log(M.map(l=>`${l.x},${l.y},${l.w}x${l.h} ${l.t}`).join('\n'))}
process.exit(ok?0:1);
