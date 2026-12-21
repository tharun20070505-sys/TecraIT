"""Run with Python Playwright and a local-only test server using a disposable database."""
import secrets
import subprocess
from playwright.sync_api import sync_playwright, expect

base = "http://localhost:3000/student"
uid = secrets.token_hex(6)
password = secrets.token_hex(12)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    def access(page, user, register=False, secret=password):
        page.goto(base + ("?register=1" if register else ""), wait_until="domcontentloaded")
        if register:
            page.locator('[name=name]:visible').fill("Portal Tester")
        page.locator('input[name=email]').fill(user + uid + ("@sriet.ac.in" if user == "second" else "@example.com"))
        page.locator('input[name=password]').fill(secret)
        page.locator("form:has(input[name=password]) button").click()

    a = browser.new_page()
    a.goto(base + "/dashboard")
    expect(a).to_have_url(base)
    access(a, "first", True)
    expect(a).to_have_url(base + "/dashboard")
    a.get_by_text("Join club", exact=True).first.click()
    expect(a.get_by_text("My clubs · 1")).to_be_visible()
    b = browser.new_page(viewport={"width":390,"height":844})
    access(b, "second", True)
    expect(b.get_by_text("My clubs · 0")).to_be_visible()
    assert b.evaluate("document.documentElement.scrollWidth <= innerWidth")
    cookie = next(c for c in a.context.cookies() if c["name"] == "tecra_student")
    assert cookie["httpOnly"]
    a.get_by_text("Sign out", exact=True).click()
    expect(a).to_have_url(base)
    a.context.add_cookies([cookie])
    a.goto(base + "/dashboard")
    expect(a).to_have_url(base)
    access(a, "FIRST", True)
    expect(a.locator("form [role=alert]")).to_contain_text("already registered")
    access(a, "first", secret=password[::-1])
    expect(a.locator("form [role=alert]")).to_contain_text("incorrect")
    access(a, "FIRST")
    expect(a.get_by_text("My clubs · 1")).to_be_visible()
    a.get_by_text("Leave club", exact=True).click()
    expect(a.get_by_text("My clubs · 0")).to_be_visible()
    subprocess.run(["node", "-e", """
        const mongoose = require("mongoose");
        mongoose.connect("mongodb://127.0.0.1:27017/tecra_it").then(async () => {
            const students = mongoose.connection.db.collection("portal_students");
            await students.updateOne({_id:process.argv[1]}, {$set:{expires:new Date(0)}});
            await mongoose.disconnect();
        });
    """, "first" + uid + "@example.com"], check=True)
    a.goto(base + "/dashboard")
    expect(a).to_have_url(base)
    print("Student portal checks passed")
    browser.close()
