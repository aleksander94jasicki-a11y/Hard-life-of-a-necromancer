"""Check animated models, combat poses and static reduced-motion output over HTTP."""
import os
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

KEY='hard-to-be-a-necromancer.grabesschuld.v1'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(Path(__file__).resolve().parents[2])))
Thread(target=server.serve_forever,daemon=True).start()
URL=os.environ.get('ART_URL',f'http://127.0.0.1:{server.server_port}/RUN.html')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for reduced in [False,True]:
        page=browser.new_page(viewport={'width':390 if reduced else 1280,'height':900},
                             reduced_motion='reduce' if reduced else 'no-preference',has_touch=reduced,is_mobile=reduced)
        page.add_init_script('''(() => {
          window.meshDraws = 0;
          window.meshCastDraws = 0;
          window.klausDraws = new Set();
          window.martaDraws = 0;
          const meshCanvases = new WeakSet();
          const drawImage = CanvasRenderingContext2D.prototype.drawImage;
          CanvasRenderingContext2D.prototype.drawImage = function(source,...args) {
            const actor=this.canvas.closest('.actor-klaus');
            const marta=this.canvas.closest('.actor-marta');
            if (source instanceof HTMLCanvasElement) {
              const context=source.getContext('webgl');
              if ((context && !context.isContextLost()) || meshCanvases.has(source)) {
                meshCanvases.add(this.canvas);
                if (actor) window.klausDraws.add(actor.dataset.motion || 'idle');
                if (marta) window.martaDraws++;
              }
            }
            return drawImage.call(this,source,...args);
          };
          const draw = WebGLRenderingContext.prototype.drawArrays;
          WebGLRenderingContext.prototype.drawArrays = function(...args) {
            if (args[2] > 1000) {
              window.meshDraws++;
              if (document.querySelector('.actor-necromancer[data-motion="cast"]')) window.meshCastDraws++;
            }
            return draw.apply(this,args);
          };
        })();''')
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(URL,wait_until='domcontentloaded')
        page.wait_for_function("window.meshDraws > 0")
        page.wait_for_timeout(120)
        portrait=page.locator('#party .actor-necromancer canvas')
        before=portrait.evaluate('(c)=>c.toDataURL()')
        page.wait_for_function("window.klausDraws.has('idle')")
        save=page.evaluate('(key)=>localStorage.getItem(key)',KEY)
        page.wait_for_timeout(310)
        after=portrait.evaluate('(c)=>c.toDataURL()')
        assert (before==after)==reduced,'idle pose / reduced-motion output'
        assert page.evaluate('(key)=>localStorage.getItem(key)',KEY)==save,'drawing must not alter save'
        if reduced:
            page.get_by_role('button',name='Marta · Feld 5',exact=True).tap()
            expect(page.locator('.walking')).to_have_count(0)
            page.reload()
            expect(page.locator('.here')).to_have_attribute('aria-label','Marta · Feld 5')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.get_by_role('button',name='Mit Marta sprechen',exact=True).tap()
            page.wait_for_function('window.martaDraws > 0')
            marta=page.locator('figure.portrait.marta canvas')
            before=marta.evaluate('(c)=>c.toDataURL()')
            page.wait_for_timeout(260)
            assert before==marta.evaluate('(c)=>c.toDataURL()'), 'Marta reduced-motion portrait'
        else:
            def click(name):
                page.get_by_role('button',name=name,exact=True).click()
                page.wait_for_function("!document.querySelector('#scene').inert")
            click('Marta · Feld 5')
            click('Mit Marta sprechen')
            page.wait_for_function('window.martaDraws > 0')
            marta=page.locator('figure.portrait.marta canvas')
            expect(marta).to_be_visible()
            before=marta.evaluate('(c)=>c.toDataURL()')
            page.wait_for_timeout(310)
            assert before!=marta.evaluate('(c)=>c.toDataURL()'), 'Marta idle animation in the dialogue'
            click('Du könntest Hilfe gebrauchen. Ich auch.')
            click('Abgemacht.')
            click('Beinhaus · Feld 15')
            click('Beinhaus öffnen')
            page.evaluate('''()=>{
              window.poses=new Set();
              new MutationObserver(records=>{for(const record of records){
                const pose=record.target.dataset?.motion;if(pose)window.poses.add(pose);
              }}).observe(document.querySelector('#scene'),{subtree:true,attributes:true,attributeFilter:['data-motion']});
            }''')
            for _ in range(60):
                if page.get_by_text('Das Beinhaus schweigt',exact=True).count():break
                attacks=page.locator('button:enabled').filter(has_text=' gegen ')
                if attacks.count():click(attacks.first.inner_text())
                elif page.get_by_role('button',name='Schritt →',exact=True).is_enabled():click('Schritt →')
                else:click('Zug beenden')
            expect(page.get_by_text('Das Beinhaus schweigt',exact=True)).to_be_visible()
            poses=set(page.evaluate('Array.from(window.poses)'))
            assert {'cast','strike','hit','fall'}<=poses,poses
            assert page.evaluate('window.meshCastDraws > 0')
            assert page.evaluate("window.klausDraws.has('strike')")
            click('Emil mitnehmen')
            # Reloadable old combat saves must also animate Klaus taking hits and falling.
            page.evaluate('''key=>{
              const save=JSON.parse(localStorage.getItem(key));
              save.fight=Rules.battle(chapters[0].encounter);
              localStorage.setItem(key,JSON.stringify(save));
            }''',KEY)
            page.reload()
            for _ in range(40):
                if page.get_by_text('Die Laterne erlischt',exact=True).count():break
                click('Zug beenden')
            expect(page.get_by_text('Die Laterne erlischt',exact=True)).to_be_visible()
            assert page.evaluate("window.klausDraws.has('hit') && window.klausDraws.has('fall')")
            page.reload()
            expect(page.get_by_text('Die Laterne erlischt',exact=True)).to_be_visible()
            click('Kampf erneut beginnen')
            page.reload()
            expect(page.get_by_role('heading',name='Im Beinhaus',exact=True)).to_be_visible()
        assert not errors,errors
        print('PASS HTTP artwork, save stability, '+('touch and static reduced motion' if reduced else 'idle, cast, strike, hit, fall and victory reload'))
        page.close()
    page=browser.new_page(reduced_motion='reduce')
    page.add_init_script('''(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(kind,...args) {
        return kind.startsWith('webgl') ? null : getContext.call(this,kind,...args);
      };
    })();''')
    page.goto(URL,wait_until='domcontentloaded')
    page.wait_for_function('''() => {
      const c=document.querySelector('#party .actor-necromancer canvas');
      return c?.getContext('2d').getImageData(0,0,c.width,c.height).data.some(value=>value!==0);
    }''')
    page.keyboard.press('d')
    expect(page.locator('.here')).to_have_attribute('aria-label','Weg · Feld 2')
    page.get_by_role('button',name='Marta · Feld 5',exact=True).click()
    page.get_by_role('button',name='Mit Marta sprechen',exact=True).click()
    page.wait_for_function('''() => {
      const c=document.querySelector('figure.portrait.marta canvas');
      return c?.getContext('2d').getImageData(0,0,c.width,c.height).data.some(value=>value!==0);
    }''')
    print('PASS fallback without WebGL for the party and Marta')
    browser.close()
server.shutdown()
