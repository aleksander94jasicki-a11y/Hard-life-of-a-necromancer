"""Test actual sluice exits through both tower improvements and revisit."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from sluice import play,KEY

def home(page,repair):
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
    click('Zum Turmhof aufbrechen')
    expect(page.locator('.here')).to_have_attribute('aria-label','Turmtor · Feld 1' if repair else 'Seitendurchlass · Feld 5')
    page.reload()
    click('Arbeitstisch · Feld 13')
    click('Material vorbereiten')
    expect(page.get_by_text('Von unten fehlt das Material auch.',exact=False)).to_be_visible()
    click('Turmtor · Feld 1')
    page.keyboard.press('e')
    expect(page.get_by_text('Veit hat eure Reparatur eingetragen.' if repair else 'Veit meldet einen offenen Stollen',exact=False)).to_be_visible()
    if not repair:
        click('Seitendurchlass · Feld 5')
        page.keyboard.press('e')
    page.reload()
    click('Arbeitstisch · Feld 13')
    page.keyboard.press('e')
    destination='Turmdach · Feld 20' if repair else 'Regenbeet · Feld 16'
    click(destination)
    page.keyboard.press('e')
    page.reload()
    expect(page.locator('#objective')).to_contain_text('Ein Zuhause für die Gruppe')
    marker='Leuchtfeuer · Feld 20' if repair else 'Grünes Regenbeet · Feld 16'
    expect(page.get_by_role('button',name=marker,exact=True)).to_be_visible()
    click('Mit Günther und Klaus sprechen')
    expect(page.get_by_text('Motten am Leuchtfeuer' if repair else 'Braucht das eine Decke?',exact=False)).to_be_visible()
    click('Zur Schleuse zurück')
    click('Zum Turmhof aufbrechen')
    page.reload()
    expect(page.get_by_role('button',name=marker,exact=True)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
        for repair in [True,False]:
            page=browser.new_page(viewport={'width':1280 if repair else 390,'height':844},reduced_motion='reduce')
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            play(page,'repair' if repair else 'tunnel',not repair,'ember')
            home(page,repair)
            assert not errors,errors
            page.close()
            print('PASS Schleusenausgang bis Turmhof, Ausbau und Rückreise:',repair)
        page=browser.new_page()
        page.goto((Path(__file__).resolve().parents[2]/'RUN.html').as_uri())
        page.evaluate("""key=>localStorage.setItem(key,JSON.stringify({
            version:1,pos:2,flags:{'core.flag.body_stolen':false,'core.flag.body_promised':true},
            reputation:{},quests:{},finished:true,won:true,fight:null,node:null,note:'Die Schleuse ist repariert.',
            yard:{ticket:true,coil:true,seal:true,heart:'moss',won:true,exploring:true},
            region:'schleuse',sluice:{permission:true,parts:false,repaired:true,route:'repair'}
        }))""",KEY)
        page.reload()
        home(page,True)
        print('PASS bestehender Schleusenabschlussspielstand ohne tower-Zustand')

if __name__ == '__main__':
    main()
