// Recebe o log do Android com as linhas lidas da foto e confere o que o app entenderia.
const F=require('../www/js/fatura.js'),fs=require('fs');const L=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(l=>l.includes('DINDIN_NOTA')).map(l=>JSON.parse(l.slice(l.indexOf('{'))));console.log(L.map(l=>`${l.x},${l.y},${l.w}x${l.h} ${l.t}`).join('\n'));
const n=F.nota(L,'2027-01-18');console.log('RESULTADO',JSON.stringify(n));if(n.v!==5380||n.data!=='2027-01-15'||!/estrela/i.test(n.nome)||n.forma!=='debito'){console.log('not ok nota');process.exit(1)}console.log('ok nota');
