"""Run on localhost with a disposable MongoDB instance."""
import secrets
from playwright.sync_api import sync_playwright, expect

base = "http://localhost:3000/student"
email = secrets.token_hex(10) + "@example.com"
old, new = secrets.token_hex(14), secrets.token_hex(14)
expect.set_options(timeout=30000)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":390,"height":844})
    page.set_default_timeout(90000)
    def login(password):
        page.locator("input[name=email]").fill(email)
        page.locator("input[name=password]").fill(password)
        page.locator("form:has(input[name=password]) button").click()

    def change(current, confirm):
        for key, value in dict(current=current, next=new, confirm=confirm).items():
            page.locator("input[name="+key+"]").fill(value)
        page.get_by_text("Save password and sign out").click()

    page.goto(base+"/password")
    expect(page).to_have_url(base)
    page.goto(base+"?register=1")
    page.locator("input[name=name]").fill("Password Test")
    login(old)
    page.get_by_text("Join club",exact=True).first.click()
    page.get_by_role("checkbox").first.check()
    expect(page.get_by_text("1 of 3",exact=True)).to_be_visible()
    cookies = page.context.cookies()
    page.get_by_text("Change password",exact=True).click()
    change(old,old)
    expect(page.locator("form [role=alert]")).to_contain_text("match")
    change(new+"wrong",new)
    expect(page.locator("form [role=alert]")).to_contain_text("incorrect")
    change(old,new)
    expect(page.get_by_text("Password changed.",exact=False)).to_be_visible()
    page.context.add_cookies(cookies)
    page.goto(base+"/dashboard")
    expect(page).to_have_url(base)
    login(old)
    expect(page.locator("form [role=alert]")).to_contain_text("incorrect")
    login(new)
    expect(page.get_by_text("1 of 3",exact=True)).to_be_visible()
    print("Password checks passed")
    browser.close()
