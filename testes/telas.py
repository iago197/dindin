import json,sys,os,threading,http.server,functools
sys.path.insert(0,os.path.dirname(__file__))
from exemplo import estado
from playwright.sync_api import sync_playwright
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','www');SAI=os.environ.get('SAI','/tmp/dd');os.makedirs(SAI,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=W));threading.Thread(target=S.serve_forever,daemon=True).start();URL=f'http://127.0.0.1:{S.server_port}/'
ERR=[];OK=[0]
def eq(a,b,n):
    if a==b:OK[0]+=1
    else:ERR.append(f'{n}: {a!r} != {b!r}')
def pagina(b,est=None,w=390,h=844,quando='2027-01-18T14:00:00-03:00'):
    c=b.new_context(viewport={'width':w,'height':h},locale='pt-BR',timezone_id='America/Sao_Paulo',device_scale_factor=2,has_touch=True);g=c.new_page();g.clock.install(time=quando)
    g.on('pageerror',lambda e:ERR.append('js: '+str(e)));g.on('console',lambda m:ERR.append('console: '+m.text) if m.type=='error' and 'favicon' not in m.text and '404' not in m.text else None)
    g.goto(URL)
    if est:g.evaluate('e=>localStorage.setItem("dindin.estado",JSON.stringify(e))',est);g.reload()
    g.wait_for_selector('#app h1');g.wait_for_timeout(150);return g
def foto(g,n,full=False):
    g.evaluate("document.querySelector('#toast').className=''");g.wait_for_timeout(260);g.screenshot(path=f'{SAI}/{n}.png',full_page=full)
def larg(g,n):
    x=g.evaluate("document.documentElement.scrollWidth-innerWidth")
    if x>0:ERR.append(f'{n}: passa {x}px da largura')
