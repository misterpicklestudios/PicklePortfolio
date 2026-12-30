"""Looks for things that cover text, on every tab and project, at four sizes. Usage: python3 tools/overlap.py"""
import http.server,threading,functools,pathlib
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
root=pathlib.Path(__file__).parent.parent/'site'; s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
JS="""()=>{const out=[],bar=document.querySelector('.bar').getBoundingClientRect().bottom+4,leaf=[...document.querySelectorAll('h1,h2,h3,h4,p,li,strong,small,a,button,label,figcaption,summary,output,b')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&e.checkVisibility()&&!e.closest('.sleeve,.bar,#mascot,.dilly,[aria-hidden=true],svg,.sr'));
const seen=[];for(const e of leaf){const g=document.createRange();const boxes=[];for(const n of e.childNodes)if(n.nodeType===3&&n.data.trim()){g.selectNodeContents(n);boxes.push(...g.getClientRects())}
for(const q of boxes){if(q.width<6||q.top<bar||q.bottom>innerHeight-2)continue;if(q.left<-1||q.right>innerWidth+1){if(!e.closest('.phones,.thumbs,.newsrow,#sub'))out.push(['off screen',e.textContent.trim().slice(0,30)]);continue}
for(const u of [.08,.5,.92]){const x=q.left+q.width*u,y=q.top+q.height/2,t=document.elementsFromPoint(x,y).find(k=>getComputedStyle(k).pointerEvents!=='none');if(t&&t!==e&&!e.contains(t)&&!t.contains(e)&&!t.closest('dialog'))out.push([t.className||t.tagName,e.textContent.trim().slice(0,30)])}
seen.push([e,q])}}
for(let i=0;i<seen.length;i++)for(let j=i+1;j<seen.length;j++){const [a,p]=seen[i],[b,q]=seen[j];if(a===b||a.contains(b)||b.contains(a))continue;const w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>3&&h>5)out.push(['text on text',a.textContent.trim().slice(0,24)+' / '+b.textContent.trim().slice(0,24)])}
return [...new Set(out.map(o=>o.join(': ')))]}"""
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for lang in ('en','nl'):
        for w,h in ((1511,790),(1920,960),(1040,780),(390,844)):
            g=b.new_page(viewport=dict(width=w,height=h)); g.add_init_script(f"localStorage['pickle.lang']='{lang}'")
            g.route('https://assets.tcgdex.net/**',lambda r:r.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="245" height="337"/>',headers={'access-control-allow-origin':'*'})); g.route('https://api.tcgdex.net/**',lambda r:r.fulfill(json={'pricing':{'cardmarket':{'trend':12.5}}},headers={'access-control-allow-origin':'*'}))
            for v in ('top','games','pokemon','software','news','progress','earth','clever','coin','binder','chase','stand'):
                g.goto(f'http://127.0.0.1:{s.server_port}/#{v}'); g.wait_for_timeout(1300); H2=g.evaluate('document.documentElement.scrollHeight'); found=set()
                for y in range(0,H2,int(h*.6)): g.evaluate(f"scrollTo({{top:{y},behavior:'instant'}})"); g.wait_for_timeout(60); found|=set(g.evaluate(JS))
                for f in sorted(found): bad+=1; print(lang,w,v,'|',f)
            g.close()
print('overlaps:',bad)
