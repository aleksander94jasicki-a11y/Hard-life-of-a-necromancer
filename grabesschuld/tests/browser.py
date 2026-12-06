"""Run both story branches through the distributed double-click entry point."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import sys
import os
from playwright.sync_api import sync_playwright, expect

def play(page, theft):
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
        page.wait_for_function("!document.querySelector('#scene').inert")
    def sees(text):
        expect(page.get_by_text(text,exact=False).first).to_be_visible()
    if not theft:
        for key in ['a','w','s']: page.keyboard.press(key)
        expect(page.locator('.here')).to_have_attribute('aria-label','Gruft · Feld 1')
        for key in ['d','d','s','d','d','w']: page.keyboard.press(key)
        expect(page.locator('.here')).to_have_attribute('aria-label','Marta · Feld 5')
    else: click('Marta · Feld 5')
    page.keyboard.press('e')
    if theft:
        click('Ich nehme einfach den Körper hinter dir.')
        click('Klaus, wir gehen.')
    else:
        click('Du könntest Hilfe gebrauchen. Ich auch.')
        click('Abgemacht.')
    page.reload()
    sees('Steckbrief am Tor' if theft else 'Marta vertraut euch')
    click('Mit Marta sprechen')
    if theft:
        sees('Natürlich. Die Wache auch.')
        click('Vielleicht ist das eine gute Idee.')
    else:
        sees('Marta drückt dir eine Laterne')
    click('Beinhaus · Feld 15')
    click('Beinhaus öffnen')
    if theft:
        for _ in range(30):
            if page.get_by_text('Die Laterne erlischt').count(): break
            click('Zug beenden')
        sees('Die Laterne erlischt')
        page.reload()
        click('Kampf erneut beginnen')
    click('Schritt →')
    page.reload()
    sees('3 AP')
    used=set()
    for _ in range(50):
        if page.get_by_text('Das Beinhaus schweigt').count(): break
        attacks=page.locator('button:enabled').filter(has_text=' gegen ')
        if attacks.count():
            label=attacks.first.inner_text()
            used.add(label.split()[0])
            attacks.first.click()
            page.wait_for_function("!document.querySelector('#scene').inert")
        elif page.get_by_role('button',name='Schritt →',exact=True).is_enabled(): click('Schritt →')
        else: click('Zug beenden')
    assert used=={'Grabfunke','Spatenhieb'}, used
    click('Emil mitnehmen')
    click('Marta · Feld 5')
    click('Mit Marta sprechen')
    sees('Ende der Episode')
    page.reload()
    sees('Körper ohne Totenschein' if theft else 'unterschriebenen Totenschein')

    click('Weiter zu Günthers Werkhof')
    page.keyboard.press('d')
    expect(page.locator('.here')).to_have_attribute('aria-label','Weg · Feld 2')
    click('Magazin · Feld 5')
    page.keyboard.press('e')
    if theft:
        sees('Magazinwart schiebt den Riegel')
        click('Schrottlager · Feld 16')
        page.keyboard.press('e')
    click('Esse · Feld 13')
    page.keyboard.press('e')
    page.reload()
    sees('Setze den Kern')
    click('Werkbank · Feld 20')
    page.keyboard.press('e')
    sees('Was sollen diese Hände zuerst lernen?')
    click('Glutkern · Lasten tragen' if theft else 'Mooskern · Wunden schließen')
    page.reload()
    sees('Unter der Esse')
    if theft:
        for _ in range(50):
            if page.get_by_text('Die Laterne erlischt').count(): break
            click('Zug beenden')
        sees('Die Laterne erlischt')
        page.reload()
        click('Kampf erneut beginnen')
    used_gunther = False
    healed = False
    for _ in range(80):
        if page.get_by_text('Die Esse wird still').count(): break
        healing = page.locator('button:enabled').filter(has_text='Mooshand ·')
        attacks = page.locator('button:enabled').filter(has_text=' gegen ')
        if not theft and not healed and healing.count():
            healing.first.click()
            page.wait_for_function("!document.querySelector('#scene').inert")
            healed = True
            page.reload()
        elif attacks.count():
            used_gunther |= 'Glutwurf' in attacks.first.inner_text()
            attacks.first.click()
            page.wait_for_function("!document.querySelector('#scene').inert")
        elif page.get_by_role('button',name='Schritt →',exact=True).is_enabled(): click('Schritt →')
        else: click('Zug beenden')
    assert used_gunther if theft else healed
    click('Mit Günther zurück zur Werkbank')
    page.reload()
    sees('festgerosteten Kessel' if theft else 'aufgeschürftes Knie')
    expect(page.locator('#party .actor-gunther')).to_have_count(1)
    click('Werkhof mit Günther erkunden')
    page.keyboard.press('a')
    expect(page.locator('.here')).to_have_attribute('aria-label','Weg · Feld 19')
    expect(page.locator('.here')).to_have_attribute('aria-description','Nekromant, Knochen-Klaus und Günther')
    expect(page.locator('.voxel-scene')).to_be_visible()
    page.reload()
    sees('Abgeschlossen · Günthers erster Herzschlag')

with TemporaryDirectory() as temp, sync_playwright() as pw:
    root=Path(__file__).resolve().parents[1]
    if len(sys.argv)>1:
        with ZipFile(sys.argv[1]) as archive: archive.extractall(temp)
        root=Path(temp)/'nekromant-rpg'
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
    for theft in [False,True]:
        page=browser.new_page(viewport={'width':390 if theft else 1280,'height':800})
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(Path(os.environ.get('GAME_ENTRY',root/'index.html')).resolve().as_uri())
        play(page,theft)
        assert not errors,errors
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.close()
    page = browser.new_page()
    page.goto(Path(os.environ.get('GAME_ENTRY',root/'index.html')).resolve().as_uri())
    # A completed v1 save from the previous release has no yard state.
    page.evaluate('''() => localStorage.setItem('hard-to-be-a-necromancer.grabesschuld.v1', JSON.stringify({
        version:1,pos:4,flags:{'core.flag.body_stolen':false,'core.flag.body_promised':true},
        reputation:{},quests:{'core.quest.body':'resolved'},node:null,fight:null,
        won:true,finished:true,note:'Emil ist zurück.'
    }))''')
    page.reload()
    page.get_by_role('button',name='Weiter zu Günthers Werkhof').click()
    expect(page.get_by_text('Emil gibt dir Martas Lieferschein.',exact=False)).to_be_visible()
    page.reload()
    expect(page.locator('.here')).to_have_attribute('aria-label','Hoftor · Feld 1')
    page.close()
    print('PASS Werkhof: both inherited routes, both cores, Günther attack/heal, defeat, retry and reload, v1 completion save')
    print('PASS Chromium official file entry: both endings, memory, defeat, retry, AP reload, allies and victory')
