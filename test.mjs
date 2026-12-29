import { createServer } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await createServer();
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(3000);
  p.on("pageerror", console.error);
  await p.goto(server.resolvedUrls.local[0]);
  const click = (name) => p.getByRole("button", { name }).first().click();
  const see = (text) => p.getByText(text).first().waitFor();
  await see("Freshly added");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForLoadState("networkidle");
  await p.screenshot({ path: "/tmp/phone.png" });
  await p.setViewportSize({ width: 1440, height: 1000 });
  await p.waitForLoadState("networkidle");
  await p.screenshot({ path: "/tmp/home.png" });
  await click("Add Studio headphones");
  await click("Add Air Max");
  await click("View cart");
  await see(/Delivery ₦1,000/);
  await click("Checkout");
  await click("Place demo");
  await see(/FM-S1001/);
  await click("Track order");
  await click("View cart");
  await see(/Air Max/);
  await click("My Stores");
  for (const name of ["Oak Shop", "Pine"]) {
    await click("Create new shop");
    await p.getByLabel("Shop name").fill(name);
    await p.getByLabel("Category").fill("Furniture");
    await click(/^Next$/);
    await click(/^Next$/);
    await click("Launch shop");
    await click("Add first product");
    await p.getByLabel("Product name").fill(name + " chair");
    await p.getByLabel("Price").fill("5000");
    await p.getByLabel("Stock quantity").fill("2");
    await click("Save product");
    await click("Close");
    await see(name + " chair");
    assert.equal(await p.locator(".product").count(), 1);
    await click("Switch shop");
  }
  await p.reload();
  await p.setViewportSize({ width: 390, height: 844 });
  await see("Pine chair");
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  await click("Change theme");
  await p.screenshot({ path: "/tmp/mobile.png" });
  console.log("Passed");
} finally {
  await browser.close();
  await server.close();
}
