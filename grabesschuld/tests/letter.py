"""Exercise Jorin's two entrances and both delivery outcomes over HTTP."""
import os
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from sluice import KEY

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

root=Path(__file__).resolve().parents[2]
url=os.environ.get('LETTER_URL')
if not url:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/RUN.html'

def play(page,repair,opened,discovered):
    def click(name):
        button=page.get_by_role('button',name=name,exact=True)
        button.click() if repair else button.tap()

    page.goto(url,wait_until='domcontentloaded')
    page.evaluate("""([key,repair,discovered])=>localStorage.setItem(key,JSON.stringify({
        version:1,pos:repair?19:15,flags:{'core.flag.body_stolen':!repair,'core.flag.body_promised':repair},
        reputation:{'core.faction.gravekeepers':repair?0:-10},quests:{},finished:true,won:true,fight:null,node:null,
        note:'Zuhause.',region:'turmhof',yard:{heart:'ember',won:true,exploring:true},
        sluice:{route:repair?'repair':'tunnel',repaired:repair},
        tower:{route:repair?'repair':'tunnel',supplies:true,prepared:true,built:true,...(discovered?{discovery:'done'}:{})}
    }))""",[KEY,repair,discovered])
    page.reload(wait_until='domcontentloaded')
    click(('Rastbank · Feld 7' if discovered else 'Turmtor · Feld 1') if repair else 'Seitendurchlass · Feld 5')
    click('Jorins Zustellung annehmen')
    page.reload(wait_until='domcontentloaded')
    page.keyboard.press('e')
    expect(page.get_by_role('button',name='Siegel unversehrt lassen',exact=True)).to_be_visible()
    click('Siegel brechen und Bericht lesen' if opened else 'Siegel unversehrt lassen')
    if opened:expect(page.get_by_text('Das Wachs bricht.',exact=False)).to_be_visible()
    page.reload(wait_until='domcontentloaded')
    click('Zur Schleuse mit dem Brief')
    click('Wachsteg · Feld 3')
    if repair:page.keyboard.press('e')
    else:click('Veit den Brief übergeben')
    expect(page.locator('#objective')).to_contain_text('Abgeschlossen · Jorins erste Zustellung')
    expected_ruf=(0 if repair else -10)+(-2 if opened else 2)
    def reputation():
        return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).reputation['core.faction.gravekeepers']",KEY)
    assert reputation()==expected_ruf
    page.reload(wait_until='domcontentloaded')
    click('Mit Veit über den Brief sprechen')
    assert reputation()==expected_ruf
    if opened:
        expect(page.get_by_role('button',name='Wachpfad · Feld 5')).to_have_count(0)
        click('Unterlauf · Feld 18')
        click('Die zweite Kerbe suchen')
        expect(page.get_by_text('Der Bericht stimmt.',exact=False)).to_be_visible()
    else:
        click('Wachpfad · Feld 5')
        expect(page.locator('.here')).to_have_attribute('aria-label','Wachpfad · Feld 5')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
    for repair,opened,discovered in [(True,False,False),(False,True,True),(True,True,True),(False,False,False)]:
        page=browser.new_page(viewport={'width':1280 if repair else 390,'height':850},has_touch=not repair,is_mobile=not repair,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        play(page,repair,opened,discovered)
        assert not errors,errors
        page.close()
        print('PASS letter:',repair,opened,discovered)
