# Fresh Mart

A multi-store shopping and seller prototype built with React and Vite. Use Node 22.12+ and run `npm ci`, then `npm run dev`. Run `npm run build` for static output. Run `npm test` with Chromium installed at /usr/bin/chromium or set CHROME to the executable path.

## Try it

- Add items from different stores. Open My cart and check out one group. The others stay in the cart.
- Open My Stores, create a shop, launch it and add an item. Return to the marketplace to buy it. Switch back to that shop’s Orders to advance fulfillment.
- Use the sun or moon to switch themes. The interface uses semantic variables from the project guide plus Apple color primitives extracted from the supplied scripts.

## Scope

One browser-local demo profile with five sample shops. Browser storage holds catalog images, orders and preferences. Use small images. Clearing site data resets the demo. Avoid personal data. Checkout and payout figures are simulated. There is no authentication, server, payment processor, live delivery coverage or AI service. The builder edits store details and accent color. Analytics uses summary totals.

Layout follows the written design brief and awaits visual comparison with [Figma](https://www.figma.com/design/jbRt5wj7IToHvdGnZlhasz/Fresh-mart-multi-vendor?node-id=16453-1092). Product photos are from Unsplash. Each JPG filename maps to https://images.unsplash.com/photo- followed by the filename without its extension.
