import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const method of ["Google", "Apple", "email"]) {
    const p = await b.newPage({
      viewport: {
        width: method === "Apple" ? 390 : method === "Google" ? 768 : 1440,
        height: 844,
      },
    });
    p.setDefaultTimeout(3000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      for (const k of ["localStorage", "sessionStorage"])
        Object.defineProperty(window, k, {
          get() {
            throw Error("disabled");
          },
        });
    });
    await p.route("**/*", (r) =>
      r.request().isNavigationRequest()
        ? r.fulfill({ path: "../Fresh-Mart.html", contentType: "text/html" })
        : r.abort(),
    );
    await p.goto("http://localhost:3000");
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    await click("Create an account");
    if (method === "email") {
      await p.getByLabel("Email address").fill("demo@example.com");
      await p.getByLabel("Password", { exact: true }).fill("Example!");
    }
    const t = Date.now();
    await click(method === "email" ? "Sign up" : "Sign up with " + method);
    assert(await p.locator("button[aria-busy=true] .spin").isVisible());
    await p.getByLabel("Phone number").fill("+2340000000000");
    console.log(method, Date.now() - t);
    const name = p.getByLabel("Full name");
    await name.fill("Test Shopper");
    assert.equal(
      await name.evaluate((el) => getComputedStyle(el).color),
      "rgb(255, 255, 255)",
    );
    for (let step = 1; step <= 3; step++) {
      if (step === 2) {
        const role = p.getByRole("button", { name: /I want to sell/ });
        await role.hover();
        assert.equal(
          await role.evaluate((el) => getComputedStyle(el).textDecorationLine),
          "none",
        );
      }
      if (step === 3) await p.getByLabel("City").selectOption("Abuja");
      await click("Continue");
      await p.getByText("Continuing…").waitFor();
    }
    await click("Start exploring");
    await p.getByText("Welcome to Freshmart!").waitFor();
    assert.match(await p.locator(".location").textContent(), /Abuja/);
    assert.equal(
      await p
        .locator(".toast")
        .evaluate((el) => getComputedStyle(el).animationName),
      "toast-in",
    );
    await p.getByText("Create a new shop").first().waitFor();
    assert(await p.locator(".home .banner").isVisible());
    assert.equal(await p.locator(".card,.filters,.tile").count(), 0);
    const fits = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        method + " overflow",
      );
    await fits();
    await click("Open Marketplace");
    await p.locator(".card").first().waitFor();
    await fits();
    if (await p.locator(".menu").isVisible()) await click("Menu");
    await p
      .locator("aside")
      .getByRole("button", { name: "Home", exact: true })
      .click();
    await click("Create a new shop");
    await p.getByLabel("Store name").fill("Oak Shop");
    for (let i = 0; i < 3; i++) {
      await fits();
      await click("Continue");
    }
    await click("Go to dashboard");
    await fits();
    await click("Switch shop");
    await p.locator(".tile").getByText("Oak Shop").waitFor();
    assert.equal(await p.locator(".tile").count(), 1);
    assert(await p.locator(".home .banner").isVisible());
    assert.equal(await p.locator(".card,.filters").count(), 0);
    await fits();
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await b.close();
}
