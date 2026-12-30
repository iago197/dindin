from telas import *
def T(g,s):g.locator(s).first.click();g.wait_for_timeout(90)
tx=lambda g,s='#app':g.inner_text(s).replace('\xa0',' ')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for t in('claro','escuro'):
        g=pagina(b,estado(t));T(g,'[data-k=juros]')
        for k in('juros','invest','fin','cons'):T(g,f'.seg [data-k={k}]');foto(g,f's_{k}_{t}',True)
        T(g,'[data-a=volta]');eq(g.locator('nav').count(),1,'voltar do simulador');T(g,'[data-t=ajustes]');T(g,'[data-lem=contas]');T(g,'[data-lem=diario]');foto(g,'lem_'+t,True)
    g=pagina(b,estado());T(g,'[data-k=juros]');g.click('[data-v="$ini"]');g.keyboard.press('Control+A');g.keyboard.type('100000');eq('R$ 1.000,00' in g.input_value('[data-v="$ini"]').replace('\xa0',' '),True,'digita valor');g.fill('[data-v="$mes"]','0');g.fill('[data-s=n]','1');g.fill('[data-s=taxa]','10,5')
    eq('R$ 1.105,00' in tx(g),True,'recalcula ao digitar');g.click('[data-s=n]');eq(g.evaluate('document.activeElement.dataset.s'),'n','campo seguinte mantém o foco');eq(g.input_value('[data-s=taxa]'),'10,5','taxa');g.fill('[data-s=n]','999');g.keyboard.press('Tab');eq(g.input_value('[data-s=n]'),'50','limite de tempo')
    g.fill('[data-s=n]','');g.keyboard.press('Tab');eq(g.input_value('[data-s=n]'),'50','vazio mantém');T(g,'.seg [data-k=fin]');g.fill('[data-v="$entrada"]','99999999999');eq('já cobre' in tx(g),True,'entrada maior que o valor');g.fill('[data-v="$entrada"]','10000000');eq('SAC ou Price' in tx(g),True,'volta o resultado');T(g,'[data-k="sis=price"]');eq(g.locator('.ff').count()>=3,True,'campos');g.reload();g.wait_for_selector('nav');T(g,'[data-k=fin]');eq(g.locator('[data-k="sis=price"]').get_attribute('aria-pressed'),'true','lembra a simulação')
    for w in(320,360):
        g=pagina(b,estado(),w=w,h=700);T(g,'[data-k=juros]')
        for k in('juros','invest','fin','cons'):T(g,f'.seg [data-k={k}]');larg(g,f'{w} {k}');foto(g,f's{w}_{k}',True)
    # avisos: texto e datas, com o relógio parado em 18/01/2027
    c=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo');g=c.new_page();g.clock.install(time='2027-01-18T14:00:00-03:00');g.on('pageerror',lambda e:ERR.append('js: '+str(e)))
    FALSO='''window.L=[];Capacitor.isNativePlatform=()=>true;Capacitor.Plugins=new Proxy({},{get:(t,k)=>k==='LocalNotifications'?{getPending:async()=>({notifications:L.map(n=>({id:n.id}))}),cancel:async()=>{L=[]},requestPermissions:async()=>({display:window.NEGA?'denied':'granted'}),checkPermissions:async()=>({display:'granted'}),createChannel:async()=>{},schedule:async o=>{L=o.notifications}}:k==='Preferences'?{get:async()=>({value:null}),set:async()=>{},remove:async()=>{}}:k==='App'?{addListener(){}}:undefined});Capacitor.registerPlugin=()=>({cor:async()=>{}});'''
    g.route('**/js/graficos.js',lambda r:r.fulfill(body=open(W+'/js/graficos.js').read()+';'+FALSO,content_type='text/javascript'));g.goto(URL);g.evaluate('e=>localStorage.setItem("dindin.estado",JSON.stringify(e))',estado());g.reload();g.wait_for_selector('nav');T(g,'[data-t=ajustes]');T(g,'[data-lem=contas]');g.wait_for_timeout(300)
    L=g.evaluate('L.map(n=>[n.title,n.body,new Date(n.schedule.at).toLocaleString("pt-BR")])');print(json.dumps(L[:4],ensure_ascii=False));eq(L[0],['Vence amanhã','Energia','19/01/2027, 09:00:00'],'primeiro aviso');eq(any('R$' in x[1] for x in L),False,'sem valores no aviso')
    g.evaluate('window.NEGA=1');T(g,'[data-lem=diario]');g.wait_for_timeout(300);eq(g.is_checked('[data-lem=diario]'),False,'sem permissão não liga')
    b.close()
print('ok',OK[0]);print('\n'.join(ERR) or 'sem falhas')
