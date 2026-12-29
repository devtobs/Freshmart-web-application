# Fresh Mart

A multi-store shopping and seller prototype built with React and Vite. Use Node 22.12+ and run `npm ci`, then `npm run dev`. Run `npm run build` for static output. Run `npm test` with Chromium installed at /usr/bin/chromium or set CHROME to the executable path.

## Try it

- Add items from different stores. Open My cart and check out one group. The others stay in the cart.
- Open Vendor Console, create a shop, launch it and add an item. Return to the marketplace to buy it. Switch back to that shop’s Orders to advance fulfillment.
- Use the sun or moon to switch themes. The interface uses semantic variables from the project guide plus Apple color primitives extracted from the supplied scripts.

## Scope

One browser-local demo profile with three sample shops. Browser storage holds catalog images, orders and preferences. Use small images. Clearing site data resets the demo. Avoid personal data. Checkout and payout figures are simulated. There is no authentication, server, payment processor, live delivery coverage or AI service. The builder edits store details and accent color. Analytics uses summary totals.

Layout follows the supplied screenshots with substitute Pexels and Unsplash photography. Numeric JPG filenames are Pexels photo IDs. The assistant uses local rules. Use sample details for sign-in or select a simulated social provider.

## Signup development

The React web demo uses JavaScript and TypeScript. When browser storage is unavailable, changes last only until reload. After npm run build, run python3 standalone.py to generate ../Fresh-Mart.html and node offline.mjs to test the three signup paths with storage disabled.

SignupScreen.tsx is a starter React Native component sharing signup.ts with the web client. Supply register and onSuccess from a native host. Run npm run typecheck to check the TypeScript files. The independent Rust password validator is intended for future server integration. Run cargo test --manifest-path rust/Cargo.toml to check its rules.
