"""Exercise the high-water evidence and both durable outcomes over HTTP."""
import os
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright
from sluice import KEY

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

URL = os.environ.get('HIGH_WATER_URL')
if not URL:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(
        Quiet, directory=str(Path(__file__).resolve().parents[2])))
    Thread(target=server.serve_forever, daemon=True).start()
    URL = f'http://127.0.0.1:{server.server_port}/RUN.html'

def play(page, opened, touch):
    def press(name):
        b = page.get_by_role('button', name=name, exact=True)
        b.tap() if touch else b.click()

    def absent(name):
        expect(page.get_by_role('button', name=name, exact=True)).to_have_count(0)

    def read_tablet():
        press('Pegelkammer · Feld 12')
        if touch:
            press('Alte Pegeltafel untersuchen')
        else:
            page.keyboard.press('e')
        expect(page.get_by_text('ab der zweiten Kerbe auf den Unterlauf tritt', exact=False)).to_be_visible()
        page.reload(wait_until='domcontentloaded')

    def check_sign(label):
        page.reload(wait_until='domcontentloaded')
        expect(page.locator('#objective')).to_contain_text(label)
        press('Unterlauf · Feld 18')
        press(label+' ansehen')
        expect(page.locator('.here')).to_have_attribute('aria-label', 'Unterlauf · Feld 18')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

    page.goto(URL, wait_until='domcontentloaded')
    # The old release stored the letter seal and lamp, but no tablet flag or warning.
    page.evaluate("""([key,opened]) => localStorage.setItem(key,JSON.stringify({
        version:1,pos:2,flags:{'core.flag.body_stolen':opened,'core.flag.body_promised':!opened},
        reputation:{},quests:{'core.quest.first_letter':'resolved','core.quest.glow_harvest':'resolved'},
        finished:true,won:true,node:null,fight:null,note:'An der Schleuse.',region:'schleuse',
        yard:{won:true,exploring:true,heart:'moss'},sluice:{route:opened?'tunnel':'repair',repaired:!opened},
        tower:{route:opened?'tunnel':'repair',built:true,letter:{seal:opened?'opened':'sealed',delivered:true}},
        harvest:{roots:opened?1:0,collected:true,lit:true}
    }))""", [KEY, opened])
    page.reload(wait_until='domcontentloaded')
    provisional = 'Veit um eine vorläufige Warnmarke bitten'
    confirmed = 'Tafel und Brief als Beleg vorlegen'
    absent(confirmed)
    if not opened:
        absent(provisional)
        read_tablet()
        press('Wachsteg · Feld 3')
        expect(page.get_by_text('Für den jüngsten Wasserstand fehlt dir ein Messbericht.', exact=False)).to_be_visible()
        absent(confirmed)
    else:
        expect(page.get_by_text('Der Brief nennt die zweite Kerbe.', exact=False)).to_be_visible()
    press(provisional)
    check_sign('Vorläufige Warnmarke')
    if opened:
        read_tablet()
        press('Wachsteg · Feld 3')
        press(confirmed)
        check_sign('Bestätigte Hochwassermarke')
        press('Wachsteg · Feld 3')
        press('Mit Veit über die Hochwassermarke sprechen')
        expect(page.get_by_text('Die zweite Kerbe ist jetzt im Wachbuch.', exact=False)).to_be_visible()
        absent(provisional)
    else:
        press('Wachsteg · Feld 3')
        absent(confirmed)
        absent(provisional)
    press('Zum Turmhof aufbrechen')
    press('Zur Schleuse zurück')
    check_sign('Bestätigte Hochwassermarke' if opened else 'Vorläufige Warnmarke')
    expect(page.get_by_role('button', name='Freier Stollen · Feld 15' if opened else 'Schleusensteg · Feld 8')).to_be_visible()
    expect(page.get_by_role('button', name='Wachpfad · Feld 5')).to_have_count(0 if opened else 1)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'), args=['--no-sandbox'])
    for opened in [False,True]:
        page=browser.new_page(viewport={'width':390 if opened else 1280,'height':850},has_touch=opened,is_mobile=opened,reduced_motion='reduce')
        errors=[]
        page.on('pageerror', lambda error: errors.append(str(error)))
        play(page,opened,opened)
        assert not errors,errors
        print('PASS Hochwassermarke, alter Spielstand, Weg und Reload:',opened)
        page.close()
