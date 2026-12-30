# Dados inventados, só para teste e para as telas do tutorial.
import random,json
def estado(tema='claro'):
    R=random.Random(7);it=[];n=[0]
    def i():n[0]+=1;return f'x{n[0]}'
    base=dict(em=1798000000000,q='p1')
    C=[dict(id='roxo',n='Roxo',vs=[dict(de='0000-00-00',f=3,v=10)]),dict(id='azul',n='Azul',vs=[dict(de='0000-00-00',f=15,v=22)])]
    fm={'roxo':(3,),'azul':(15,)}
    def fat(c,d):
        y,m,q=map(int,d.split('-'));k=y*12+m-1+(1 if q>=fm[c][0] else 0);return f'{k//12}-{k%12+1:02d}'
    for d,c,v,dia,fo,ate,est in [('Aluguel','moradia',250000,5,'pix',None,0),('Condomínio','moradia',65000,10,'boleto',None,0),('Curso','estudos',39000,15,'pix','2027-08',0),('Energia','moradia',21000,20,'boleto',None,1),('Internet','moradia',12000,8,'debito',None,0),('Celulares','moradia',11000,21,'boleto',None,0),('Streaming','assinaturas',5600,12,'cartao',None,0)]:
        it.append(dict(base,id=i(),t='f',tp='g',d=d,cat='c-'+c,vs=[dict(de='2025-03',v=int(v*.93)),dict(de='2026-03',v=v)],dia=dia,de='2025-03',forma=fo,p='p1',est=bool(est),**({'cartao':'roxo'} if fo=='cartao' else {}),**({'ate':ate} if ate else {})))
    for d,c,v,k,dt,ca in [('Notebook','compras',420000,12,'2026-04-20','azul'),('Geladeira','moradia',320000,10,'2026-10-12','roxo'),('Passagens','viagem',168000,6,'2026-11-10','roxo')]:
        it.append(dict(base,id=i(),t='g',d=d,cat='c-'+c,v=v,n=k,k0=1,data=dt,forma='cartao',cartao=ca,p='p1',ini=fat(ca,dt)))
    G=[('Supermercado','mercado',(9000,32000)),('Feira','mercado',(4000,9000)),('Jantar','restaurante',(8000,21000)),('Almoço','restaurante',(3500,8000)),('Combustível','transporte',(12000,22000)),('Banho das cachorras','pets',(9500,9500)),('Farmácia','saude',(3000,16000)),('Cinema','lazer',(6000,12000))]
    for k in range(2025*12+2,2027*12+1):
        m=f'{k//12}-{k%12+1:02d}'
        for q in range(17 if k<2027*12 else 10):
            d=R.randint(1,28 if k<2027*12 else 18);nome,c,(a,b)=G[q%8];dt=f'{m}-{d:02d}';fo=R.choice(['cartao','cartao','pix','debito']);o=dict(base,id=i(),t='g',d=nome,cat='c-'+c,v=R.randint(a,b),n=1,k0=1,data=dt,forma=fo,p=R.choice(['p1','p2']))
            if fo=='cartao':o['cartao']=R.choice(['roxo','azul']);o['ini']=fat(o['cartao'],dt)
            it.append(o)
        it.append(dict(base,id=i(),t='e',d='Trading',v=R.randint(300000,420000) if k==2027*12 else R.randint(380000,620000),data=f'{m}-15',p='p1'))
    it+= [dict(base,id=i(),t='f',tp='e',d='Trading',vs=[dict(de='2025-03',v=500000)],dia=15,de='2025-03',p='p1',est=True),dict(base,id=i(),t='f',tp='e',d='Clínica',vs=[dict(de='2025-03',v=480000)],dia=5,de='2025-03',p='p2',est=False)]
    M=[dict(base,id='m1',n='Viagem ao Chile',ic='aviao',v=1200000,ate='2027-09'),dict(base,id='m2',n='Entrada da casa',ic='casa',v=16000000,ate='2028-12'),dict(base,id='m3',n='Reserva',ic='cofre',v=3000000)]
    P=[dict(base,id='d1',meta='m1',v=350000,data='2026-11-20',p='p1'),dict(base,id='d2',meta='m1',v=100000,data='2026-12-20',p='p2'),dict(base,id='d3',meta='m2',v=4200000,data='2026-12-01',p='p1'),dict(base,id='d4',meta='m3',v=1850000,data='2026-12-05',p='p1')]
    cats=[('mercado','Mercado','mercado'),('restaurante','Restaurante','garfo'),('transporte','Transporte','carro'),('moradia','Moradia','casa'),('pets','Pets','pata'),('saude','Saúde','saude'),('lazer','Lazer','lazer'),('compras','Compras','sacola'),('estudos','Estudos','livro'),('assinaturas','Assinaturas','tela'),('viagem','Viagem','aviao'),('outros','Outros','pontos')]
    return dict(v=1,eu='p1',pessoas=[dict(id='p1',n='Iago'),dict(id='p2',n='Andressa')],cats=[dict(id='c-'+a,n=b,ic=c) for a,b,c in cats],cartoes=C,itens=it,metas=M,deps=P,marcas=[dict(id='roxo|2027-01',on=True,em=1,q='p1')],cfg=dict(tema=tema),salvo=1)
