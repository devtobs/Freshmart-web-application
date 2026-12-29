import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview();
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
let listings = [];
async function open(width) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  p.setDefaultTimeout(6000);
  p.on("pageerror", console.error);
  await p.route("**/api/catalog", (r) => {
    if (r.request().method() === "POST")
      listings = [r.request().postDataJSON()];
    return r.fulfill({ json: listings });
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.getByText("Sign in with Google").click();
  return p;
}
try {
  const p = await open(1440);
  const click = (name) => p.getByRole("button", { name }).first().click();
  await click("Vendor Console");
  await click("Create a new shop");
  await p.getByLabel("Store name").fill("Citrus Farm");
  for (let i = 0; i < 3; i++) await click("Continue");
  await click("Go to dashboard");
  await click("Add a product");
  await p.getByLabel("Product name").fill("Orange");
  await p.getByLabel("Price").fill("4000");
  await p.locator("input[type=file]").setInputFiles("public/1327838.jpg");
  await click("Save product");
  await p.getByText(/Orange · ₦4,000/).waitFor();
  await p.getByText("Publish store to Marketplace").click();
  await p.getByLabel("Publishing key").fill("test");
  await click(/^Publish store$/);
  await p.getByText("Store published.").waitFor();
  await click("View storefront");
  await p
    .locator(".card .name")
    .getByText("Orange")
    .or(p.locator(".name", { hasText: "Orange" }))
    .first()
    .waitFor();
  await p.reload();
  await click("Marketplace");
  await p.locator(".name", { hasText: "Orange" }).waitFor();
  const shopper = await open(390);
  await shopper.getByLabel("Menu", { exact: true }).click();
  await shopper
    .locator("aside button", { hasText: "Marketplace" })
    .first()
    .click();
  const card = shopper.locator(".card", { hasText: "Orange" }).first();
  await card.waitFor();
  assert.match(await card.innerText(), /Citrus Farm/);
  assert(await card.locator("img").evaluate((img) => img.naturalWidth > 0));
  await card.locator(".shoplink").click();
  await shopper.locator(".storeBanner", { hasText: "Citrus Farm" }).waitFor();
  await shopper.locator(".name", { hasText: "Orange" }).waitFor();
  console.log("Seller and separate shopper passed with mock catalog");
} finally {
  await b.close();
  server.httpServer.close();
}
