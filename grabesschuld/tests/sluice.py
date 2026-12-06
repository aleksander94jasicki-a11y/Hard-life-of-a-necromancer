"""Exercise both sluice routes from completed Werkhof saves."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ENTRY = Path(__file__).resolve().parents[2] / 'RUN.html'
KEY = 'hard-to-be-a-necromancer.grabesschuld.v1'

def load_old_save(page, theft, heart, exploring):
    response = page.goto(os.environ.get('SLUICE_URL', ENTRY.as_uri()))
    if response:
        assert response.ok
    page.evaluate("""([key, theft, heart, exploring]) => localStorage.setItem(key, JSON.stringify({
        version:1,pos:19,flags:{'core.flag.body_stolen':theft,'core.flag.body_promised':!theft},
        reputation:theft?{'core.faction.gravekeepers':-10}:{},
        quests:{'core.quest.body':'resolved','core.quest.heart':'resolved'},
        node:null,fight:null,won:true,finished:true,note:'Günther ist bei euch.',
        yard:{ticket:!theft,coil:true,seal:true,heart,won:true,exploring}
    }))""", [KEY, theft, heart, exploring])
    page.reload()
    if exploring:
        page.get_by_role('button', name='Hoftor · Feld 1', exact=True).click()

def play(page, route, theft, heart):
    def click(name):
        page.get_by_role('button', name=name, exact=True).click()
        page.wait_for_function("!document.querySelector('#scene').inert")
    load_old_save(page, theft, heart, exploring=route=='tunnel')
    click('Zur alten Schleuse')
    page.keyboard.press('d')
    expect(page.locator('.here')).to_have_attribute('aria-label','Weg · Feld 2')
    page.reload()
    expect(page.locator('.here')).to_have_attribute('aria-label','Weg · Feld 2')

    if route == 'repair':
        click('Wachsteg · Feld 3')
        page.keyboard.press('e')
        if theft:
            expect(page.get_by_text('Veit erkennt dich vom Steckbrief.',exact=False)).to_be_visible()
            click('Winde · Feld 7')
            click('Winde untersuchen')
            expect(page.get_by_text('Zwei Bolzen sind ausgerissen.',exact=False)).to_be_visible()
            click('Gerätekiste · Feld 10')
            click('Ersatzbolzen nehmen')
            page.reload()
        else:
            expect(page.get_by_text('Veit erkennt Martas Stempel.',exact=False)).to_be_visible()
        click('Winde · Feld 7')
        click('Winde untersuchen')
        expect(page.get_by_text('festsitzende Zahnrad' if heart=='ember' else 'zähes Moos', exact=False)).to_be_visible()
        page.keyboard.press('d')
        expect(page.locator('.here')).to_have_attribute('aria-label','Schleusensteg · Feld 8')
        click('Wachsteg · Feld 3')
        click('Mit Veit sprechen')
        expect(page.locator('#ledger')).to_contain_text('Wache gewährt Durchgang')
    else:
        click('Wasserstollen · Feld 15')
        click('In den Wasserstollen steigen')
        for _ in range(40):
            if page.get_by_text('Der Stollen läuft voll',exact=True).count(): break
            click('Zug beenden')
        click('Ans Ufer zurück')
        page.reload()
        click('In den Wasserstollen steigen')
        page.reload()
        expect(page.get_by_role('heading',name='Im Wasserstollen')).to_be_visible()
        for _ in range(80):
            if page.get_by_text('Der Stollen ist frei',exact=True).count(): break
            attacks = page.locator('button:enabled').filter(has_text=' gegen ')
            if attacks.count(): click(attacks.first.inner_text())
            elif page.get_by_role('button', name='Schritt →', exact=True).is_enabled(): click('Schritt →')
            else: click('Zug beenden')
        click('Gitter öffnen')
        expect(page.locator('#ledger')).to_contain_text('Dienstweg gesperrt')
        expect(page.get_by_role('button',name='Schleusensteg · Feld 8')).to_have_count(0)

    page.reload()
    expect(page.locator('#objective')).to_contain_text('Abgeschlossen')
    marker = 'Freier Stollen · Feld 15' if route == 'tunnel' else 'Schleusensteg · Feld 8'
    expect(page.get_by_role('button',name=marker,exact=True)).to_be_visible()
    click('Werkhof · Feld 1')
    click('Zum Werkhof zurück')
    click('Zur alten Schleuse')
    page.reload()
    expect(page.locator('#objective')).to_contain_text('Abgeschlossen')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'), args=['--no-sandbox'])
        for route, theft, heart in [('repair',False,'ember'),('repair',True,'moss'),('tunnel',True,'ember')]:
            page = browser.new_page(viewport={'width':390 if theft else 1280,'height':800}, reduced_motion='reduce')
            errors=[]
            page.on('pageerror',lambda error: errors.append(str(error)))
            play(page,route,theft,heart)
            assert not errors,errors
            page.close()
            print('PASS',route,theft,heart)

if __name__ == '__main__':
    main()
