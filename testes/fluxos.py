from telas import *
def T(g,s):g.locator(s).first.click();g.wait_for_timeout(60)
def D(g,t):g.locator('dialog button',has_text=t).first.click();g.wait_for_timeout(60)
def B(g,t):g.locator('#app button',has_text=t).first.click();g.wait_for_timeout(60)
def val(g,v,alvo='#app .valor'):g.fill(alvo,v)
tx=lambda g,s='#app':g.inner_text(s).replace('\xa0',' ')
E_=lambda g:json.loads(g.evaluate('localStorage.getItem("dindin.estado")'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=pagina(b);foto(g,'boas');B(g,'Começar');eq('Preencham' in tx(g),True,'nomes obrigatórios')
    g.fill('#b1','Iago');g.fill('#b2','Andressa');B(g,'Começar');eq(g.evaluate('document.documentElement.dataset.tema'),'claro','tema claro é o padrão');foto(g,'vazio')
    # conta fixa
    B(g,'Adicionar conta fixa');val(g,'250000');T(g,'.ct:has-text("Moradia")');g.fill('#fd','Aluguel');g.fill('input[type=date]','2027-01-05');T(g,'[data-a=forma][data-k=pix]');foto(g,'fixo',True);B(g,'Salvar');eq('R$ 2.500,00' in tx(g),True,'fixo no início')
    # compra em 10x no cartão, criando o cartão no caminho
    T(g,'.fab');val(g,'120000');T(g,'.ct:has-text("Lazer")');T(g,'[data-a=forma][data-k=cartao]');g.fill('#dn','Roxo');g.fill('dialog [data-d=f]','3');g.fill('dialog [data-d=v]','10');D(g,'Salvar')
    eq(g.input_value('#app .valor').replace('\xa0',' '),'R$ 1.200,00','valor mantido depois do cartão');T(g,'[data-k=parc]');g.fill('[data-n=n]','10');eq('10x de R$ 120,00' in tx(g) and 'novembro de 2027' in tx(g),True,'resumo das parcelas: '+tx(g,'#res'));foto(g,'parcelado',True);B(g,'Salvar')
    eq('R$ 2.500,00' in tx(g),True,'10x não conta em janeiro');T(g,'[data-a=mes][data-k="1"]');eq('R$ 2.620,00' in tx(g),True,'fevereiro soma parcela');T(g,'[data-a=mes][data-k="-1"]')
    x=E_(g)['itens'][1];eq((x['ini'],x['n'],x['v']),('2027-02',10,120000),'item gravado')
    # compra antiga por valor da parcela
    T(g,'.fab');val(g,'35000');T(g,'.ct:has-text("Compras")');T(g,'[data-a=forma][data-k=cartao]');T(g,'[data-k=parc]');T(g,'[data-k=parcela]');g.fill('[data-n=n]','12');g.fill('[data-n=k0]','9');g.locator('[data-n=k0]').blur();g.fill('input[type=date]','2026-05-01');g.wait_for_timeout(80);eq('Faltam 4' in tx(g),True,'faltam 4: '+tx(g,'#res'));B(g,'Salvar');y=E_(g)['itens'][2];eq((y['v'],y['k0'],y['ini']),(420000,9,'2027-02'),'antiga')
    # entrada com estimativa
    T(g,'[data-t=contas]');T(g,'[data-k=entradas]');B(g,'Adicionar entrada mensal');val(g,'900000');g.fill('#fd','Trading');T(g,'[data-c=est]');B(g,'Salvar');T(g,'[data-t=inicio]') if g.locator('nav [data-t=inicio]').count() else None
    eq('Deve sobrar' in tx(g) and 'R$ 6.500,00' in tx(g),True,'sobra com estimativa')
    # troca de valor do fixo só no mês e daqui em diante
    T(g,'[data-t=contas]');T(g,'[data-k=fixos]');T(g,'.li');D(g,'Editar');val(g,'260000');B(g,'Salvar');D(g,'em diante');f=E_(g)['itens'][0];eq(f['vs'][-1]['v'],260000,'valor novo');T(g,'.li');D(g,'Editar');val(g,'270000');B(g,'Salvar');D(g,'Só em');f=E_(g)['itens'][0];eq(f['exc'],{'2027-01':{'v':270000}},'só no mês')
    a0=E_(g)['itens'][0];T(g,'.li');D(g,'Editar');val(g,'999900');g.fill('#fd','Outro');B(g,'Salvar');T(g,'dialog [data-a=fecha]');T(g,'[data-a=volta]');B(g,'Adicionar conta fixa');val(g,'100');T(g,'.ct');T(g,'[data-a=forma][data-k=pix]');B(g,'Salvar');eq(E_(g)['itens'][0],a0,'desistir da edição não muda nada')
    # antecipar
    T(g,'[data-k=cartoes]');T(g,'.pa:has-text("Lazer")');D(g,'Antecipar');D(g,'Salvar');x=E_(g)['itens'][1];eq((x['antec']['mes'],x['antec']['v']),('2027-02',120000),'antecipação');
    # metas
    T(g,'nav [data-t=inicio]');B(g,'Criar uma meta');T(g,'#mic .ct:has-text("Carro")');g.fill('dialog [data-v=v]','5000000');g.fill('dialog [data-v=tem]','1000000');g.fill('dialog input[type=month]','2027-11');D(g,'Salvar');eq('20%' in tx(g) and 'R$ 4.000,00' in tx(g),True,'meta por mês: '+tx(g))
    B(g,'Atualizar');g.fill('dialog .valor','200000');D(g,'Salvar');B(g,'Atualizar');D(g,'Total atual');g.fill('dialog .valor','1500000');D(g,'Salvar');eq('30%' in tx(g),True,'total atual');B(g,'Atualizar');D(g,'Retiramos');g.fill('dialog .valor','9900000');D(g,'Salvar');eq('A meta tem' in tx(g,'dialog'),True,'não retira mais do que tem');g.fill('dialog .valor','500000');D(g,'Salvar');eq('20%' in tx(g),True,'retirada');T(g,'[data-a=volta]')
    # apagar e restaurar; texto perigoso
    T(g,'.fab');val(g,'1000');T(g,'.ct:has-text("Pets")');g.fill('#fd','<img src=x onerror=alert(1)>=1+1');T(g,'[data-a=forma][data-k=pix]');B(g,'Salvar');T(g,'[data-t=extrato]');eq('<img src=x' in tx(g),True,'texto escapado');g.fill('#busca','img');g.wait_for_timeout(60);eq(g.locator('#lista .li').count(),1,'busca');T(g,'#lista .li');D(g,'Apagar');D(g,'Apagar');g.fill('#busca','');eq('<img' in tx(g),False,'apagado some')
    T(g,'[data-t=inicio]');T(g,'[data-t=ajustes]');T(g,'[data-k=lixeira]');T(g,'.li');eq('vazia' in tx(g),True,'restaurado');T(g,'[data-a=volta]')
    with g.expect_download() as d:T(g,'[data-a=csv]')
    c=open(d.value.path(),encoding='utf-8-sig').read();eq(c.startswith('Data;Conta no mês'),True,'csv');eq(';10,00' in c,True,'csv valor')
    with g.expect_download() as d:T(g,'[data-a=copia]')
    d.value.save_as('/tmp/copia.json');antes=E_(g);T(g,'[data-k=escuro]');eq(g.evaluate('document.documentElement.dataset.tema'),'escuro','tema escuro');T(g,'[data-a=zerar]');D(g,'Apagar tudo');D(g,'Sim');eq(g.locator('#b1').count(),1,'zerado');g.set_input_files('#arq','/tmp/copia.json');g.wait_for_timeout(200);eq(E_(g)['itens'],antes['itens'],'cópia restaurada');eq(E_(g)['deps'],antes['deps'],'metas restauradas')
    open('/tmp/ruim.json','w').write('{"a":1}');g.set_input_files('#arq','/tmp/ruim.json');g.wait_for_timeout(150);eq(len(E_(g)['itens']),len(antes['itens']),'arquivo ruim não mexe');g.reload();g.wait_for_selector('nav');eq('Aluguel' in json.dumps(E_(g)),True,'persistiu')
    # telas com dados
    for t in('claro','escuro'):
        g=pagina(b,estado(t));foto(g,'inicio_'+t);foto(g,'inicio_full_'+t,True);T(g,'[data-t=extrato]');foto(g,'extrato_'+t);T(g,'[data-t=previsao]');eq('Próximo semestre' in tx(g) and g.locator('.col').count()==6,True,'semestre');eq('Aluguel' in tx(g),True,'detalhe do mês');eq(g.locator('[data-t=historico]').count(),0,'histórico só no extrato');foto(g,'prev_'+t);foto(g,'prev_full_'+t,True);T(g,'[data-t=extrato]');T(g,'[data-t=historico]');foto(g,'hist_'+t);foto(g,'hist_full_'+t,True);T(g,'[data-k=tudo]');T(g,'.col >> nth=1');foto(g,'hist_tudo_'+t);T(g,'[data-k=mes][data-a=por]');foto(g,'hist_mes_'+t);T(g,'[data-a=volta]');eq(g.locator('.bh').count(),1,'voltar do histórico cai no extrato')
        T(g,'[data-t=contas]');foto(g,'contas_'+t);T(g,'.cc');foto(g,'fatura_'+t);T(g,'.li');foto(g,'item_'+t);D(g,'Editar');foto(g,'editar_'+t,True);T(g,'[data-a=volta]');T(g,'[data-a=volta]') if g.locator('nav').count()==0 else None
        T(g,'[data-t=inicio]') if g.locator('nav').count() else None;B(g,'Ver todas');foto(g,'metas_'+t);T(g,'.lm');foto(g,'meta_'+t);T(g,'[data-a=volta]');T(g,'[data-a=novameta]');foto(g,'novameta_'+t);T(g,'[data-a=fecha]');T(g,'[data-a=volta]');T(g,'.fab');foto(g,'novo_'+t);T(g,'[data-a=volta]');T(g,'[data-t=ajustes]');foto(g,'ajustes_'+t,True)
    for w in(320,360):
        g=pagina(b,estado(),w=w,h=640)
        for s in('[data-t=extrato]','[data-t=historico]','[data-a=volta]','[data-t=previsao]','[data-t=contas]','[data-k=fixos]','.fab'):T(g,s);larg(g,f'{w} {s}');foto(g,f'w{w}_'+''.join(c for c in s if c.isalnum()))
        T(g,'[data-k=parc]');larg(g,f'{w} parc');T(g,'[data-a=volta]');T(g,'[data-t=inicio]');larg(g,f'{w} inicio');foto(g,f'w{w}_inicio')
    b.close()
print('ok',OK[0]);print('\n'.join(ERR) or 'sem falhas')
