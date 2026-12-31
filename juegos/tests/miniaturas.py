"""Run with Playwright plus a Chromium executable. No changes on the server."""
import os,sys,hashlib,json,threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from time import monotonic
root=Path(__file__).resolve().parent.parent
local=root/'sitio'
if not local.exists():local=root/'portal'
base=sys.argv[1].rstrip('/') if len(sys.argv)>1 else ''
if not base:
 class Handler(SimpleHTTPRequestHandler):
  def __init__(self,*a,**kw):super().__init__(*a,directory=str(local),**kw)
  def log_message(self,*a):pass
 server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{server.server_port}'
out=Path(sys.argv[2]) if len(sys.argv)>2 else None
if out:out.mkdir(exist_ok=True,parents=True)
def mark(p,name):
 if out:p.screenshot(path=str(out/(name+'.jpg')),quality=82)
def test(b,locale,device):
 phone=device=='touch'
 reduced=device=='reduced'
 size=dict(width=390,height=844) if phone else dict(width=1320,height=860)
 record={} if not os.getenv('MOKI_RECORD') or not out or device!='pointer' or locale=='en' else dict(record_video_dir=str(out),record_video_size=size)
 ctx=b.new_context(viewport=size,has_touch=phone,is_mobile=phone,reduced_motion='reduce' if reduced else 'no-preference',**record)
 p=ctx.new_page()
 p.set_default_timeout(22000)
 errors=[];loaded=[]
 if os.getenv('MOKI_TLS_ADAPTER'):
  from https_adapter import transport
  transport(p,base)
 if device=='save':p.add_init_script("Object.defineProperty(navigator.connection,'saveData',{get:()=>true})")
 if device=='offline':p.route('**/*.mp4',lambda route:route.abort())
 p.on('pageerror',lambda e:errors.append(str(e)[:120]))
 p.on('request',lambda req:loaded.append(req.url.split('/')[-1]) if '.mp4' in req.url else None)
 p.goto(base+('/juegos/' if locale=='alias' else '/juegos/portal/'+('en/' if locale=='en' else ''))+'#juegos',wait_until='domcontentloaded',timeout=120000)
 p.wait_for_selector('.cat .carta .foto')
 cards=p.locator('.cat .carta')
 names=cards.locator('h2').all_text_contents()
 assert len(names)>=4 and len(set(names))==len(names),names
 assert cards.locator('.foto video[data-clip][muted][loop][playsinline][preload=none]').count()==len(names),names
 assert cards.locator('.foto > img').count()==len(names)
 dest=cards.evaluate_all("""a=>a.map(c=>[c.querySelector('.foto').getAttribute('href'),c.querySelector('.bot.p').getAttribute('href')])""")
 assert all(h and h==g for h,g in dest),dest
 if not phone:assert not loaded,loaded
 assert not p.evaluate('document.documentElement.scrollWidth>innerWidth')
 steps=[]
 for i,name in enumerate(names):
  card=cards.nth(i);el=card.locator('.foto');video=el.locator('video')
  el.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
  if not phone:el.hover()
  if reduced or device=='save':
   p.wait_for_timeout(130)
   assert not card.locator('.foto video').evaluate('v=>!v.paused||v.closest(".carta").matches(".en-marcha,.viva")')
   assert el.locator('img').evaluate('x=>getComputedStyle(x).transform')=='none'
   assert not loaded,loaded
   continue
  if device=='offline':
   p.wait_for_timeout(250)
   assert el.locator('img').evaluate("x=>x.getAnimations().length>0 && x.naturalWidth>0") and video.evaluate('v=>v.paused')
   continue
  p.wait_for_function("(i)=>{let c=document.querySelectorAll('.cat .carta')[i],v=c.querySelector('video');return c.matches('.viva')&&!v.paused && v.currentTime>.07}",arg=i,timeout=22000)
  assert p.locator('.cat .viva').count()==1
  # Compare frames drawn from the actual video so a scale transition cannot pass.
  def sample():return video.evaluate("""v=>{let c=document.createElement('canvas');c.width=96;c.height=56;let g=c.getContext('2d');g.drawImage(v,0,0,96,56);return [v.currentTime, v.muted, getComputedStyle(v).opacity, v.videoWidth, Array.from(g.getImageData(0,0,96,56).data)]}""")
  p.wait_for_timeout(250);a=sample();p.wait_for_timeout(730);z=sample()
  delta=sum(abs(x-y)>5 for x,y in zip(a[-1],z[-1]))
  if delta<24:p.wait_for_timeout(680);z=sample();delta=sum(abs(x-y)>5 for x,y in zip(a[-1],z[-1]))
  assert a[0]!=z[0] and z[1] and float(z[2])>.97 and z[3]>0 and delta>23,(name,a[:4],z[:4],delta)
  steps.append((name,round(z[0],2),delta))
  if locale=='es':mark(p,f'{device}-{i}')
  if not phone:
   p.mouse.move(1,1);p.wait_for_timeout(75);assert video.evaluate("v=>v.paused && !v.closest('.carta').matches('.viva,.en-marcha')")
 if device=='pointer':
  # When focus leaves the catalog with a pointer still on a game, hover wins again.
  cards.first.locator('.foto').hover()
  cards.nth(1).locator('h2 a').focus();p.keyboard.press('Tab')
  p.wait_for_function("document.querySelectorAll('.cat .carta')[1].matches('.viva')")
  p.evaluate("document.activeElement.blur()")
  p.wait_for_function("document.querySelector('.cat .carta').matches('.viva')",timeout=2300)
  # Exercise the page transition handlers. This synthetic event does not switch OS tabs.
  p.evaluate("window.dispatchEvent(new PageTransitionEvent('pagehide'))")
  assert p.evaluate("Array.from(document.querySelectorAll('.cat video')).every(v=>v.paused)")
  p.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow'))")
  p.wait_for_function("document.querySelector('.cat .carta').matches('.viva')",timeout=2300)
  p.mouse.move(1,1)
  # A quick sweep can't leave the wrong card playing.
  for i in range(len(names)):
   cards.nth(i).locator('.foto').hover()
   p.mouse.move(1,1)
  p.wait_for_timeout(170)
  assert p.evaluate("Array.from(document.querySelectorAll('.cat video')).every(v=>v.paused)")
  for i in range(len(names)):
   card=cards.nth(i)
   card.locator('h2 a').focus();p.keyboard.press("Tab")
   p.wait_for_function("i=>document.querySelectorAll('.cat .carta')[i].classList.contains('viva')",arg=i)
  p.emulate_media(reduced_motion='reduce');p.wait_for_function("!document.querySelector('.cat .en-marcha')",timeout=1100)
  assert not p.locator('.cat .en-marcha').count()
  p.emulate_media(reduced_motion='no-preference')
  # Future entry without a video exercises the safety net, not a release exception.
  p.evaluate("""()=>{let root=document.querySelector('.cat'),c=root.querySelector('.carta').cloneNode(true);c.className='carta';c.removeAttribute('id');c.querySelector('video').remove();root.appendChild(c)}""")
  future=cards.last.locator('.foto');future.hover();p.wait_for_timeout(280)
  assert future.locator('img').evaluate('e=>e.getAnimations().length>0')
 if phone:
  if locale=='es':
   p.wait_for_function("!document.querySelector('.cat .en-marcha')",timeout=5500);assert not p.locator('.cat .en-marcha').count()
  cards.last.locator('.foto').tap(no_wait_after=True)
  from urllib.parse import urljoin
  p.wait_for_url(urljoin(base,dest[-1][0]),timeout=60000,wait_until='commit')
 assert not errors,errors
 print('PASS',locale,device,'previews',steps or 'suppressed/fallback', 'requests',len(loaded),flush=True)
 ctx.close()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('DYAD_CHROMIUM') or None)
 for s in ('es','en','alias'):
  for mode in (['pointer','touch','reduced','save','offline'] if s=='es' else ['pointer'] if s=='alias' else ['pointer','touch','reduced']):test(b,s,mode)
 b.close()
