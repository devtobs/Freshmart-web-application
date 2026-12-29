import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const method of ["Google", "Apple", "email"]) {
    const p = await b.newPage();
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
    for (const label of ["Continue", "Continue", "Continue", "Start exploring"])
      await click(label);
    await p.getByText("Freshly added").first().waitFor();
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await b.close();
}
