# Telas do Nosso espaço com uma nuvem de mentira, e a passagem de dados da 0.1.
from telas import *
FALSO='''window.firebase={firestore:1,apps:[1],app:()=>({auth:()=>({useEmulator(){}}),firestore:()=>({useEmulator(){}})})};SYNC.cria=o=>{const st={ligado:false,pronto:true,rede:true,membros:2,fora:false};return{st,pendentes:()=>0,rec:()=>'K7QFM3TRW9XB2HCD5NPE',liga(){st.ligado=true;setTimeout(()=>o.mudou(),10)},envia(){},convida:async()=>'K7QF3MTR',cria:async()=>{st.ligado=true}}};'''
def T(g,s):g.locator(s).first.click();g.wait_for_timeout(90)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def nova(t,lig=True,est=None):
        c=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo',device_scale_factor=2);g=c.new_page();g.clock.install(time='2027-01-18T14:00:00-03:00');g.on('pageerror',lambda e:ERR.append('js: '+str(e)))
        g.route('**/js/graficos.js',lambda r:r.fulfill(body=open(W+'/js/graficos.js').read()+';'+FALSO,content_type='text/javascript'));g.goto(URL);g.evaluate('([e,l])=>{localStorage.setItem("dindin.estado",JSON.stringify(e));if(l)localStorage.setItem("dindin.sync","{\\"eid\\":\\"x\\",\\"env\\":{}}")}',[est or estado(t),lig]);g.reload();g.wait_for_selector('nav');g.wait_for_timeout(200);return g
    g=nova('claro',False);T(g,'[data-t=ajustes]');foto(g,'aj02');T(g,'[data-k=espaco]');foto(g,'esp_vazio');T(g,'[data-a=tenho]');foto(g,'codigo')
    for t in('claro','escuro'):
        g=nova(t);T(g,'[data-t=ajustes]');T(g,'[data-k=espaco]');foto(g,'esp_'+t);T(g,'[data-a=convidar]');foto(g,'convite_'+t);T(g,'[data-a=fecha]');T(g,'[data-a=verrec]');foto(g,'rec_'+t);T(g,'dialog .ib');T(g,'[data-a=perdi]');foto(g,'perdi_'+t);T(g,'dialog .ib');T(g,'[data-a=volta]');T(g,'[data-a=zerar]');eq('Desligue antes' in g.inner_text('dialog'),True,'apagar ligado');T(g,'dialog .ib');T(g,'[data-a=restaurar]');eq('Desligue antes' in g.inner_text('dialog'),True,'restaurar ligado')
    e=estado();e.pop('marcas');e['pagas']={'azul|2027-01':1798000000000};e['cfg']={'tema':'escuro'};e['v']=1
    g=nova('claro',False,e);eq('Fatura Azul' in g.inner_text('#app'),False,'fatura paga na 0.1 continua paga');eq(g.evaluate('document.documentElement.dataset.tema'),'escuro','tema mantido');T(g,'[data-t=contas]');T(g,'.cc:has-text("Azul")');eq('Desmarcar' in g.inner_text('#app'),True,'marca');T(g,'[data-a=pagar]');T(g,'[data-a=volta]');T(g,'[data-t=inicio]');eq('Fatura Azul' in g.inner_text('#app'),True,'desmarcada volta a aparecer');n=json.loads(g.evaluate('localStorage.getItem("dindin.estado")'));eq(len(n['itens']),len(e['itens']),'itens da 0.1');eq('pagas' in n,False,'formato novo')
    b.close()
print('ok',OK[0]);print('\n'.join(ERR) or 'sem falhas')
