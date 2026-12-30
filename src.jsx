import { db, account, writer, catalog } from "./cloud";
import Splash from "./Splash";
import { mergeCatalog } from "./catalog";
import { read, write } from "./storage";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "./apple.css";
import "./style.css";
import {
  LayoutDashboard,
  Store,
  ShoppingCart,
  Truck,
  Heart,
  Sparkles,
  Bell,
  Settings,
  CircleHelp,
  LogOut,
  PanelLeft,
  ChevronsUpDown,
  ChevronRight,
  Search,
  Menu,
  MapPin,
  X,
  ArrowLeft,
  ArrowRight,
  Package,
  ChartColumn,
  Shapes,
  CreditCard,
  TrendingUp,
  Check,
  Plus,
} from "lucide-react";
import { Context, Brand, shops, products, pic } from "./common";
import Auth from "./Auth";
import { Market, Product, Assistant } from "./Shop";
import { Cart, Checkout, Orders } from "./Orders";
import { Vendor, Wizard, Editor } from "./Vendor";
const initial = {
  shops,
  products,
  cart: {},
  orders: [],
  likes: [],
  theme: "dark",
  name: "Joseph Adebayo",
  addresses: [
    "12 Adeola Odeku Street, Victoria Island, Lagos",
    "8 Marina Road, Lagos Island, Lagos",
  ],
  area: "Lagos Island, Lagos State",
};
function App() {
  const [d, set] = useState(() =>
      db ? initial : JSON.parse(read("marts") || "null") || initial,
    ),
    [signed, sign] = useState(
      !db && !!(read("enter", "sessionStorage") || read("enter")),
    ),
    [route, R] = useState({ page: "Home" }),
    [modal, M] = useState(null),
    [query, Q] = useState(""),
    [menu, U] = useState(false),
    [collapsed, F] = useState(false),
    [toast, T] = useState("");
  const { page, id } = route,
    shop = d.shops[id],
    product = d.products[id],
    hub = page === "My Stores",
    vendor =
      shop?.mine &&
      [
        "Dashboard",
        "Store Builder",
        "Catalog",
        "Orders",
        "Analytics",
        "Payouts",
        "Settings",
      ].includes(page),
    home = page === "Home",
    seller = d.role === 0,
    sellerHome = seller && home,
    first = d.name.split(" ")[0],
    owned = d.shops.filter((x) => x.mine),
    count = Object.values(d.cart).reduce((a, b) => a + b, 0);
  const persist = React.useRef(null);
  const [failure, fail] = useState("");
  async function login(user) {
    const row = await account(user, initial);
    fail("");
    persist.current = writer(row);
    set(row.data);
    sign(true);
    T("Welcome to Freshmart!");
  }
  useEffect(() => {
    if (!db) return;
    db.auth
      .getSession()
      .then(({ data }) => data.session && login(data.session.user))
      .catch((e) => fail(e.message));
    const { data } = db.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        persist.current = null;
        set(initial);
        sign(false);
        visit({ page: "Home" });
        fail("");
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const [connected, connect] = useState(false);
  useEffect(() => {
    if (
      !signed ||
      ![
        "Home",
        "Marketplace",
        "Stores",
        "Store Front",
        "Catalog",
        "Dashboard",
      ].includes(page)
    )
      return;
    const controller = new AbortController();
    (db
      ? catalog(controller.signal)
      : fetch("/api/catalog", { signal: controller.signal })
    )
      .then(async (r) => {
        if (!db && !r.ok) throw Error();
        const stores = db ? r : await r.json();
        if (!Array.isArray(stores)) throw Error();
        if (!controller.signal.aborted) {
          connect(true);
          set((current) => mergeCatalog(current, stores));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          connect(false);
          if (db) T("Unable to refresh Marketplace. Please reload.");
        }
      });
    return () => controller.abort();
  }, [signed, page]);
  function save(part) {
    let data = { ...d, ...part };
    if (db) {
      if (!persist.current || failure) return false;
      persist
        .current(data)
        .catch(() =>
          fail(
            "Changes could not be saved. Reload to get the latest account data.",
          ),
        );
      set(data);
      return true;
    }
    if (
      !write(
        "marts",
        JSON.stringify(data, function (k, v) {
          return k === "image" && this.remote ? undefined : v;
        }),
      )
    ) {
      if (modal === "add" && read("marts")) {
        T("Could not save. Browser storage is full. Try a smaller photo.");
        return false;
      }
      T("Changes will only last until you reload.");
    }
    set(data);
    return true;
  }
  function visit(next) {
    R(next);
    U(false);
    M(null);
    Q("");
    T("");
    scrollTo(0, 0);
  }
  function go(page, id) {
    if (seller && page === "My Stores") page = "Home";
    try {
      history.pushState({ page, id }, "");
    } catch {
      /* Embedded previews may block history. */
    }
    visit({ page, id });
  }
  useEffect(() => {
    try {
      history.replaceState({ page: "Home" }, "");
    } catch {
      /* Embedded previews may block history. */
    }
    window.onpopstate = (e) => visit(e.state || { page: "Home" });
    window.onkeydown = (e) => {
      if (e.key === "Escape") {
        M(null);
        U(false);
      }
      if (e.key === "/" && !e.target.matches("input,textarea")) {
        e.preventDefault();
        document.querySelector("header input")?.focus();
      }
    };
  }, []);
  useEffect(() => {
    const t = setTimeout(() => T(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  function setQty(p, n) {
    return save({
      cart: { ...d.cart, [p.id]: Math.min(p.stock, Math.max(0, n)) },
    });
  }
  function create() {
    go("My Stores");
    M("wizard");
  }
  function favorite(key) {
    save({
      likes: d.likes.includes(key)
        ? d.likes.filter((x) => x !== key)
        : [...d.likes, key],
    });
  }
  const [intro, setIntro] = useState(
    () =>
      !signed && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  if (!signed)
    return (
      <>
        {intro && <Splash finish={setIntro} />}
        <div inert={intro}>
          {failure && <p role="alert">{failure}</p>}
          <Auth
            enter={
              db
                ? login
                : (profile, keep) => {
                    if (
                      profile.street &&
                      !save({
                        name: profile.name.trim(),
                        role: profile.role,
                        interests: profile.interests,
                        area: profile.city,
                        addresses: [
                          profile.street.trim() + ", " + profile.city,
                          ...d.addresses.slice(1),
                        ],
                      })
                    )
                      return;
                    write(
                      "enter",
                      "1",
                      keep ? "localStorage" : "sessionStorage",
                    );
                    sign(true);
                    T("Welcome to Freshmart!");
                  }
            }
          />
        </div>
      </>
    );
  const nav = vendor
    ? [
        "My Stores",
        "Dashboard",
        "Store Builder",
        "Catalog",
        "Orders",
        "Payouts",
        "Analytics",
        "Settings",
      ]
    : sellerHome
      ? ["Home", "Marketplace", "Notifications", "Settings", "Help center"]
      : hub
        ? ["Fresh assistant", "Notifications", "Settings", "Help center"]
        : [
            "Home",
            "Marketplace",
            "My cart",
            "Orders",
            "Stores",
            "Favorites",
            "Fresh assistant",
            "Notifications",
            "Settings",
            "Help center",
          ];
  const avatar = <img className="avatar" src={pic(2379004)} alt="" />;
  return (
    <Context.Provider
      value={{
        d,
        save,
        connected,
        go,
        modal,
        M,
        query,
        Q,
        shop,
        product,
        page,
        vendor,
        home,
        hub,
        owned,
        first,
        count,
        setQty,
        create,
        favorite,
        T,
        avatar,
      }}
    >
      {failure && (
        <div
          role="alert"
          style={{
            position: "fixed",
            bottom: 10,
            left: 12,
            zIndex: 9999,
            background: "#741a20",
            padding: 16,
          }}
        >
          {failure}
        </div>
      )}
      <div data-theme={d.theme} className={collapsed ? "collapsed" : ""}>
        <aside inert={!!modal} className={menu ? "show" : ""}>
          <div className="row">
            {vendor ? (
              <button onClick={() => go("My Stores")}>
                <Store />
                {shop.name}
                <small>Vendor Console</small>
              </button>
            ) : (
              <Brand />
            )}
            <button
              aria-label="Collapse sidebar"
              className="push"
              onClick={() => {
                if (menu) U(false);
                else F(true);
              }}
            >
              <PanelLeft />
            </button>
          </div>
          {vendor ? (
            <p className="green">
              ● Your store is {shop.open ? "live" : "closed"}
            </p>
          ) : (
            <>
              <button className="account" onClick={() => go("Settings")}>
                {avatar}
                <span>
                  {d.name}
                  <small>
                    {seller
                      ? "Seller account"
                      : hub
                        ? "My stores"
                        : "Shopper account"}
                  </small>
                </span>
                <ChevronsUpDown className="push" />
              </button>
              {!sellerHome && (
                <button
                  className={"console " + (home ? "white" : "")}
                  onClick={() => go("My Stores")}
                >
                  <Store />
                  <span>
                    Vendor Console
                    <small>
                      {owned.length || hub
                        ? "My stores"
                        : "Start selling on Fresh Marts"}
                    </small>
                  </span>
                  <ChevronRight className="push" />
                </button>
              )}
            </>
          )}
          {nav.map((name, i) => {
            const Icon = {
              Home: LayoutDashboard,
              Marketplace: Store,
              "My cart": ShoppingCart,
              Orders: Truck,
              Stores: Store,
              Favorites: Heart,
              "Fresh assistant": Sparkles,
              Notifications: Bell,
              Settings,
              "Help center": CircleHelp,
              "My Stores": Store,
              Dashboard: ChartColumn,
              "Store Builder": Shapes,
              Catalog: Package,
              Payouts: CreditCard,
              Analytics: TrendingUp,
            }[name];
            return (
              <React.Fragment key={name}>
                {!vendor &&
                  ["Home", "Favorites", "Settings"].includes(name) && (
                    <small className="group">
                      {name === "Home"
                        ? "MARKETPLACE"
                        : name === "Favorites"
                          ? "YOUR SPACE"
                          : "ACCOUNT"}
                    </small>
                  )}
                <button
                  className={page === name ? "active" : ""}
                  onClick={() =>
                    go(name, vendor && name !== "My Stores" ? id : undefined)
                  }
                >
                  <Icon />
                  {name}
                  {["Marketplace", "Dashboard"].includes(name) && (
                    <small className="push orange">New</small>
                  )}
                </button>
              </React.Fragment>
            );
          })}
          <button
            onClick={() => {
              if (db) {
                db.auth.signOut({ scope: "local" });
                return;
              }
              write("enter", null);
              write("enter", null, "sessionStorage");
              go("Home");
              sign(false);
            }}
          >
            <LogOut />
            Log out
          </button>
          {sellerHome ? null : vendor || hub ? (
            <button
              className="outline bottom"
              onClick={() => go("Marketplace")}
            >
              <ArrowLeft />
              Back to Marketplace
            </button>
          ) : (
            <button className="promo bottom" onClick={() => go("Marketplace")}>
              <Sparkles className="orange" />
              Fresh finds, every week
              <small>Get early access to new stores and seasonal picks.</small>
              <i>Explore fresh picks ›</i>
            </button>
          )}
        </aside>
        <main
          inert={!!modal}
          className={sellerHome ? "home seller-home" : home ? "home" : ""}
        >
          <header>
            <button
              className="menu"
              aria-label="Menu"
              onClick={() => {
                F(false);
                U(true);
              }}
            >
              <Menu />
            </button>
            {!vendor && (
              <button className="location" onClick={() => go("Settings")}>
                <small>Your Location ﹀</small>
                <MapPin />
                {d.area}
              </button>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                go("Marketplace");
                Q(query);
              }}
            >
              <Search />
              <input
                aria-label="Search"
                placeholder="Search for groceries, veggies, fruits etc"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              <kbd>/</kbd>
            </form>
            {sellerHome ? null : vendor ? (
              <button className="white" onClick={() => M("add")}>
                <Plus /> Add a product
              </button>
            ) : (
              <button aria-label="Favorites" onClick={() => go("Favorites")}>
                <Heart />
              </button>
            )}
            <button
              aria-label="Notifications"
              onClick={() => go("Notifications")}
            >
              <Bell />
            </button>
            {!sellerHome && (
              <button
                aria-label="Fresh assistant"
                onClick={() => go("Fresh assistant")}
              >
                <Sparkles color="orchid" fill="orchid" />
              </button>
            )}
            {sellerHome ? (
              <button
                aria-label="Open Marketplace"
                onClick={() => go("Marketplace")}
              >
                <Store />
              </button>
            ) : vendor || hub ? (
              <button aria-label="Switch shop" onClick={() => go("My Stores")}>
                {avatar}
                <span>
                  {d.name}
                  <small>My stores</small>
                </span>
              </button>
            ) : (
              <button
                className="cartIcon"
                aria-label="View cart"
                onClick={() => M("cart")}
              >
                <ShoppingCart />
                {count > 0 && <sup>{count}</sup>}
              </button>
            )}
          </header>
          {!home && !vendor && !hub && (
            <div className="row crumb">
              <button aria-label="Back" onClick={() => history.back()}>
                <ArrowLeft />
              </button>
              <button aria-label="Forward" onClick={() => history.forward()}>
                <ArrowRight />
              </button>
              <button onClick={() => go("Home")}>Home</button> /{" "}
              {page === "Product" ? product.name : page}
            </div>
          )}
          {vendor || hub ? (
            <Vendor />
          ) : page === "Product" ? (
            <Product key={id} />
          ) : page === "My cart" ? (
            <Cart />
          ) : page === "Orders" || page === "Notifications" ? (
            <Orders />
          ) : page === "Fresh assistant" ? (
            <Assistant />
          ) : page === "Settings" ? (
            <>
              <h1>Settings</h1>
              <article>
                <button
                  className="outline"
                  onClick={() =>
                    save({ theme: d.theme === "dark" ? "light" : "dark" })
                  }
                >
                  Change theme
                </button>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const { username, area, street } = e.target.elements;
                    if (
                      save({
                        name: username.value.trim() || d.name,
                        area: area.value,
                        addresses: [street.value, ...d.addresses.slice(1)],
                      })
                    )
                      T("Profile updated");
                  }}
                >
                  <label>
                    Display name
                    <input required name="username" defaultValue={d.name} />
                  </label>
                  <label>
                    Delivery area
                    <input required name="area" defaultValue={d.area} />
                  </label>
                  <label>
                    Home address
                    <input
                      required
                      name="street"
                      defaultValue={d.addresses[0]}
                    />
                  </label>
                  <button className="primary">Save</button>
                </form>
              </article>
            </>
          ) : page === "Help center" ? (
            <>
              <h1>Help center</h1>
              <article>
                Open Vendor Console to create a shop. Each shop has a separate
                checkout, delivery fee and tracking code. Demo payments are
                simulated.
              </article>
            </>
          ) : (
            <Market key={page + id} />
          )}
        </main>
        {modal && (
          <div
            className={"veil " + (modal === "cart" ? "side" : "")}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) M(null);
            }}
          >
            <section role="dialog" aria-modal="true">
              <button
                className="close"
                aria-label="Close"
                onClick={() => M(null)}
              >
                <X />
              </button>
              {modal === "cart" ? (
                <Cart />
              ) : modal === "wizard" ? (
                <Wizard />
              ) : typeof modal === "object" ? (
                <Checkout />
              ) : (
                <Editor />
              )}
            </section>
          </div>
        )}
        {toast && (
          <button
            className="toast"
            aria-live="polite"
            onClick={() => (toast.startsWith("Order") ? go("Orders") : T(""))}
          >
            <Check />
            {toast}
          </button>
        )}
      </div>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
