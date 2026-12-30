# Contributing to Freshmart

Start with the [local demo](README.md#run-locally) for UI work. Use a separate development Supabase project for changes to authentication, access policies or shared listings.

## Connect Supabase

1. Create a development project and run the SQL files in [supabase/migrations](supabase/migrations) in filename order using the Supabase SQL Editor. Apply each migration once.
2. In **Authentication → URL Configuration**, add the exact local origin printed by Vite to the allowed redirect URLs. Set the Site URL to your development app URL.
3. Copy the template with `cp .env.example .env.local`. Enter your project URL in `VITE_SUPABASE_URL` and the publishable key in `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Restart `npm run dev`. Create an account, complete onboarding and confirm the email if prompted.
5. Create an open store and add a product. Sign in with a second account in a separate browser profile. Check that Marketplace shows the product, price and store name. Close the store and check visibility in a fresh session.

Vite embeds every exposed `VITE_*` value in browser code. Never use a service-role key, database password or server secret here. Keep local settings in the ignored `.env.local` file. For Vercel, set both public values in the intended deployment environment, allow its origin in Supabase and redeploy.

## How listings reach shoppers

[cloud.js](cloud.js) saves a versioned account snapshot in `profiles`. Row-level security limits each account to its own profile. The snapshot includes preferences, images, addresses and simulated order history.

A PostgreSQL trigger copies seller listings into `stores` and `products`. The catalog query reads open stores, then [catalog.js](catalog.js) merges the results while preserving numeric positions used by carts. Edit listings through the vendor UI. Direct edits to the published tables can be overwritten on the next catalog change.

Keep images small because they travel with the snapshot. If a save fails after concurrent edits, reload to view the latest saved version before retrying. Demo accounts and browser data do not migrate automatically.

## Development checks

Run these commands from the repository root. The browser tests expect **demo mode**. Leave both Supabase variables unset for the test run and build. Install Chromium at `/usr/bin/chromium` or set `CHROME` to its executable path.

| Command | Coverage |
| --- | --- |
| `npm run typecheck` | TypeScript modules and the React Native signup screen |
| `npm test` | Desktop and mobile journeys using a local Vite server |
| `npm run build` | Production bundle in `dist/` |
| `node catalog-test.mjs` | Two browsers and a mocked catalog endpoint using the preceding build |
| `cargo test --manifest-path rust/Cargo.toml` | Independent validator tests with Rust and Cargo installed |

For an offline demo, run `python3 standalone.py` after a demo build. It writes `../Fresh-Mart.html`. Run `node offline.mjs` to check signup with storage disabled.

### Optional Vercel Blob preview

[api/catalog.js](api/catalog.js) supports manual publishing in demo mode. Connect a private Blob store and configure server-only `BLOB_READ_WRITE_TOKEN` and `CATALOG_PUBLISH_KEY`. Only the operator should hold the publishing key. Use **Catalog → Publish store to Marketplace** after each change, including closure. This preview reads up to 50 stores. Supabase mode publishes automatically and needs neither secret.

## Pull requests

- Branch from the latest `main` and keep each change focused.
- Describe the user-visible change, the mode tested and the checks you ran. Include desktop and phone screenshots for layout changes.
- Add a new SQL migration for schema changes. Test both the owner and a separate shopper account.
- Leave credentials, generated builds and personal data out of commits.

[Back to Freshmart](README.md)
