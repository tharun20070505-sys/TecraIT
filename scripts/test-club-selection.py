"""Exercise club selection on a local server with disposable accounts."""
import secrets
import hashlib
import json
from playwright.sync_api import sync_playwright, expect

site = "http://localhost:3000"
email = secrets.token_hex(10) + "@example.com"
password = secrets.token_hex(16)
expect.set_options(timeout=30000)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":390,"height":844})
    def submit(secret):
        page.locator("input[name=email]").fill(email)
        page.locator("input[name=password]").fill(secret)
        page.locator("form:has(input[name=password]) button").click()

    for index, slug in enumerate(["aesthetic-ai-club", "technexus"]):
        if index:
            page.close()
            page = browser.new_page()
        page.goto(site + "/clubs/" + slug, wait_until="domcontentloaded", timeout=90000)
        page.locator('a[href="/student?club='+slug+'"]').first.click()
        if not index:
            page.get_by_text("New student? Create account").click()
            page.locator("input[name=name]").fill("Club Flow Test")
        else:
            submit("wrong-" + password)
            expect(page.locator("form [role=alert]")).to_contain_text("incorrect")
            assert "club="+slug in page.url
        submit(password)
        selected = page.locator('aside[aria-label="Selected club"]')
        expect(selected).to_be_visible()
        expect(page.get_by_text("My clubs · "+str(index))).to_be_visible()
        assert "club="+slug in page.url
        selected.locator("button").click()
        expect(page.get_by_text("My clubs · "+str(index+1))).to_be_visible()
        card = page.locator('article:has(a[href="/clubs/'+slug+'"])')
        expect(card.get_by_text("0 of 3")).to_be_visible()
        if not index:
            key = "tecra-projects-" + hashlib.sha256(json.dumps([email, slug], separators=(",", ":")).encode()).hexdigest()
            page.evaluate("key => localStorage.setItem(key, JSON.stringify(['SortSmart']))", key)
            page.reload()
            card.get_by_text("Import browser progress (1)").click()
            expect(card.get_by_text("1 of 3")).to_be_visible()
            card.get_by_role("checkbox").first.uncheck()
            expect(card.get_by_text("0 of 3")).to_be_visible()
        card.get_by_role("checkbox").first.check()
        expect(card.get_by_text("1 of 3")).to_be_visible()
        card.get_by_role("link",name="Read brief for").first.click()
        expect(page.locator("#project-1")).to_be_visible()
        assert page.url.endswith("/clubs/"+slug+"#project-1")
        page.goto(site+"/student?club="+slug)
        expect(card.get_by_text("1 of 3")).to_be_visible()
        expect(page.get_by_text("1 of 3",exact=True)).to_have_count(index+1)
        expect(selected).to_contain_text("Already a member")
        page.get_by_text("Sign out",exact=True).click()
        expect(page).to_have_url(site+"/student")
        print(slug,"passed")
    browser.close()
