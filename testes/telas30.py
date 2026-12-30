from telas import *
import datetime
def T(g,s):g.locator(s).first.click(timeout=6000);g.wait_for_timeout(90)
def D(g,t):g.locator('dialog button',has_text=t).first.click();g.wait_for_timeout(90)
def B(g,t):g.locator('#app button',has_text=t).first.click();g.wait_for_timeout(90)
tx=lambda g,s='#app':g.inner_text(s).replace('\xa0',' ')
E_=lambda g:json.loads(g.evaluate('localStorage.getItem("dindin.estado")'))
def pdf(b,arq,itens,total,venc='17/01/2027',fech='10/02/2027'):
    # mesmo desenho das faturas reais, com cada letra gravada separada
    h=['<style>@page{size:595px 842px;margin:0}body{margin:0;font:6.5px Arial}i{position:absolute;font-style:normal;white-space:pre}p{page-break-after:always;height:842px;margin:0;position:relative}</style><p>']
    def t(x,y,s):
        h.append(f'<i style="left:{x}px;top:{y}px;letter-spacing:.5px">{s}</i>')
    t(60,60,f'Vencimento: {venc}');t(60,75,f'Emissão: {venc}');t(60,90,f'fechamento: {fech}');h.append('</p><p>')
    for c in range(2):
        x=60+c*260;t(x,40,'Lançamentos: compras e saques');t(x,52,'DATA');t(x+40,52,'ESTABELECIMENTO')
        if c==0:t(x,46,'ANDRESSA SILVA')
        for i,(d,n,v,k) in enumerate(itens[c::2]):t(x,64+i*20,d);t(x+40,64+i*20,n);t(x+205,64+i*20,v);t(x+40,73+i*20,k)
    t(320,64+len(itens)*10+30,'Total dos lançamentos atuais');t(525,64+len(itens)*10+30,total);h.append('</p>')
    g=b.new_page();g.set_content(''.join(h));g.pdf(path=arq,prefer_css_page_size=True);g.close()
