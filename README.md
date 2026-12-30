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

## Shared Marketplace preview on Vercel

Connect a private Vercel Blob store to this project using the default BLOB_READ_WRITE_TOKEN variable. Set CATALOG_PUBLISH_KEY to a long random secret in Vercel's production environment and redeploy. Keep both values out of Git and client configuration. Only the project operator should have the publishing key.

Open Catalog, select Publish store to Marketplace, and enter the publishing key. This publishes a public snapshot of the store name, category, color, open status, delivery fee, product names, prices, stock and photos. Repeat after changes, including closing a store. Other browsers load the snapshot on entering Marketplace. The preview reads up to 50 stores and each upload must fit Vercel's request size limit. Store editing and purchases remain browser-local. There is no automatic stock reconciliation or per-vendor authentication. For testing, run npm run build followed by node catalog-test.mjs for a two-browser test with a mocked catalog endpoint.

## Supabase mode

The local demo notes above apply when both Vite variables are absent. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY before building. Apply supabase/migrations to a fresh project and allow the deployed origin under Authentication > URL Configuration. Only use the public publishable key.

Email signup completes after onboarding. Confirm email when prompted. Existing demo data is separate. The private profiles row holds each account snapshot including preferences, images and simulated order history. A trigger projects owned listings into stores and products. Edit through the vendor interface, since subsequent catalog changes overwrite those projections. Only open stores and their products are readable across accounts. Shared order processing, payment, stock reservation and fulfillment are still simulated. Keep images small.
