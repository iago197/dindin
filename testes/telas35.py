from telas import *
from PIL import Image,ImageDraw
def T(g,s):g.locator(s).first.click(timeout=6000);g.wait_for_timeout(120)
def D(g,t):g.locator('dialog button',has_text=t).first.click(timeout=6000);g.wait_for_timeout(150)
def B(g,t):g.locator('#app button',has_text=t).first.click(timeout=6000);g.wait_for_timeout(150)
tx=lambda g,s='#app':g.inner_text(s).replace('\xa0',' ')
E_=lambda g:json.loads(g.evaluate('localStorage.getItem("dindin.estado")'))
IDB='''()=>FOTOS.todas().then(L=>L.map(r=>[r.id,r.b.byteLength,r.t]))'''
im=Image.new('RGB',(3000,4000),'#b9b2a6');d=ImageDraw.Draw(im);d.rectangle((700,250,2300,3750),fill='#fbfaf6')
for i in range(40):d.rectangle((850,400+i*80,850+((i*377)%900)+300,430+i*80),fill='#444');d.rectangle((1950,400+i*80,2150,430+i*80),fill='#444')
im.save('/tmp/nota.jpg',exif=(lambda x:(x.__setitem__(0x010F,'CAMERA-SECRETA'),x)[1])(Image.Exif()))
im.resize((500,4000)).save('/tmp/longa.jpg')
def poe(g,f='/tmp/nota.jpg'):g.locator('dialog .ib').first.click();g.set_input_files('#gal',f);g.wait_for_timeout(1300)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=pagina(b,estado());n0=len(E_(g)['itens'])
    T(g,'.fab');g.fill('#app .valor','5000');T(g,'.ct:has-text("Compras")');g.fill('#fd','Liquidificador');T(g,'#app [data-a=addfoto]');foto(g,'foto_op');eq('manter' in tx(g,'body').lower(),False,'não fala em manter');poe(g);eq(g.input_value('#app .valor').replace('\xa0',' '),'R$ 50,00','formulário preservado');eq(g.input_value('#fd'),'Liquidificador','descrição preservada')
    T(g,'#app [data-a=addfoto]');poe(g,'/tmp/longa.jpg');T(g,'#app [data-a=addfoto]');poe(g);eq(g.locator('#app [data-a=addfoto]').count(),0,'no máximo três');foto(g,'foto_form',True);T(g,'[data-a=tirafoto]');eq(g.locator('#app .ft:not(.mais)').count(),2,'tirou uma');eq('manter' in tx(g).lower(),False,'nem no formulário');T(g,'[data-a=forma][data-k=pix]');B(g,'Salvar')
    x=E_(g)['itens'][-1];eq((len(E_(g)['itens']),len(x['fotos']),sorted(x['fotos'][0])),(n0+1,2,['em','id']),'salvou');L=g.evaluate(IDB);eq(len(L),2,'só as duas no aparelho');eq(all(q[1]<600000 and q[2]=='image/webp' for q in L),True,f'comprimidas {L}');print('KB:',[q[1]//1024 for q in L])
    eq(g.evaluate("FOTOS.todas().then(L=>L.some(r=>new TextDecoder('latin1').decode(r.b).includes('CAMERA-SECRETA')))"),False,'sem dados da câmera')
    w=g.evaluate("FOTOS.todas().then(L=>Promise.all(L.map(r=>createImageBitmap(new Blob([r.b])).then(i=>[i.width,i.height]))))");eq([500,4000] in w,True,f'nota comprida continua legível {w}')
    T(g,'[data-t=extrato]');eq(g.locator('.li:has(small svg)').count(),1,'ícone no extrato');foto(g,'foto_extrato');T(g,'.li:has-text("Liquidificador")');g.wait_for_timeout(300);eq(g.locator('dialog img:not([hidden])').count(),2,'miniaturas');eq('manter' in tx(g,'dialog').lower(),False,'gasto aberto sem sugestão');foto(g,'foto_item')
    T(g,'dialog [data-a=verfoto] >> nth=1') if False else g.locator('dialog [data-a=verfoto]').nth(1).click();g.wait_for_timeout(300);eq('Será apagada em 18/04' in tx(g,'dialog'),True,'prazo: '+tx(g,'dialog')[:160]);foto(g,'foto_ver');D(g,'Manter esta foto');eq('não será apagada' in tx(g,'dialog'),True,'mantida');foto(g,'foto_mantida');T(g,'.fg img');eq(g.locator('.fg img.zz').count(),1,'amplia');D(g,'Voltar ao gasto')
    m=[bool(f.get('m')) for f in E_(g)['itens'][-1]['fotos']];eq(m,[False,True],'uma mantida');T(g,'dialog [data-a=verfoto]');D(g,'Apagar foto');D(g,'Cancelar');D(g,'Apagar foto');D(g,'Apagar foto');eq(len(E_(g)['itens'][-1]['fotos']),1,'apagou');eq(len(g.evaluate(IDB)),1,'e do aparelho');T(g,'dialog [data-a=addfoto]');poe(g);eq(len(E_(g)['itens'][-1]['fotos']),2,'adicionou no gasto salvo');T(g,'dialog [data-a=fecha]')
    # editar e desistir não perde foto
    T(g,'.li:has-text("Liquidificador")');D(g,'Editar');T(g,'[data-a=tirafoto]');T(g,'[data-a=volta]');eq((len(E_(g)['itens'][-1]['fotos']),len(g.evaluate(IDB))),(2,2),'desistiu da edição')
    # 91 dias depois: só a mantida
    e=E_(g);g.close();g=pagina(b,e,quando='2027-04-20T12:00:00-03:00');T(g,'[data-t=extrato]')
    for _ in range(3):T(g,'.topo [aria-label*="nterior"]')
    T(g,'.li:has-text("Liquidificador")');eq(g.locator('dialog [data-a=verfoto]').count(),1,'depois de 91 dias só a mantida');T(g,'dialog [data-a=verfoto]');g.wait_for_timeout(200);eq('não está neste celular' in tx(g,'dialog'),True,'sem a imagem, explica');g.close()
    # nota: guarda sempre, mesmo sem conseguir ler
    g=pagina(b,estado());g.evaluate("NATIVO.leNota=async()=>[['VALOR TOTAL R$',0,60],['23,90',300,62]].map(([t,x,y])=>({t,x,y,w:100,h:20}))");T(g,'.fab');T(g,'[data-a=nota]');foto(g,'foto_nota_op');poe(g);eq((g.input_value('#app .valor').replace('\xa0',' '),g.locator('#app .ft:not(.mais)').count()),('R$ 23,90',1),'nota lida com a foto');foto(g,'foto_nota',True)
    T(g,'[data-a=volta]');g.evaluate("NATIVO.leNota=async()=>[]");T(g,'.fab');T(g,'[data-a=nota]');poe(g);eq('A foto ficou guardada' in tx(g,'dialog'),True,'não leu, mas guardou');D(g,'Entendi');eq(g.locator('#app .ft:not(.mais)').count(),1,'está no formulário')
    open('/tmp/ruim.jpg','w').write('x');T(g,'#app [data-a=addfoto]');poe(g,'/tmp/ruim.jpg');eq('Não consegui guardar' in tx(g,'dialog'),True,'arquivo ruim')
    g=pagina(b,estado('escuro'),w=320,h=640);T(g,'.fab');T(g,'#app [data-a=addfoto]');poe(g);larg(g,'320 form');foto(g,'foto_320',True)
    b.close()
print('ok',OK[0]);print('\n'.join(ERR) or 'sem falhas')
