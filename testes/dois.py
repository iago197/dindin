# Dois celulares de verdade (duas janelas) contra o simulador do Firebase. Só roda no GitHub.
from telas import *
import time
def T(g,s):g.locator(s).first.click();g.wait_for_timeout(80)
def B(g,t):g.locator('#app button',has_text=t).first.click();g.wait_for_timeout(80)
def D(g,t):g.locator('dialog button',has_text=t).first.click();g.wait_for_timeout(80)
tx=lambda g,s='#app':g.inner_text(s).replace('\xa0',' ')
def ate(g,s,t,n,ms=20000):
    f=time.time()
    while time.time()-f<ms/1000:
        try:
            if t in tx(g,s):OK[0]+=1;return
        except Exception:pass
        g.wait_for_timeout(100)
    ERR.append(f'{n}: não apareceu {t!r}. Tela: {tx(g,s)[:300]!r}')
def abre(b):
    c=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.new_page();g.on('pageerror',lambda e:ERR.append('js: '+str(e)));g.goto(URL);g.wait_for_selector('#b1');return g
def gasto(g,v,cat,d):T(g,'.fab');g.fill('#app .valor',v);T(g,f'.ct:has-text("{cat}")');g.fill('#fd',d);T(g,'[data-a=forma][data-k=pix]');B(g,'Salvar')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);a=abre(b);c=abre(b)
    a.fill('#b1','Iago');a.fill('#b2','Andressa');B(a,'Começar');gasto(a,'12345','Mercado','Feira');T(a,'nav [data-t=inicio]') if a.locator('nav').count() else None
    T(a,'[data-t=ajustes]');T(a,'[data-k=espaco]');B(a,'Criar o espaço');a.wait_for_selector('.cod',timeout=30000);cod=tx(a,'.cod');eq(len(cod.replace(' ','')),8,'convite com 8');D(a,'') if False else T(a,'dialog [data-a=fecha]')
    # o outro celular já tinha lançamentos próprios
    c.fill('#b1','Andressa');c.fill('#b2','Iago');B(c,'Começar');gasto(c,'5000','Pets','Banho');T(c,'[data-t=ajustes]');T(c,'[data-k=espaco]');B(c,'Tenho um código');c.fill('#cc','errado12');D(c,'Entrar');D(c,'Juntar');c.wait_for_selector('dialog:has-text("não encontrado")',timeout=30000);OK[0]+=1;D(c,'Entendi')
    B(c,'Tenho um código');c.fill('#cc',cod);D(c,'Entrar');D(c,'Juntar');c.wait_for_selector('dialog:has-text("Quem usa este celular")',timeout=60000);D(c,'Andressa')
    ate(c,'#app','R$ 173,45','soma dos dois no segundo celular')
    T(a,'[data-a=volta]');T(a,'[data-a=volta]');ate(a,'#app','R$ 173,45','soma dos dois no primeiro celular')
    e=json.loads(c.evaluate('localStorage.getItem("dindin.estado")'));q={x['d']:x['p'] for x in e['itens']};eq(q,{'Feira':'p1','Banho':'p2'},'cada gasto com a pessoa certa');eq(e['eu'],'p2','quem usa');eq('meu' in e['cfg'],False,'sobra da junção')
    gasto(c,'1000','Lazer','Cinema');ate(a,'#app','R$ 183,45','novo gasto aparece sozinho')
    # sem internet no primeiro; formulário aberto não é interrompido
    a.context.set_offline(True);gasto(a,'2000','Saúde','Farmácia');c.wait_for_timeout(1500);eq('203,45' in tx(c),False,'sem internet não chega');T(a,'.fab');a.fill('#fd','digitando');gasto(c,'100','Outros','Bala');a.context.set_offline(False);ate(c,'#app','R$ 204,45','chega quando a internet volta',60000);a.wait_for_timeout(1500);eq(a.input_value('#fd'),'digitando','formulário preservado');T(a,'[data-a=volta]');ate(a,'#app','R$ 204,45','depois do formulário')
    T(a,'[data-t=ajustes]');T(a,'[data-k=espaco]');ate(a,'#app','2 celulares','contagem');ate(a,'#app','Tudo atualizado','situação')
    # teto: quem cruza avisa uma vez, o outro não repete, e o pedido vai autenticado ao servidor
    PED=[]
    def rota(r):
        if r.request.method=='OPTIONS':return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
        PED.append((r.request.post_data_json,r.request.headers.get('authorization','')));r.fulfill(status=200 if len(PED)!=1 else 502,headers={'Access-Control-Allow-Origin':'*'},body='{}')
    for q in(a,c):q.context.route('**/avisar',rota);q.evaluate('PUSH.ligado=true')
    T(a,'[data-a=volta]');T(a,'[data-k=tetos]');T(a,'[data-tg]');a.fill('dialog .valor','40000');D(a,'Salvar');T(a,'[data-a=volta]');T(a,'[data-a=volta]');ate(a,'#app','51%','teto no primeiro');ate(c,'#app','51%','teto no segundo');a.wait_for_timeout(1500);eq(len(PED),0,'definir o teto não avisa')
    gasto(c,'10000','Lazer','Show');c.wait_for_timeout(2500);eq(len(PED),2,'cruzou 70%: avisou na hora e, como o servidor falhou, tentou de novo sozinho');eq(PED[0][0],PED[1][0],'mesmo aviso');b_,au=PED[-1];eq((b_['tipo'],b_['nivel'],b_['quem'],au[:9]),('geral',70,'Andressa','Bearer ey'),'conteúdo');ate(a,'#app','76%','barra no outro');a.wait_for_timeout(18000);eq(len(PED),2,'o outro celular não repete')
    T(a,'[data-t=ajustes]');T(a,'[data-k=espaco]')
    # foto tirada em um aparece no outro
    from PIL import Image,ImageDraw
    im=Image.new('RGB',(2400,3200),'#ddd');ImageDraw.Draw(im).rectangle((400,300,2000,2900),fill='#fff',outline='#222',width=30);im.save('/tmp/foto.jpg')
    T(a,'[data-a=volta]');T(a,'[data-a=volta]');T(a,'[data-t=extrato]');T(a,'.li:has-text("Feira")');T(a,'dialog [data-a=addfoto]');a.locator('dialog .ib').click();a.set_input_files('#gal','/tmp/foto.jpg');a.wait_for_selector('dialog img[data-foto]:not([hidden])',timeout=20000);eq('manter' in tx(a,'dialog').lower(),False,'não sugere manter ao adicionar');T(a,'dialog [data-a=fecha]')
    T(c,'[data-t=extrato]') if c.locator('nav').count() else None;c.wait_for_selector('.li:has-text("Feira") small svg',timeout=30000);c.wait_for_timeout(3000);T(c,'.li:has-text("Feira")');T(c,'dialog [data-a=verfoto]');c.wait_for_selector('.fg img',timeout=30000);c.wait_for_timeout(300);eq(c.evaluate("document.querySelector('.fg img').naturalWidth"),1200,'foto inteira no outro celular');D(c,'Manter esta foto');T(c,'dialog [data-a=fecha]');a.wait_for_timeout(2500);T(a,'.li:has-text("Feira")');T(a,'dialog [data-a=verfoto]');ate(a,'dialog','não será apagada','mantida aparece no outro');T(a,'dialog [data-a=fecha]')
    T(a,'[data-t=inicio]');T(a,'[data-t=ajustes]');T(a,'[data-k=espaco]')
    # fechar e abrir
    c.reload();c.wait_for_selector('nav');gasto(a,'300','Outros','X') if a.locator('.fab').count() else None;T(c,'[data-t=ajustes]');T(c,'[data-k=espaco]');ate(c,'#app','2 celulares','religa ao abrir')
    T(a,'[data-a=perdi]');D(a,'Desligar os outros');a.wait_for_selector('.cod.rec',timeout=30000);ate(c,'#app','foi desligado','outro celular cai',40000);eq('Banho' in c.evaluate('localStorage.getItem("dindin.estado")'),True,'dados continuam nele')
    b.close()
print('ok',OK[0]);print('\n'.join(ERR) or 'sem falhas');sys.exit(1 if ERR else 0)
