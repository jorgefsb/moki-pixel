"""Control each curve and the gallery diary in desktop and touch Chromium.
Use python juegos/tests/curvas.py https://pr-N-moki-juegos.jorgefsb.workers.dev out/
with Playwright and Chromium. No microphone, analytics, messages or submitted forms."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,parse_qs
from pathlib import Path
import sys,os,json,hashlib,traceback,time
base=sys.argv[1].rstrip('/') if len(sys.argv)>1 else ''
assert base.startswith(('https://','http://127.0.0.1:'))
out=Path(sys.argv[2]) if len(sys.argv)>2 else None
if out:out.mkdir(exist_ok=True,parents=True)
smoke=os.getenv('ARC_SMOKE')
prod='moki.jorgesuarez.com.mx' in base
games={'la-lampara':19,'dyad':15,'moki-jump':7,'between-two':9}
files=set();issues=[]; results=[]
def snap(p,tag):
    if out:
        p.screenshot(path=str(out/(tag+'.jpg')),quality=82,animations='disabled',timeout=19000)
def check(value,msg):
    if not value:raise AssertionError(msg)
def nav(p,path):
    response=p.goto(base+path,wait_until='domcontentloaded',timeout=95000)
    check(response and response.status==200,(path,response.status if response else None))
def click(loc,mobile=False):
    if mobile:loc.tap(timeout=8000)
    else:loc.click(timeout=8000)
def viewport(p,where):
    dims=p.evaluate('()=>[document.documentElement.scrollWidth,innerWidth]')
    check(dims[0]<=dims[1]+1,(where,'overflow',dims))
def scroll(p,loc):
    loc.evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
    p.wait_for_timeout(120)
def front(p,game,en):
    return '/juegos/'+game+('/en/' if en and game!='dyad' else '/')+'?lang='+('en' if en else 'es')
def curve(p,game,en,mobile):
    lang='en' if en else 'es';tag=f'{game}-{lang}-'+('390' if mobile else '1440')
    q=f'/juegos/portal/recorrido/?juego={game}&lang={lang}'
    nav(p,q+'#curva')
    marker=p.locator('[data-moki-arc]');play=marker.locator('.arc-hero');play.wait_for();n=games[game]
    check(marker.locator('.dot').count()==n+1,tag)
    check(p.locator('html').get_attribute('lang')==('en-US' if en else 'es-MX'),tag)
    check(marker.locator('.dot[aria-pressed=true]').count()==1,tag)
    check(marker.locator('.switch').inner_text()==('Español' if en else 'English'),tag)
    check(marker.locator('.intent').is_visible(),tag)
    check(marker.locator('.scroll-tip').is_visible() or marker.locator('.viewport').evaluate('e=>e.scrollWidth<=e.clientWidth+3'),(tag,'swipe'))
    check(marker.locator('.scene').evaluate('im=>im.decode().then(()=>im.naturalWidth)')>0,tag)
    p.evaluate('document.fonts.ready');p.wait_for_timeout(120)
    viewport(p,tag);snap(p,tag)
    progress=[]
    testRange=list(range(n+1)) if not (en or mobile or smoke) else [0,1,n//2,n-1,n]
    for i in testRange:
        dot=marker.locator('.dot').nth(i);click(dot,mobile)
        check(dot.get_attribute('aria-pressed')=='true',(tag,'current',i))
        check(marker.locator('.dot[tabindex="0"]').count()==1,(tag,'tab',i))
        check(marker.locator('.feeling').inner_text()==dot.locator('span').inner_text(),(tag,'title',i))
        if i<n:
            check(marker.locator('.pair:visible').count()==4,(tag,'facts',i))
            for v in marker.locator('.pair dd').all_text_contents():check(len(v)>3,(tag,i,v))
        else:check(marker.locator('.outside').is_visible(),tag)
        img=marker.locator('.scene');size=img.evaluate('im=>im.decode().then(()=>im.naturalWidth)');check(size>0,(tag,i))
        check(parse_qs(urlsplit(p.url).query).get('momento')==[str(i+1)],(tag,i,p.url))
        check(not marker.locator('.image-error').is_visible(),(tag,i))
        progress.append(dot.inner_text());viewport(p,tag)
        if i in [1,n//2,n-1] and not en and (game=='la-lampara' or game=='dyad'):
            p.evaluate("window.scrollTo({top:0,behavior:'instant'})");p.wait_for_timeout(130);snap(p,tag+'-'+str(i+1))
    click(marker.locator('.seeking .hot'),mobile)
    check(marker.locator('.dot').first.get_attribute('aria-pressed')=='true',(tag,'wrap'))
    click(marker.locator('.seeking button').first,mobile)
    check(marker.locator('.dot').last.get_attribute('aria-pressed')=='true',(tag,'back'))
    marker.locator('.dot').last.press('Home')
    marker.locator('.dot').first.press('ArrowRight')
    check(marker.locator('.dot').nth(1).get_attribute('aria-pressed')=='true',(tag,'arrow'))
    check(marker.locator('.switch').get_attribute('href').endswith('momento=2#curva'),(tag,'language continuity'))
    if game=='dyad':
        check('Mihai Pohontu' in marker.locator('.by').inner_text(),tag)
        click(marker.locator('.agency'),mobile)
        check(marker.locator('.choice-desc').is_visible() and marker.locator('.agency').get_attribute('aria-pressed')=='true',tag)
        check(marker.locator('.trace.choice').is_visible(),tag)
    if not en:
        click(marker.locator('.switch'),mobile)
        p.wait_for_function("()=>document.documentElement.lang==='en-US'",timeout=25000)
        p.locator('[data-moki-arc] .dot[aria-pressed=true]').wait_for()
        check(p.locator('html').get_attribute('lang')=='en-US',(tag,'switch'))
        check(marker.locator('.dot').nth(1).get_attribute('aria-pressed')=='true',(tag,'same point'))
    nav(p,q+'&recuerdo=1#curva')
    marker.locator('.reflect').wait_for()
    check(not marker.locator('.intent').is_visible(),(tag,'blind'))
    s=marker.locator('.strokes');box=s.bounding_box()
    for ratio in [.05,.31,.54,.89]:
        x=box['x']+box['width']*ratio;y=box['y']+box['height']*(.18+ratio*.6)
        if mobile:p.touchscreen.tap(x,y)
        else:p.mouse.click(x,y)
    check(marker.locator('.ink').count()>=3,(tag,'draw'))
    marker.locator('.feeling-input').first.fill('<img> test')
    click(marker.locator('.reflect .hot'),mobile)
    check('<img> test' in marker.locator('.your-notes').inner_text() and not marker.locator('.your-notes img').count(),(tag,'escape'))
    check('test' not in p.url and 'test' not in p.evaluate('JSON.stringify(localStorage)') and 'test' not in p.evaluate('JSON.stringify(sessionStorage)'),(tag,'privacy'))
    click(marker.locator('.legend .draw'),mobile)
    check(marker.locator('.ink').count()>=3,(tag,'kept'))
    if not en:snap(p,tag+'-sketch')
    click(marker.locator('.reflect .draw').first,mobile)
    check(marker.locator('.ink').count()==0 and marker.locator('.feeling-input').first.input_value()=='',(tag,'clear'))
    viewport(p,tag)
    print('CURVE',tag,len(progress),progress[0],progress[-1],flush=True)
def drill(p,en,mobile):
    lng='en' if en else 'es';tag='diary-'+lng+'-'+('390' if mobile else '1440')
    nav(p,'/juegos/dyad/?lang='+lng+'#diario');jour=p.locator('#diario')
    p.locator('#decisiones button').first.wait_for(timeout=36000)
    check(p.locator('html').get_attribute('lang')==('en-US' if en else 'es-MX'),tag)
    check(p.locator('article .credit:visible').count()==1 and 'Mihai Pohontu' in p.locator('article .credit:visible').inner_text(),tag)
    check(p.locator('#estudios [download]:visible').count()==3,(tag,'downloads'))
    check('Mihai Pohontu' in p.locator('footer p:visible').inner_text(),tag)
    check(p.locator('#decisiones button:visible').count()==3,(tag,'options'))
    initial=p.evaluate('JSON.stringify(localStorage)');titles=[]
    start=p.locator('#titular').inner_text()
    scroll(p,jour);snap(p,tag)
    def decision(i):
        click(p.locator('#decisiones button').nth(i),mobile);viewport(p,tag)
    def restart():
        click(p.locator('#volver'),mobile)
        check(p.locator('#titular').inner_text()==start,(tag,'restart'))
    click(p.locator('#oirmas'),mobile)
    p.wait_for_function("()=>/Detener|Stop/.test(document.querySelector('#oirmas').textContent)",timeout=14000)
    click(p.locator('#oirmas'),mobile)
    paths=[[1,0,0],[1,1],[0,0],[0,1,0],[0,2],[2,0]]
    for ii,path in enumerate(paths):
        for step in path:decision(step)
        title=p.locator('#titular').inner_text();titles.append(title)
        check(p.locator('#decisiones button').count()==0,(tag,path,title))
        if ii in [0,2]:
            scroll(p,p.locator('#prueba'));snap(p,tag+'-route'+str(ii))
        restart()
    check(len(set(titles))==5,(tag,titles))
    check(p.evaluate('JSON.stringify(localStorage)')==initial,(tag,'save'))
    check(p.locator('.notebook>details').count()==8,(tag,'stories'))
    for i in range(8):
        leaf=p.locator('.notebook details').nth(i)
        click(leaf.locator('summary'),mobile)
        check(leaf.locator('.leaf>div:visible').count()==1,(tag,'locale',i))
        img=leaf.locator('.leaf img:visible')
        img.scroll_into_view_if_needed()
        check(img.evaluate("el=>el.decode().then(()=>el.naturalWidth)")>0,(tag,'story_img',i))
        viewport(p,tag)
        if i==4 and not en:scroll(p,leaf);snap(p,tag+'-voice')
        click(leaf.locator('summary'),mobile)
    check(not p.locator('a[href*=drive],a[href*=libfile],a[href*=claude]').count(),(tag,'non-public reference'))
    check(p.locator('#taller').is_visible(),tag);scroll(p,p.locator('header'));snap(p,tag+'-cover')
    click(p.locator('header a[href="#curva"]'),mobile)
    p.wait_for_timeout(500);check(urlsplit(p.url).fragment=='curva',tag)
    click(p.locator('#curva .dot').nth(6),mobile)
    click(p.locator('header a[data-switch]:visible'),mobile)
    p.wait_for_function("lang=>document.documentElement.lang===lang",arg='es-MX' if en else 'en-US',timeout=25000)
    p.locator('#curva .dot[aria-pressed=true]').wait_for()
    check(p.locator('#curva .dot').nth(6).get_attribute('aria-pressed')=='true',(tag,'reopen'))
    print('DYAD',tag,titles,flush=True)
def chapter(p,en,mobile):
    lang='en' if en else 'es';tag=f'play-{lang}-'+('390' if mobile else '1440')
    nav(p,'/juegos/dyad/jugar/?lang='+lang)
    def stage(v):
        p.locator('#world[data-phase="'+str(v)+'"]').wait_for(timeout=25000)
        check(p.locator('html').get_attribute('lang')==('en-US' if en else 'es-MX'),(tag,v))
    def tap(sel,v=None):
        click(p.locator(sel),mobile)
        if v!=None:stage(v)
    def act(x,v):tap('[data-action="'+str(x)+'"]',v)
    def say(es,us,v):
        p.locator('#words').fill(us if en else es);tap('#send',v)
    stage(0);tap('#menu')
    check('Mihai Pohontu' in p.locator('#sheet').inner_text(),tag)
    tap('#close',0);tap('button[data-person="2"]',1);act(0,0)
    tap('button[data-person="0"]',3)
    say('Hola, ¿cómo te llamas?','Hello, what is your name?',4)
    act(1,5);say('Me da pena','I feel shy',6);act(0,8);act(0,9)
    tap('#left',9);tap('#shutter',10);snap(p,tag+'-limit')
    say('Perdón, me equivoqué','Sorry, my mistake',9);tap('#shutter',11)
    say('Te lo prometo','I promise',12)
    p.reload(wait_until='domcontentloaded',timeout=95000);stage(12)
    act(0,15);say('¿Vamos a la inauguración?','Let’s go to the gallery opening',18)
    snap(p,tag+'-date');act('rewind',12)
    act(2,14);act(0,20);snap(p,tag+'-space')
    act('again',0);tap('button[data-person="1"]',3)
    tap('#menu');tap('#lang');en=not en;stage(3)
    viewport(p,tag)
    print('PLAY',tag,'0>10>9>12>reload>18>rewind>20>Leo>switch',flush=True)
def systems(p,en,mobile):
    lang='en' if en else 'es';tag='portal-'+lang+'-'+('390' if mobile else '1440')
    start='/juegos/portal/'+('en/' if en else '')+'?lang='+lang+'#juegos'
    nav(p,start)
    check(p.locator('.cat .carta .arc-via').count()==4,(tag,'discover links'))
    check(p.locator('.cat .carta video[data-clip]').count()==4,tag)
    check('Mihai Pohontu' in p.locator('#dyad .via-credit').inner_text(),tag)
    viewport(p,tag)
    launch=p.locator('.moki-menu__btn').first;launch.wait_for(state='attached')
    if launch.is_visible():click(launch,mobile)
    target=p.locator('.moki-menu__list a[href="/juegos/dyad/"]').first
    target.wait_for(state='attached')
    if not target.is_visible():click(p.locator('.moki-menu__grp:has(a[href="/juegos/dyad/"])').locator('.moki-menu__grpbtn').first,mobile)
    target.wait_for()
    check(target.is_visible() and 'Dyad' in target.inner_text(),tag);snap(p,tag+'-menu')
    click(target,mobile);p.wait_for_url(lambda u:urlsplit(u).path=='/juegos/dyad/',timeout=20000,wait_until='domcontentloaded')
    for game in games:
        nav(p,front(p,game,en))
        item=p.locator('[data-moki-arc]').first
        item.locator('.scene').wait_for()
        if game!='dyad':click(p.locator('.sub a[href="#curva"]').first,mobile)
        else:click(p.locator('header a[href="#curva"]'),mobile)
        scroll(p,item);viewport(p,tag+game)
        check(item.locator('.scene').evaluate('im=>im.decode().then(()=>im.naturalWidth)')>0,(tag,game,'embedded'))
        check(item.locator('.dot').count()==games[game]+1,(tag,game))
        check(item.locator('.arc-head .expand').get_attribute('href').startswith('/juegos/portal/recorrido/?juego='+game+'&lang='+lang),(tag,game))
        if game in ['la-lampara','dyad']:snap(p,tag+'-'+game)
        if game=='la-lampara':
            check(p.locator('#diario .arc-journal').count()==1,tag)
            click(p.locator('#diario .arc-journal a'),mobile)
            check(urlsplit(p.url).fragment=='curva',tag)
    nav(p,'/juegos/la-lampara/diseno/?lang='+lang+'#'+lang+'-curva')
    cv=p.locator('#'+lang+'-curva .dot')
    cv.first.wait_for();check(cv.count()==20,tag)
    check(p.locator('[data-moki-arc]:visible').count()==1,tag)
    print('MENU',tag,'4 pages + Enfold design',flush=True)
if __name__=='__main__':
 with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('DYAD_CHROMIUM') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling'])
    for mobile in [False,True]:
     for en in [False,True]:
        if smoke and en:continue
        ctx=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':1440,'height':924},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce' if mobile else 'no-preference',locale='en-US' if en else 'es-MX')
        p=ctx.new_page();p.set_default_timeout(40000)
        js=[];bad=[]
        p.on('pageerror',lambda e:js.append(str(e)[:220]))
        p.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 and ('/recorrido/' in r.url or '/dyad/' in r.url or 'menu.' in r.url) else None)
        if os.getenv('MOKI_TLS_ADAPTER'):
            from https_adapter import transport
            transport(p,base)
        else:
            def gate(rt):
                if rt.request.method!='GET' or urlsplit(rt.request.url).netloc!=urlsplit(base).netloc:rt.abort()
                else:rt.continue_()
            p.route('**/*',gate)
        for method,tag in [(drill,'diary'),(systems,'menu'),(chapter,'play')]+[(lambda a,e,m,g=g:curve(a,g,e,m),g) for g in games if not smoke or g in ('la-lampara','dyad')]:
            try:
                js.clear();bad.clear();method(p,en,mobile)
                check(not bad,('bad responses',bad[:8]))
                check(not js,('exceptions',js[:6]))
                results.append([tag,en,mobile])
            except Exception as e:
                traceback.print_exc(limit=4);issues.append([tag,en,mobile,str(e)[:500],bad[:5],js[:5]])
                try:snap(p,'FAIL-'+tag+'-'+str(int(en))+'-'+str(int(mobile)))
                except Exception:pass
        ctx.close()
    b.close()
print(json.dumps({'passed':len(results),'issues':issues},ensure_ascii=False),flush=True)
if issues:sys.exit(1)
