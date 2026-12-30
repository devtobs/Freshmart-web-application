# Freshmart

[Live marketplace](https://freshmart-web-application.vercel.app/) · [Developer guide](CONTRIBUTING.md) · [Database migrations](supabase/migrations)

Freshmart is a multi-vendor marketplace. Sellers can launch a storefront, add products and manage stock. Shoppers can browse open stores, save favorites and check out one store at a time.

![Freshmart home page with the vendor console and marketplace navigation](docs/home.jpg)

## Run locally

Use **Node.js 24.3 or later in the 24.x series** and npm. No account or API keys are needed for the local demo.

```sh
git clone https://github.com/devtobs/Freshmart-web-application.git
cd Freshmart-web-application
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). Choose **Sign in with Google** in demo mode to explore with sample data. The demo simulates sign-in and saves changes in your browser.

For real email accounts and listings shared across browsers, follow the [Supabase setup](CONTRIBUTING.md#connect-supabase).

## Technology stack

| Area | Technology | Where to start |
| --- | --- | --- |
| Web app | React 19, JavaScript and JSX | [App shell and navigation](src.jsx) |
| Shared logic | TypeScript | [Password rules](signup.ts) and [browser storage](storage.ts) |
| Interface | CSS, Lucide React, DM Sans and Plus Jakarta Sans | [Styles](style.css) and [shared components](common.jsx) |
| Accounts and catalog | Supabase Auth, PostgreSQL and row-level security | [Client](cloud.js) and [SQL](supabase/migrations) |
| Build and hosting | Vite 6, npm and Vercel | [Scripts and dependencies](package.json) |
| Browser tests | Playwright and Chromium | [User journeys](test.mjs) and [catalog test](catalog-test.mjs) |

### Mobile and Rust development

- **React Native** — [SignupScreen.tsx](SignupScreen.tsx) is a starter screen that shares validation with the web app. A native host supplies `register` and `onSuccess`.
- **Rust** — [The validator crate](rust/src/lib.rs) implements password rules independently. The deployed web app uses TypeScript for client validation and Supabase for authentication.

## Where to make changes

| Feature | Files |
| --- | --- |
| Splash, email signup and onboarding | [Splash.jsx](Splash.jsx), [splash.css](splash.css), [Auth.jsx](Auth.jsx) |
| Store creation, branding and inventory | [Vendor.jsx](Vendor.jsx) |
| Marketplace, product pages and assistant | [Shop.jsx](Shop.jsx), [catalog.js](catalog.js) |
| Cart, checkout and tracking | [Orders.jsx](Orders.jsx) |

**Current scope** — Email authentication and shared listings work in Supabase mode. Checkout, payments, payouts, inventory reservations and seller fulfillment are simulated. Use sample payment details only. The shopping assistant uses local rules.

Ready to contribute? See [development checks and pull requests](CONTRIBUTING.md#development-checks).
