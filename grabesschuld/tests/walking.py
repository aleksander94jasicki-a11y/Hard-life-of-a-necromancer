"""Check the isometric controls through the actual single-file entry point."""
import os
from pathlib import Path
from playwright.sync_api import expect,sync_playwright

ENTRY=os.environ.get('WALK_URL',(Path(__file__).resolve().parents[2]/'RUN.html').as_uri())

def field(page,label):
    expect(page.locator('.here')).to_have_attribute('aria-label',label)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    # Observe the transient class before input. It may finish between two
    # Playwright calls on a loaded browser even when it was drawn on screen.
    page.add_init_script('''(() => {
      window.walkFrames = 0;
      const observer = new MutationObserver(records => {
        for (const {target, oldValue} of records) {
          if (target.classList.contains('voxel-map') &&
              (target.classList.contains('walking') || oldValue?.split(' ').includes('walking'))) {
            window.walkFrames++;
          }
        }
      });
      observer.observe(document, {subtree:true, attributes:true, attributeOldValue:true, attributeFilter:['class']});
    })();''')
    page.goto(ENTRY)
    page.keyboard.press('d')
    field(page,'Weg · Feld 2')
    page.wait_for_function('window.walkFrames > 0')
    expect(page.locator('.walking')).to_have_count(0)
    page.keyboard.down('d')
    for _ in range(5):page.keyboard.down('d')
    page.keyboard.up('d')
    field(page,'Brunnen · Feld 3')
    expect(page.locator('.walking')).to_have_count(0)
    page.keyboard.press('d')
    field(page,'Brunnen · Feld 3')
    expect(page.locator('.walking')).to_have_count(0)
    previous=page.evaluate('window.walkFrames')
    page.get_by_role('button',name='Marta · Feld 5').click()
    field(page,'Marta · Feld 5')
    page.wait_for_function('previous => window.walkFrames > previous',arg=previous)
    page.keyboard.press('e')
    expect(page.get_by_text('Marta, die Totengräberin',exact=True)).to_be_visible()
    page.get_by_role('button',name='Du könntest Hilfe gebrauchen. Ich auch.').click()
    page.get_by_role('button',name='Abgemacht.').click()
    page.get_by_role('button',name='Beinhaus · Feld 15').click()
    page.keyboard.press('e')
    expect(page.get_by_role('heading',name='Im Beinhaus')).to_be_visible()
    expect(page.locator('.voxel-map')).to_have_count(0)
    page.reload()
    expect(page.get_by_role('heading',name='Im Beinhaus')).to_be_visible()
    assert not errors,errors
    page.close()

    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    page.goto(ENTRY)
    page.get_by_role('button',name='Marta · Feld 5').tap()
    field(page,'Marta · Feld 5')
    expect(page.locator('.walking')).to_have_count(0)
    page.get_by_role('button',name='Mit Marta sprechen').tap()
    expect(page.get_by_text('Marta, die Totengräberin',exact=True)).to_be_visible()
    page.reload()
    expect(page.get_by_text('Marta, die Totengräberin',exact=True)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('PASS WASD, repeat, blocked field, click, E and battle, touch and reduced motion')
