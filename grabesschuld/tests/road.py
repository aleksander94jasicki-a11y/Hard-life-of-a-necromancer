"""Exercise the connecting road with old saves, both story branches and return travel."""
import os
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
KEY='hard-to-be-a-necromancer.grabesschuld.v1'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(Path(__file__).resolve().parents[2])))
Thread(target=server.serve_forever,daemon=True).start()
URL=os.environ.get('ROAD_URL',f'http://127.0.0.1:{server.server_port}/RUN.html')

def play(page,theft):
    def press(name):
        button=page.get_by_role('button',name=name,exact=True)
        button.tap() if theft else button.click()
    def here(label):
        expect(page.locator('.here')).to_have_attribute('aria-label',label)
    page.goto(URL,wait_until='domcontentloaded')
    page.evaluate("""([key,theft])=>localStorage.setItem(key,JSON.stringify({
      version:1,pos:4,flags:{'core.flag.body_stolen':theft,'core.flag.body_promised':!theft},
      reputation:{'core.faction.gravekeepers':theft?-10:0},
      quests:{'core.quest.body':'resolved'},node:null,fight:null,won:true,finished:true,note:'Emil ist zurück.'
    }))""",[KEY,theft])
    page.reload(wait_until='domcontentloaded')
    press('Zu Fuß zum Werkhof')
    here('Weg · Feld 2')
    # The low wall remains impassable.
    page.keyboard.press('d')
    here('Weg · Feld 2')
    if theft:press('Bildstock · Feld 8')
    else:
        page.keyboard.press('s');page.keyboard.press('d')
    here('Bildstock · Feld 8')
    press('Den Bildstock ansehen')
    expect(page.locator('.story')).to_contain_text('Steckbrief' if theft else 'Für Heimkehrer')
    page.reload(wait_until='domcontentloaded')
    here('Bildstock · Feld 8')
    expect(page.locator('.story')).to_contain_text('Steckbrief' if theft else 'Für Heimkehrer')
    press('Weglicht · Feld 14')
    press('Das Weglicht ansehen')
    expect(page.locator('.story')).to_contain_text('Eisenkasten')
    if not theft:
        page.locator('.map').screenshot(path='/tmp/road-release.png')
    if theft:press('Werkhoftor · Feld 20')
    else:
        page.keyboard.press('s');page.keyboard.press('d')
    expect(page.get_by_role('heading',name='Der kalte Werkhof',exact=True)).to_be_visible()
    here('Hoftor · Feld 1')
    assert page.evaluate("state.yard.ticket")== (not theft)
    # Progress and resources acquired earlier in the yard must survive return travel.
    page.evaluate("""key=>{
      const save=JSON.parse(localStorage.getItem(key));
      save.yard.coil=true;save.yard.seal=true;
      save.harvest={roots:2,collected:true,lit:true,tabletRead:true};
      save.sluice={route:'repair',repaired:true,warning:'confirmed'};
      localStorage.setItem(key,JSON.stringify(save));
    }""",KEY)
    page.reload(wait_until='domcontentloaded')
    press('Zum Friedhofsweg')
    here('Weg · Feld 19')
    for key in ['w','w','a','a','w','a']:page.keyboard.press(key)
    here('Marta · Feld 5')
    page.reload(wait_until='domcontentloaded')
    here('Marta · Feld 5')
    press('Mit Marta sprechen')
    expect(page.locator('.story')).to_contain_text('Steckbrief bleibt' if theft else 'Emil ist zu Hause')
    press('Zum Friedhofsweg')
    press('Werkhoftor · Feld 20')
    here('Hoftor · Feld 1')
    assert page.evaluate('state.yard.coil && state.yard.seal')
    assert page.evaluate("state.harvest.roots===2 && state.sluice.warning==='confirmed'")
    assert page.evaluate("state.flags['core.flag.body_stolen']")==theft
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    # Existing direct travel remains available for a save at the old ending.
    page.evaluate("""key=>{
      const save=JSON.parse(localStorage.getItem(key));
      delete save.yard;delete save.region;save.pos=4;
      localStorage.setItem(key,JSON.stringify(save));
    }""",KEY)
    page.reload(wait_until='domcontentloaded')
    press('Weiter zu Günthers Werkhof')
    here('Hoftor · Feld 1')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
        for theft in [False,True]:
            page=browser.new_page(viewport={'width':390 if theft else 1280,'height':900},
              has_touch=theft,is_mobile=theft,reduced_motion='reduce' if theft else 'no-preference')
            errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
            play(page,theft)
            assert not errors,errors
            print('PASS road both directions, old save, dialogue memory, resources and reload:',theft,flush=True)
            page.close()
        browser.close()
    server.shutdown()