IT=[('05/01','DL *UberRidesS','30,00','transporte SAO PAULO'),('06/01','LOJA ESTRANHACAMPINASBRA','50,00','outros CAMPINAS'),('07/01','LOJA ESTRANHACAMPINASBRA','25,00','outros CAMPINAS'),('02/07','CURSO XYZ 07/12','100,00','educacao TIMBIRAS'),('20/12','SUPERMERCADO SOL','1.234,56','supermercado SAO PAULO'),('08/01','CANCELAMENTO DE COMPRA','-50,00','outros CAMPINAS')]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pdf(b,'/tmp/f1.pdf',IT,'1.389,56');pdf(b,'/tmp/f2.pdf',IT,'1.400,00');pdf(b,'/tmp/f3.pdf',[('15/01','LOJA ESTRANHACAMPINASBRA','40,00','outros CAMPINAS'),('02/07','CURSO XYZ 08/12','100,00','educacao TIMBIRAS')],'140,00','17/02/2027','10/03/2027')
    z=dict(v=1,eu='p1',pessoas=[dict(id='p1',n='Iago'),dict(id='p2',n='Andressa')],cats=estado()['cats'],cartoes=[],itens=[],metas=[],deps=[],marcas=[],cfg=dict(tema='claro'),salvo=1)
    g=pagina(b,z);T(g,'[data-t=contas]')
    def manda(f):g.set_input_files('#arqf',f);g.wait_for_timeout(1500)
    manda('/tmp/f1.pdf');g.wait_for_selector('dialog #dn',timeout=15000);eq((g.input_value('#dn'),g.input_value('dialog [data-d=f]'),g.input_value('dialog [data-d=v]')),('Itaú','10','17'),'cartão já preenchido pela fatura');D(g,'Salvar');eq('Bate com o total do banco' in tx(g),True,'confere: '+tx(g)[:200]);eq('6: R$ 1.390' in tx(g),True,'seis novos');foto(g,'imp_claro',True)
    T(g,'.li:has-text("Loja Estranha")');foto(g,'imp_item');g.fill('#im','Loja do João');T(g,'dialog .ct:has-text("Compras")');D(g,'Salvar');eq(tx(g).count('Loja do João'),2,'aplicou às duas');T(g,'.li:has-text("Cancelamento")');D(g,'Não importar');eq('5: R$ 1.440' in tx(g),True,'um de fora');T(g,'.li:has-text("Cancelamento")');D(g,'Voltar a importar')
    B(g,'Importar 6');eq('R$ 1.389,56' in tx(g),True,'fatura no app igual à do banco');x={i['d']:i for i in E_(g)['itens']};eq((x['Curso Xyz']['v'],x['Curso Xyz']['k0'],x['Curso Xyz']['n']),(120000,7,12),'parcela');eq(x['UberRidesS']['p'],'p2','titular da fatura');eq(x['Cancelamento de Compra']['estorno'],True,'estorno')
    manda('/tmp/f1.pdf');eq('Já lançados\n6:' in tx(g),True,'segunda vez não repete');B(g,'Concluir');eq(len(E_(g)['itens']),6,'continua com seis')
    manda('/tmp/f3.pdf');eq(tx(g).count('Loja do João')==1 and 'Confira a categoria' not in tx(g),True,'aprendeu nome e categoria');eq('Já lançados\n1:' in tx(g),True,'parcela 8 já prevista');B(g,'Importar 1');eq('R$ 140,00' in tx(g),True,'fevereiro')
    B(g,'Desfazer');D(g,'Desfazer');eq(len([i for i in E_(g)['itens'] if not i.get('del')]),6,'desfez só a de fevereiro')
    manda('/tmp/f2.pdf');eq('Diferença de R$ 10,44' in tx(g),True,'acusa diferença');T(g,'[data-a=volta]')
    open('/tmp/c.csv','w').write('Data;Estabelecimento;Portador;Valor;Parcela\n12/01/2027;Padaria Nova;IAGO;R$ 12,50;-');manda('/tmp/c.csv');D(g,'Itaú');eq('Padaria Nova' in tx(g) and 'Restaurante' in tx(g),True,'csv');T(g,'[data-a=volta]')
    open('/tmp/r.txt','w').write('nada aqui');manda('/tmp/r.txt');eq('Não reconheci' in tx(g,'dialog'),True,'arquivo estranho');D(g,'Entendi')
    # foto da nota
    g.evaluate('''NATIVO.leNota=async()=>[['PADARIA BOA LTDA',0,0],['CNPJ 11.111.111/0001-11',0,30],['VALOR TOTAL R$',0,60],['23,90',300,62],['PIX',0,90],['Emissão 16/01/2027 10:00',0,120]].map(([t,x,y])=>({t,x,y,w:100,h:20}))''')
    
    for _ in range(6):
        if g.locator('nav').count():break
        T(g,'[data-a=volta]')
    T(g,'.fab');T(g,'[data-a=nota]');foto(g,'nota_op');T(g,'dialog .ib');g.set_input_files('#gal',W+'/../docs/icone-512.png');g.wait_for_timeout(300);eq((g.input_value('.valor').replace('\xa0',' '),g.input_value('#fd'),g.input_value('input[type=date]')),('R$ 23,90','Padaria Boa','2027-01-16'),'nota preenchida');eq(g.locator('.ct[aria-pressed=true]').inner_text(),'Restaurante','categoria da nota');foto(g,'nota_form',True);B(g,'Salvar');eq(E_(g)['itens'][-1]['forma'],'pix','pix da nota')
    g=pagina(b,estado('escuro'));T(g,'[data-t=contas]');g.set_input_files('#arqf','/tmp/f1.pdf');g.wait_for_timeout(1500);foto(g,'imp_qual');D(g,'Roxo');foto(g,'imp_escuro',True)
    g=pagina(b,estado(),w=320,h=640);T(g,'[data-t=contas]');g.set_input_files('#arqf','/tmp/f1.pdf');g.wait_for_timeout(1500);D(g,'Azul');larg(g,'320 importar');T(g,'.li');larg(g,'320 item')
    R=os.environ.get('REAL')
    if R:
        g=pagina(b,z,quando='2026-12-30T19:00:00-03:00');T(g,'[data-t=contas]');g.set_input_files('#arqf',R);g.wait_for_selector('#dn',timeout=20000);D(g,'Salvar');print('REAL:',tx(g).split('\n')[1:12]);foto(g,'real',True);n=g.locator('.bt[data-a=confimp]').inner_text();T(g,'[data-a=confimp]');print(n,tx(g)[:120].replace('\n',' | '));g.set_input_files('#arqf',R);g.wait_for_timeout(2500);print('de novo:',[l for l in tx(g).split('\n') if ': R$' in l]);T(g,'[data-a=confimp]');T(g,'[data-a=volta]');T(g,'[data-t=previsao]');foto(g,'real_prev')
    b.close()
print('ok',OK[0]);print('\n'.join(ERR) or 'sem falhas')
