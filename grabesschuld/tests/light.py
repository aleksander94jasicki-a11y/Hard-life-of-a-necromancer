"""HTTP entry, legacy tower saves, both discoveries, keyboard and touch."""
import os
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from sluice import KEY

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(Path(__file__).resolve().parents[2])))
Thread(target=server.serve_forever,daemon=True).start()
URL=os.environ.get('LIGHT_URL',f'http://127.0.0.1:{server.server_port}/RUN.html')

def play(page,repair,touch):
    def click(name):
        b=page.get_by_role('button',name=name,exact=True)
        b.tap() if touch else b.click()
    page.goto(URL)
    page.evaluate("""([key,repair])=>localStorage.setItem(key,JSON.stringify({
      version:1,pos:repair?19:15,flags:{'core.flag.body_stolen':!repair,'core.flag.body_promised':repair},
      reputation:{},quests:{'core.quest.homecoming':'resolved'},finished:true,won:true,fight:null,node:null,
      note:'Zuhause.',region:'turmhof',yard:{heart:'ember',won:true,exploring:true},
      sluice:{route:repair?'repair':'tunnel',repaired:repair},
      tower:{route:repair?'repair':'tunnel',supplies:true,prepared:true,built:true}
    }))""",[KEY,repair])
    page.reload()
    destination='Rastbank · Feld 7' if repair else 'Leuchtgarten · Feld 9'
    expect(page.get_by_role('button',name=destination,exact=True)).to_have_count(0)
    click('Turmtor · Feld 1' if repair else 'Grünes Regenbeet · Feld 16')
    if touch:click('Besucher im Lampenschein ansprechen' if repair else 'Leuchten im Regenbeet untersuchen')
    else:page.keyboard.press('e')
    expect(page.get_by_text('Ein durchnässter Bote' if repair else 'Zwischen den Trieben glimmt',exact=False)).to_be_visible()
    raw=page.evaluate('(key)=>localStorage.getItem(key)',KEY)
    page.reload()
    assert page.evaluate('(key)=>localStorage.getItem(key)',KEY)==raw
    click('Arbeitstisch · Feld 13')
    click('Bretter zur Rastbank verbinden' if repair else 'Leuchtwurzeln vorbereiten')
    page.reload()
    click('Rastbank aufstellen' if repair else 'Leuchtgarten anlegen')
    expect(page.get_by_role('button',name=destination,exact=True)).to_be_visible()
    page.reload()
    click(destination)
    expect(page.locator('.here')).to_have_attribute('aria-label',destination)
    click('Mit Jorin sprechen' if repair else 'Leuchtwurzeln betrachten')
    expect(page.get_by_text('Antworten dauern meistens länger' if repair else 'Licht braucht auch mal Wasser',exact=False)).to_be_visible()
    click('Zur Schleuse zurück')
    click('Zum Turmhof aufbrechen')
    page.reload()
    expect(page.get_by_role('button',name=destination,exact=True)).to_be_visible()
    expect(page.locator('#objective')).to_contain_text('Was das Licht findet')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
    for repair in [True,False]:
        page=browser.new_page(viewport={'width':1280 if repair else 390,'height':844},has_touch=not repair,is_mobile=not repair,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        play(page,repair,not repair)
        assert not errors,errors
        page.close()
        print('PASS HTTP discovery, legacy save, map consequence, return and reload',repair)
