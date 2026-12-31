from telas import *
def T(g,s):g.locator(s).first.click(timeout=6000);g.wait_for_timeout(90)
def D(g,t):g.locator('dialog button',has_text=t).first.click(timeout=6000);g.wait_for_timeout(90)
def B(g,t):g.locator('#app button',has_text=t).first.click(timeout=6000);g.wait_for_timeout(90)
tx=lambda g,s='#app':g.inner_text(s).replace('\xa0',' ')
E_=lambda g:json.loads(g.evaluate('localStorage.getItem("dindin.estado")'))
CAP='''window.A=[];Capacitor.isNativePlatform=()=>true;Capacitor.registerPlugin=()=>({cor:async()=>{}});Capacitor.Plugins=new Proxy({},{get:(t,k)=>k==='LocalNotifications'?{getPending:async()=>({notifications:[]}),cancel:async()=>{},requestPermissions:async()=>({display:window.NEGA?'denied':'granted'}),checkPermissions:async()=>({display:window.NEGA?'denied':'granted'}),createChannel:async()=>{},schedule:async o=>{A.push(...o.notifications.filter(n=>!n.schedule).map(n=>[n.title,n.body]))}}:k==='Preferences'?{get:async()=>({value:null}),set:async()=>{},remove:async()=>{}}:k==='App'?{addListener(){}}:undefined});'''
def gasto(g,v,forma='cartao'):
    T(g,'.fab');g.fill('#app .valor',v);T(g,'.ct:has-text("Lazer")');T(g,f'[data-a=forma][data-k={forma}]');B(g,'Salvar');g.clock.run_for(2500);g.wait_for_timeout(120)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def nova(e,w=390):
        c=b.new_context(viewport={'width':w,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo',device_scale_factor=2);g=c.new_page();g.clock.install(time='2027-01-18T14:00:00-03:00');g.on('pageerror',lambda x:ERR.append('js: '+str(x)))
        g.route('**/js/graficos.js',lambda r:r.fulfill(body=open(W+'/js/graficos.js').read()+';'+CAP,content_type='text/javascript'));g.goto(URL);g.evaluate('e=>localStorage.setItem("dindin.estado",JSON.stringify(e))',e);g.reload();g.wait_for_selector('nav');g.clock.run_for(2500);g.wait_for_timeout(100);return g
    z=dict(v=1,eu='p1',pessoas=[dict(id='p1',n='Iago'),dict(id='p2',n='Andressa')],cats=estado()['cats'],cartoes=[dict(id='i',n='Itaú',vs=[dict(de='0000-00-00',f=10,v=17)])],itens=[],metas=[],deps=[],marcas=[],cfg=dict(tema='claro'),salvo=1)
    g=nova(z);T(g,'[data-t=ajustes]');T(g,'[data-k=tetos]');foto(g,'teto_vazio');T(g,'.li:has-text("Itaú")');g.fill('dialog .valor','100000');D(g,'Salvar');g.clock.run_for(2500);eq(E_(g)['cfg']['lem']['teto'],True,'definir liga os avisos');T(g,'[data-a=volta]');T(g,'[data-a=volta]');av=lambda:g.evaluate('A')
    gasto(g,'40000');eq(av(),[],'40% não avisa');gasto(g,'10000');eq(av(),[['Cartão Itaú: 50% do teto','Faltam 50% para bater o teto.']],'50%');gasto(g,'5000');eq(len(av()),1,'55% não repete');gasto(g,'32000');eq(av()[-1],['Cartão Itaú: 87% do teto','Faltam 13% para bater o teto.'],'pulou 70 e avisou só o mais recente');eq(len(av()),2,'um só');foto(g,'teto_inicio');gasto(g,'8000');gasto(g,'5000');eq(av()[-1][0],'Cartão Itaú: teto atingido','100%');eq(len(av()),4,'quatro avisos');gasto(g,'5000');eq(len(av()),4,'passou e não repete');eq('Passou R$ 50,00' in tx(g),True,'mostra o excesso');eq(any('R$' in ' '.join(x) for x in av()),False,'sem valores');gasto(g,'99900','pix');eq(len(av()),4,'pix não conta no cartão');foto(g,'teto_passou')
    g.reload();g.wait_for_selector('nav');g.clock.run_for(20000);g.wait_for_timeout(100);eq(g.evaluate('A'),[],'reabrir não repete')
    T(g,'.lt');eq('105%' in tx(g),True,'fatura');foto(g,'teto_fatura');T(g,'[data-a=volta]');T(g,'[data-t=tetos]');T(g,'.li:has-text("Itaú")');g.fill('dialog .valor','300000');D(g,'Salvar');g.clock.run_for(2500);eq(g.evaluate('A'),[],'aumentar o teto recomeça sem avisar');T(g,'[data-tg]');g.fill('dialog .valor','500000');D(g,'Salvar');g.clock.run_for(2500);eq('Mudar o teto de R$ 5.000' in tx(g),True,'geral');foto(g,'teto_cfg');T(g,'[data-a=volta]');gasto(g,'60000','dinheiro');eq(g.evaluate('A')[-1][0],'Teto do dia a dia: 52% do teto','geral avisa');foto(g,'teto_dois')
    T(g,'[data-t=tetos]');g.evaluate('NEGA=1');T(g,'[data-at]');T(g,'[data-at]');g.wait_for_timeout(100);eq(g.is_checked('[data-at]'),False,'sem permissão não liga')
    # teto que veio do outro celular: oferece ligar, e avisa o que o outro cruzou enquanto o servidor não está ligado
    e=json.loads(json.dumps(z));e['eu']='p2';e['cartoes'][0]['teto']=100000;e['itens']=[dict(id='x',t='g',v=72000,cat='c-lazer',forma='cartao',cartao='i',p='p1',data='2027-01-15',n=1,k0=1,ini='2027-02',em=5,q='p1')];e['marcas']=[dict(id='tn|i|2027-02',on=False,nivel=70,v=100000,em=6,q='p1',mudo=False)];e['cfg']['lem']={'teto':True}
    g=nova(e);eq(g.evaluate('A'),[],'a notificação já veio pelo servidor');eq('72% do teto' in g.inner_text('body').replace('\xa0',' '),True,'mensagem ao abrir');e['cfg']['lem']={};g=nova(e);eq('Avisos do teto' in tx(g,'dialog'),True,'oferece');foto(g,'teto_oferta');D(g,'Quero receber');g.wait_for_timeout(100);eq(E_(g)['cfg']['lem']['teto'],True,'aceitou')
    e['cfg']=dict(tema='escuro',lem=dict(teto=True));g=nova(e);foto(g,'teto_escuro');g=nova(e,320);larg(g,'320 inicio');T(g,'[data-t=tetos]');larg(g,'320 tetos')
    b.close()
print('ok',OK[0]);print('\n'.join(ERR) or 'sem falhas')
