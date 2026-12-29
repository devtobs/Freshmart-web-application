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
  await p.goto(server.resolvedUrls.local[0], {timeout:30000});
  const click = (name) => p.getByRole("button", { name }).first().click();
  const see = (text) => p.getByText(text).first().waitFor();
const snap=async name=>{await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'/tmp/'+name+'.png',fullPage:true})}
await p.waitForLoadState('networkidle')
await snap('login')
await click('Create an account')
await p.getByLabel('Email address').fill('demo@example.com')
await p.getByLabel('Password',{exact:true}).fill('Example!')
await click(/^Sign up$/)
await p.getByLabel('Phone number').fill('+2340000000000')
await click('Continue')
await snap('role')
await click('Both')
await click('Continue')
await click('Continue')
await click('Start exploring')
await see('Freshly added')
await click('Welcome to Freshmart')
await snap('home')
await click(/^Marketplace/)
await snap('market')
await click('Add Wireless Earbuds')
await click(/^Organic Tomatoes$/)
await snap('detail')
await click('Add to cart')
await p.locator('.basket').filter({hasText:'Organic Tomatoes'}).getByText('Continue to checkout').click()
await see('Delivery details')
await snap('checkout')
await click('Continue to order review')
await click('Continue to payment')
await click('Pay ₦')
await click('Order confirmed')
await see(/FM-GFF1001/)
await snap('orders')
await click('View cart')
await see('Wireless Earbuds')
assert.equal(await p.locator('.basket').count(),1)
await click('Close')
await click('Vendor Console')
for (const name of ['Oak Shop','Pine']){
await click('Create a new shop')
await p.getByLabel('Store name').fill(name)
await click('Continue')
await snap('branding')
await click('Continue')
await click('Continue')
await click('Go to dashboard')
await snap('dashboard')
await click('Add a product')
await p.getByLabel('Product name').fill(name+' chair')
await p.getByLabel('Price').fill('5000')
await p.getByLabel('Stock quantity').fill('2')
await click('Save product')
await click(/^Catalog$/)
await see(name+' chair')
assert.equal(await p.locator('main article').count(),1)
await click('Switch shop')
}
await p.reload()
await p.setViewportSize({width:390,height:844})
await see('Freshly added')
await snap('phone')
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
await click('Fresh assistant')
await click('Fresh Picks')
await see(/Organic Tomatoes/)
await snap('assistant')
console.log('Passed')
}finally{await browser.close();await server.close()}
