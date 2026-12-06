"""HTTP tests for the finite harvest and permanent single-use lamp."""
import os
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from sluice import KEY

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

root=Path(__file__).resolve().parents[2]
url=os.environ.get('HARVEST_URL')
if not url:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/RUN.html'

def play(page,garden):
    def click(name):
        b=page.get_by_role('button',name=name,exact=True)
        b.tap() if garden else b.click()
    def amount(expected):
        expect(page.locator('#ledger')).to_contain_text('Vorrat '+str(expected))
        assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).harvest.roots",KEY)==expected

    page.goto(url,wait_until='domcontentloaded')
    page.evaluate("""([key,garden])=>localStorage.setItem(key,JSON.stringify({
      version:1,pos:0,flags:{'core.flag.body_stolen':garden,'core.flag.body_promised':!garden},
      reputation:{},quests:{},finished:true,won:true,fight:null,node:null,note:'Zuhause.',
      region:'turmhof',yard:{won:true,exploring:true,heart:'moss'},
      sluice:{route:garden?'tunnel':'repair',repaired:!garden},
      tower:{route:garden?'tunnel':'repair',built:true,supplies:true,prepared:true,...(garden?{discovery:'done'}:{})}
    }))""",[KEY,garden])
    page.reload(wait_until='domcontentloaded')
    click('Zur Schleuse zurück')
    click('Pegelsteg · Feld 13')
    click('Leuchtwurzel in die Fassung setzen')
    expect(page.get_by_text('Die Fassung ist leer.',exact=False)).to_be_visible()
    expect(page.get_by_role('button',name='Pegelkammer · Feld 12')).to_have_count(0)
    click('Zum Turmhof aufbrechen')
    click('Leuchtgarten · Feld 9' if garden else 'Turmtor · Feld 1')
    b=page.get_by_role('button',name='Zwei Leuchtwurzeln ernten' if garden else 'Jorins Leuchtwurzel mitnehmen',exact=True)
    if garden:b.tap()
    else:
        b.focus()
        page.keyboard.press('Enter')
    initial=2 if garden else 1
    amount(initial)
    page.reload(wait_until='domcontentloaded')
    amount(initial)
    click('Erntestelle prüfen' if garden else 'Jorin nach Leuchtwurzeln fragen')
    amount(initial)
    click('Zur Schleuse zurück')
    click('Pegelsteg · Feld 13')
    if garden:click('Leuchtwurzel in die Fassung setzen')
    else:page.keyboard.press('e')
    amount(initial-1)
    page.reload(wait_until='domcontentloaded')
    click('Wurzellampe prüfen')
    amount(initial-1)
    click('Pegelkammer · Feld 12')
    expect(page.locator('.here')).to_have_attribute('aria-label','Pegelkammer · Feld 12')
    click('Alte Pegeltafel untersuchen')
    expect(page.get_by_text('Der Bach hat also auch eine Vergangenheit.',exact=False)).to_be_visible()
    click('Zum Turmhof aufbrechen')
    click('Leuchtgarten · Feld 9' if garden else 'Turmtor · Feld 1')
    click('Erntestelle prüfen' if garden else 'Jorin nach Leuchtwurzeln fragen')
    page.reload(wait_until='domcontentloaded')
    amount(initial-1)
    click('Zur Schleuse zurück')
    expect(page.get_by_role('button',name='Pegelkammer · Feld 12')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
    for garden in [True,False]:
        page=browser.new_page(viewport={'width':390 if garden else 1280,'height':850},has_touch=garden,is_mobile=garden,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        play(page,garden)
        assert not errors,errors
        page.close()
        print('PASS finite stock, consumption, old save, repeat and reload:',garden)
