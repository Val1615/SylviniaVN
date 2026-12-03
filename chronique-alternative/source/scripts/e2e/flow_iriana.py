"""Aucun mode développeur : conversation libre et confidence séparées, puis fin amicale."""
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright
from common import BASE

FIXTURE = Path(__file__).parent / "saves" / "baseline-save-advanced.json"
SECRET = "knows_iriana_soul_sealed"

def save_at(finale):
    game = json.loads(FIXTURE.read_text())
    game.update(version=18, day=23 if finale else 6, period=2 if finale else 3,
                location="algratal", spot="algratal-palace-council" if finale else "algratal-music-room")
    game["flags"] = ["story-saidin-met", "story-phoenix-token", "story-route-algratal", "story-two-routes-open"]
    game["history"] = ["campaign-imperial-audience"] + [f"iriana-alamma-{i}" for i in range(4 if finale else 1)]
    game["ambientHistory"]["iriana"] = []
    game["sharedHistory"] = []
    game["secretHistory"] = []
    game["knowledge"] = []
    game["housing"]["residents"] = []
    game["relationships"]["iriana"].update(met=True, stage=4 if finale else 1, trust=35, affection=35, desire=0)
    game["settings"].update(developer=False, unlockAll=False, music=False, reducedMotion=True)
    return game

async def run(browser, width, finale):
    ctx = await browser.new_context(viewport={"width": width, "height": 850 if width < 500 else 725}, is_mobile=True, has_touch=True, reduced_motion="reduce")
    game = save_at(finale)
    await ctx.add_init_script("if (!sessionStorage.seeded) {localStorage.setItem('sylvinia-liens-autosave', %s);sessionStorage.seeded='1'}" % json.dumps(json.dumps(game)))
    page = await ctx.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    await page.goto(BASE)
    await page.wait_for_timeout(500)
    await page.keyboard.press("Enter")
    await page.locator(".t-item.principal").click(timeout=8000)
    await page.get_by_role("button", name="Iriana", exact=True).first.click(timeout=8000)
    await page.locator("[data-cmd=confidence]").wait_for(timeout=6000)
    if not finale:
        assert "Moment libre" in await page.locator("[data-cmd=parler]").inner_text()
    await page.locator("[data-cmd=parler]").click()
    await page.locator(".dialogue-overlay").wait_for()
    if not finale:
        assert "Confidence personnelle" not in await page.locator(".dialogue-overlay").inner_text()
        assert not await page.get_by_text("Les rubans défaits", exact=True).and_(page.locator(".dialogue-overlay *")).count()
    else:
        text = []
        for _ in range(85):
            if not await page.locator(".dialogue-overlay").count():
                break
            choice = page.get_by_role("button", name="Rester un moment avec elle.")
            if await choice.count():
                await choice.click()
            else:
                button = page.locator(".dialogue-box").first
                line = await button.inner_text()
                text.append(line)
                if "Mon père a scellé mon âme" in line:
                    assert not await page.locator('.scene-cast img[alt="Valurn"]').count()
                await button.click()
            await page.wait_for_timeout(75)
        assert any("Alamma avait commandé un double de son sceau" in line for line in text)
        assert any("Mon père a scellé mon âme" in line for line in text)
        assert not any("{{" in line for line in text)
        assert not await page.locator(".dialogue-overlay").count()
        await page.wait_for_function("(key) => JSON.parse(localStorage.getItem('sylvinia-liens-autosave')).knowledge.includes(key)", arg=SECRET)
        saved = await page.evaluate("JSON.parse(localStorage.getItem('sylvinia-liens-autosave'))")
        assert saved["relationships"]["iriana"]["desire"] == 0
        assert saved["secretHistory"] == []
    assert not errors, errors
    await ctx.close()
    print(f"OK {width}px · {'révélation et sauvegarde' if finale else 'moment libre malgré une confidence disponible'}")

async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=os.environ.get("CA_CHROME") or None, args=["--no-sandbox"])
        for width in (390, 720):
            await run(browser, width, False)
            await run(browser, width, True)
        await browser.close()

asyncio.run(main())
