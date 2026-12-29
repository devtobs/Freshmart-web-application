import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "./apple.css";
import "./style.css";
import {
  ShoppingBag,
  House,
  Compass,
  ShoppingCart,
  Package,
  Store,
  Heart,
  Sparkles,
  Bell,
  Settings,
  CircleHelp,
  ChevronRight,
  ChevronLeft,
  Search,
  MapPin,
  Moon,
  Sun,
  Menu,
  LayoutGrid,
  List,
  Plus,
  X,
  ArrowRight,
  Headphones,
  Shirt,
  Lamp,
  Leaf,
  Coffee,
  Check,
  SlidersHorizontal,
} from "lucide-react";
const cash = (n) => "₦" + n.toLocaleString("en-NG");
const shops = [
  "Soundwave",
  "Urban Thread",
  "Casa Living",
  "Green Fields Farm",
  "Brew House",
].map((name, id) => ({
  name,
  id,
  category: ["Electronics", "Fashion", "Home", "Groceries", "Coffee"][id],
  color: ["#453599", "#953926", "#1f5264", "#216341", "#77442a"][id],
  fee: 1000 + 250 * id,
  open: true,
}));
const marks = [Headphones, Shirt, Lamp, Leaf, Coffee];
const products = [
  "Studio headphones",
  "Air Max sneakers",
  "Lounge chair",
  "Seasonal fruit box",
  "Classic watch",
  "Cotton tee",
  "House blend",
  "Desk lamp",
].map((name, id) => ({
  name,
  id,
  shop: [0, 1, 2, 3, 0, 1, 4, 2][id],
  price: [48000, 62500, 85000, 12500, 35500, 9000, 7800, 21500][id],
  stock: 12,
  image:
    "/" +
    [
      "1505740420928-5e560c06d30e",
      "1542291026-7eec264c27ff",
      "1549497538-303791108f95",
      "1619566636858-adf3ef46400b",
      "1523275335684-37898b6baf30",
      "1521572163474-6864f9cf17ab",
      "1495474472287-4d71bcdd2085",
      "1507473885765-e6ed057f782c",
    ][id] +
    ".jpg",
}));
const initial = {
  shops,
  products,
  cart: {},
  orders: [],
  likes: [],
  theme: "dark",
  name: "Ada",
  location: "Lagos Island, Lagos State",
};
const steps = ["New", "Accepted", "Packed", "Fulfilled"];
const icons = [
  House,
  Compass,
  ShoppingCart,
  Package,
  Store,
  Heart,
  Sparkles,
  Bell,
  Settings,
  CircleHelp,
];
const vendor = [
  "Dashboard",
  "Store Builder",
  "Catalog",
  "Orders",
  "Payouts",
  "Analytics",
  "Settings",
];
function App() {
  const [d, set] = useState(
    () => JSON.parse(localStorage.fresh || "null") || initial,
  );
  function save(part) {
    const next = { ...d, ...part };
    try {
      localStorage.fresh = JSON.stringify(next);
      set(next);
      return true;
    } catch {
      alert(
        "Storage full. Choose a smaller image and retry. Your previous changes are safe.",
      );
      return false;
    }
  }
  const [page, P] = useState("Home"),
    [modal, M] = useState(""),
    [sid, S] = useState(null),
    [cat, C] = useState("All"),
    [query, Q] = useState(""),
    [menu, U] = useState(false),
    [item, I] = useState(null),
    [draft, D] = useState({}),
    [limit, L] = useState(""),
    [busy, B] = useState(false);
  function go(page, id = null) {
    P(page);
    S(id);
    C("All");
    Q("");
    L("");
    M("");
    U(false);
    window.scrollTo(0, 0);
  }
  const shop = (id) => d.shops.find((x) => x.id === id),
    s = shop(sid),
    consoleMode = s?.mine && vendor.includes(page);
  const nav = consoleMode
    ? vendor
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
  const home = page === "Home",
    market = page === "Marketplace",
    hub = page === "My Stores",
    catalog = page === "Catalog",
    front = page === "Store Front";
  const owned = d.shops.filter((x) => x.mine),
    available = d.products.filter((p) => p.stock && shop(p.shop).open);
  const rows = d.products.filter((p) => p.shop === sid);
  const visible = (catalog ? rows : available).filter(
    (p) =>
      (!front || p.shop === sid) &&
      (page !== "Favorites" || d.likes.includes(p.id)) &&
      (cat === "All" || (p.category || shop(p.shop).category) === cat) &&
      (!limit || p.price <= +limit) &&
      (p.name + " " + shop(p.shop).name)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const orders = d.orders.filter((o) => !consoleMode || o.shop === sid);
  const total = orders
    .filter((o) => o.status === 3)
    .reduce((a, o) => a + o.sum, 0);
  const count = Object.values(d.cart).reduce((a, b) => a + b, 0);
  function adjust(p, n) {
    save({
      cart: {
        ...d.cart,
        [p.id]: Math.max(0, Math.min(p.stock, (d.cart[p.id] || 0) + n)),
      },
    });
  }
  function group(x) {
    const lines = d.products
      .filter((p) => p.shop === x.id && d.cart[p.id])
      .map((p) => ({
        name: p.name,
        id: p.id,
        qty: d.cart[p.id],
        price: p.price,
      }));
    return {
      shop: x.id,
      lines,
      sum: lines.reduce((a, l) => a + l.price * l.qty, 0),
      fee: x.fee,
    };
  }
  function order(x) {
    const prefix =
      "FM-" +
      x.name
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
    let seq = 1001;
    while (d.orders.some((o) => o.code === prefix + seq)) seq++;
    const o = {
      ...group(x),
      code: prefix + seq,
      status: 0,
      eta: new Date(Date.now() + 172800000).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
      }),
      location: d.location,
    };
    if (
      save({
        orders: [o, ...d.orders],
        products: d.products.map((p) =>
          p.shop === x.id ? { ...p, stock: p.stock - (d.cart[p.id] || 0) } : p,
        ),
        cart: Object.fromEntries(
          Object.entries(d.cart).filter(
            ([id]) => !o.lines.some((l) => l.id == id),
          ),
        ),
      })
    ) {
      I(o);
      M("Order confirmed");
    }
  }
  function tiles(list) {
    return (
      <div className="rail">
        {list.map((x) => {
          const Icon = marks[x.id] || Store;
          return (
            <button
              className="tile"
              key={x.id}
              style={{ "--vendor-accent": x.color }}
              onClick={() => go(hub ? "Dashboard" : "Store Front", x.id)}
            >
              <Icon size={31} />
              <small>{x.open ? "🟢 Open" : "Closed"}</small>
              <strong>{x.name}</strong>
              {x.category}
            </button>
          );
        })}
        {hub && (
          <button
            className="create"
            onClick={() => {
              D({ color: "#276344", fee: 1000, open: true, mine: true });
              M("Basics");
            }}
          >
            <Plus />
            Create new shop
          </button>
        )}
      </div>
    );
  }
  function title(label, rail = false) {
    return (
      <h2>
        {label}
        {rail && (
          <span className="push">
            {[-1, 1].map((n) => (
              <button
                key={n}
                aria-label={n === 1 ? "Next stores" : "Previous stores"}
                onClick={() =>
                  document
                    .querySelector(".rail")
                    .scrollBy({ left: n * 300, behavior: "smooth" })
                }
              >
                {n === 1 ? <ChevronRight /> : <ChevronLeft />}
              </button>
            ))}
          </span>
        )}
      </h2>
    );
  }
  function empty(
    msg,
    action = "Explore marketplace",
    fn = () => go("Marketplace"),
  ) {
    return (
      <article className="empty">
        <ShoppingBag size={42} />
        <h3>{msg}</h3>
        <button className="primary" onClick={fn}>
          {action}
        </button>
      </article>
    );
  }
  function add() {
    D({ category: s.category });
    M("Add Product");
  }
  function field(key, label, type = "text") {
    return (
      <label>
        {label}
        <input
          required
          type={type}
          min={key === "fee" ? 0 : 1}
          maxLength={45}
          pattern={type === "text" ? ".*\\S.*" : undefined}
          value={draft[key] ?? ""}
          onChange={(e) =>
            D({
              ...draft,
              [key]:
                type === "number" ? e.target.valueAsNumber : e.target.value,
            })
          }
        />
      </label>
    );
  }
  function updateShop(changes) {
    return save({
      shops: d.shops.map((x) => (x.id === sid ? { ...x, ...changes } : x)),
    });
  }
  function submit(e) {
    e.preventDefault();
    if (modal === "Basics") return M("Branding");
    if (modal === "Branding") return M("First products");
    if (modal === "First products") {
      const id = d.shops.length;
      if (
        save({ shops: [...d.shops, { ...draft, id, name: draft.name.trim() }] })
      ) {
        go("Dashboard", id);
        M("Launching…");
        setTimeout(() => M("Store live"), 550);
      }
      return;
    }
    if (modal === "Add Product") {
      if (
        save({
          products: [
            ...d.products,
            { ...draft, id: d.products.length, shop: sid },
          ],
        })
      ) {
        M("Product saved");
      }
      return;
    }
    if (modal === "Edit store") updateShop(draft);
    if (modal === "Account") save(draft);
    M("");
  }
  return (
    <div data-theme={d.theme}>
      <aside inert={!!modal} className={menu ? "show" : ""}>
        <h2>
          <ShoppingBag color="var(--brand-green)" size={28} />
          Fresh Mart
          <button className="mobile push" onClick={() => U(false)}>
            <X />
          </button>
        </h2>
        <button
          className="account"
          onClick={() => {
            D({ name: d.name, location: d.location });
            M("Account");
          }}
        >
          <b>{d.name[0]}</b>
          {d.name}
          <ChevronRight className="push" />
        </button>
        <button className="account panel" onClick={() => go("My Stores")}>
          <Store />
          <div>
            {consoleMode ? s.name : "My Stores"}
            <small>{consoleMode ? "Switch shop" : "Manage your shops"}</small>
          </div>
          <ChevronRight className="push" />
        </button>
        {nav.map((name, i) => {
          const Icon = consoleMode
            ? [
                House,
                Store,
                LayoutGrid,
                Package,
                ShoppingBag,
                SlidersHorizontal,
                Settings,
              ][i]
            : icons[i];
          return (
            <React.Fragment key={name}>
              {!consoleMode && [0, 5, 8].includes(i) && (
                <small className="group">
                  {i === 0 ? "MARKETPLACE" : i === 5 ? "YOUR SPACE" : "ACCOUNT"}
                </small>
              )}
              <button
                className={page === name ? "active" : ""}
                onClick={() => go(name, consoleMode ? sid : null)}
              >
                <Icon />
                {name}
                {name === "My cart" && !!count && (
                  <b className="push">{count}</b>
                )}
              </button>
            </React.Fragment>
          );
        })}
        {consoleMode && (
          <button onClick={() => go("Home")}>Back to marketplace</button>
        )}
      </aside>
      <main inert={!!modal}>
        <header>
          <button className="mobile" onClick={() => U(true)}>
            <Menu aria-label="Menu" />
          </button>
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
              placeholder="Search products and stores"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
          </form>
          <button
            className="location push"
            onClick={() => {
              D({ location: d.location });
              M("Account");
            }}
          >
            <MapPin />
            {d.location}
          </button>
          <button
            onClick={() =>
              save({ theme: d.theme === "dark" ? "light" : "dark" })
            }
            aria-label="Change theme"
          >
            {d.theme === "dark" ? <Sun /> : <Moon />}
          </button>
          <button aria-label="View cart" onClick={() => go("My cart")}>
            <ShoppingCart />
            {count || ""}
          </button>
        </header>
        <h1>
          {home
            ? "Hello, " + d.name.split(" ")[0] + " 👋"
            : front
              ? s.name
              : hub
                ? "My Stores"
                : page}
          {catalog && (
            <button className="primary push" onClick={add}>
              <Plus />
              Add Product
            </button>
          )}
        </h1>
        {home && (
          <>
            <section className="hero">
              <em>CURATED FOR YOU</em>
              <strong>
                Local finds.
                <br />
                Endless possibilities.
              </strong>
              <button className="primary" onClick={() => go("Marketplace")}>
                Explore marketplace <ArrowRight />
              </button>
            </section>
            {title("Stores near you", true)}
            {tiles(d.shops)}
            {title("Freshly added")}
          </>
        )}
        {hub && (
          <>
            <p>
              {d.name} · Manage your storefronts and track each shop’s sales.
            </p>
            {title("Your Shops", true)}
            {tiles(owned)}
          </>
        )}
        {(market || page === "Stores") && (
          <div className="row">
            <button
              className={market ? "active" : ""}
              onClick={() => go("Marketplace")}
            >
              All Products
            </button>
            <button
              className={!market ? "active" : ""}
              onClick={() => go("Stores")}
            >
              Stores
            </button>
          </div>
        )}
        {page === "Stores" &&
          tiles(
            d.shops.filter((x) =>
              x.name.toLowerCase().includes(query.toLowerCase()),
            ),
          )}
        {front && (
          <article style={{ background: s.color, color: "white" }}>
            {s.category} · {s.open ? "Open" : "Closed"} · Delivery {cash(s.fee)}
          </article>
        )}
        {(home || market || catalog || front || page === "Favorites") && (
          <>
            <div className="row filters">
              {[
                "All",
                ...new Set(
                  (catalog || front ? rows : d.products).map(
                    (p) => p.category || shop(p.shop).category,
                  ),
                ),
              ].map((x) => (
                <button
                  key={x}
                  className={cat === x ? "active" : ""}
                  onClick={() => C(x)}
                >
                  {x}
                </button>
              ))}
              <button className="push" onClick={() => M("Filters")}>
                <SlidersHorizontal />
                Filters
              </button>
              {[LayoutGrid, List].map((Icon, i) => (
                <button
                  aria-label={i ? "List" : "Grid"}
                  key={i}
                  className={!!d.list === !!i ? "active" : ""}
                  onClick={() => save({ list: i })}
                >
                  <Icon />
                </button>
              ))}
            </div>
            <div className={d.list ? "list" : "grid"}>
              {[...visible].reverse().map((p) => (
                <article className="product" key={p.id}>
                  <button
                    className="photo"
                    onClick={() => {
                      I(p);
                      M("Product details");
                    }}
                  >
                    <img alt={p.name} src={p.image || "/bags.svg"} />
                  </button>
                  {!catalog && (
                    <button
                      aria-label={"Favorite " + p.name}
                      className="like"
                      onClick={() =>
                        save({
                          likes: d.likes.includes(p.id)
                            ? d.likes.filter((id) => id !== p.id)
                            : [...d.likes, p.id],
                        })
                      }
                    >
                      <Heart
                        fill={d.likes.includes(p.id) ? "currentColor" : "none"}
                      />
                    </button>
                  )}
                  <div>
                    <small>
                      {catalog ? p.stock + " in stock" : shop(p.shop).name}
                    </small>
                    <strong>{p.name}</strong>
                    <div className="row">
                      {cash(p.price)}
                      {!catalog && (
                        <button
                          className="push active"
                          aria-label={"Add " + p.name}
                          disabled={d.cart[p.id] >= p.stock}
                          onClick={() => adjust(p, 1)}
                        >
                          <Plus />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {!visible.length &&
              (catalog && !rows.length
                ? empty("Add your first product", "Add Product", add)
                : empty(
                    page === "Favorites"
                      ? "No favorites yet"
                      : "No matching products",
                    "Show all",
                    () => go("Marketplace"),
                  ))}
          </>
        )}
        {page === "My cart" &&
          (count
            ? d.shops.map((x) => {
                const g = group(x);
                return g.lines.length ? (
                  <article key={x.id}>
                    <h3>{x.name}</h3>
                    {g.lines.map((l) => (
                      <div key={l.id} className="row">
                        {l.name} · {cash(l.price * l.qty)}
                        <button
                          className="push"
                          onClick={() => adjust(d.products[l.id], -1)}
                        >
                          −
                        </button>
                        {l.qty}
                        <button onClick={() => adjust(d.products[l.id], 1)}>
                          +
                        </button>
                      </div>
                    ))}
                    <p>
                      Subtotal {cash(g.sum)} · Delivery {cash(x.fee)}
                    </p>
                    <button
                      disabled={!x.open}
                      className="primary"
                      onClick={() => {
                        I(g);
                        M("Checkout");
                      }}
                    >
                      {x.open
                        ? "Checkout · " + cash(g.sum + x.fee)
                        : "Shop closed"}
                    </button>
                  </article>
                ) : null;
              })
            : empty("Your cart is empty"))}
        {["Orders", "Notifications"].includes(page) &&
          (orders.length
            ? orders.map((o) => (
                <article key={o.code}>
                  <h3>
                    {shop(o.shop).name} · {o.code}
                  </h3>
                  {o.lines.map((l) => l.qty + " × " + l.name).join(", ")}
                  <p>
                    {cash(o.sum + o.fee)} · ETA {o.eta} · {o.location}
                  </p>
                  <b className={"status" + o.status}>{steps[o.status]}</b>
                  {consoleMode && o.status < 3 && (
                    <button
                      onClick={() =>
                        save({
                          orders: d.orders.map((a) =>
                            a === o ? { ...o, status: a.status + 1 } : a,
                          ),
                        })
                      }
                    >
                      Mark as {steps[o.status + 1]}
                    </button>
                  )}
                </article>
              ))
            : empty(
                "No orders yet",
                consoleMode ? "View catalog" : "Go shopping",
                () => (consoleMode ? go("Catalog", sid) : go("Marketplace")),
              ))}
        {["Dashboard", "Analytics", "Payouts"].includes(page) && (
          <>
            <h2>{s.name}</h2>
            <div className="grid">
              {[
                "Total revenue",
                "Orders fulfilled",
                "Live products",
                "Available payout",
              ].map((x, i) => (
                <article key={x} className={i === 3 ? "active" : ""}>
                  {x}
                  <h2>
                    {
                      [
                        cash(total),
                        orders.filter((o) => o.status === 3).length,
                        rows.filter((p) => p.stock && s.open).length,
                        cash(total),
                      ][i]
                    }
                  </h2>
                </article>
              ))}
            </div>
            <button className="primary" onClick={() => go("Catalog", sid)}>
              View catalog
            </button>
          </>
        )}
        {(page === "Store Builder" || page === "Settings") &&
          (consoleMode ? (
            <>
              <article style={{ background: s.color, color: "white" }}>
                <Store />
                <h2>{s.name}</h2>
                {s.category} · {cash(s.fee)} delivery
              </article>
              <button
                className="primary"
                onClick={() => {
                  D(s);
                  M("Edit store");
                }}
              >
                Edit store
              </button>
              <button onClick={() => updateShop({ open: !s.open })}>
                {s.open ? "Close" : "Open"} shop
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                D({ name: d.name, location: d.location });
                M("Account");
              }}
            >
              Edit account and delivery area
            </button>
          ))}
        {page === "Help center" && (
          <article>
            <h3>How do I sell?</h3>Open My Stores, create a shop and add a
            product to its catalog.<h3>How does checkout work?</h3>Each shop has
            its own delivery fee, checkout and tracking number. This demo takes
            no payments.
          </article>
        )}
        {page === "Fresh assistant" && (
          <article>
            <h3>What’s your budget?</h3>Find products up to {cash(20000)}.
            <button
              className="primary"
              onClick={() => {
                go("Marketplace");
                L(20000);
              }}
            >
              Show budget picks
            </button>
          </article>
        )}
      </main>
      {modal && (
        <div className="veil">
          <form role="dialog" aria-modal="true" onSubmit={submit}>
            <h2>
              {modal}
              {modal !== "Launching…" && (
                <button
                  type="button"
                  className="push"
                  aria-label="Close"
                  onClick={() => M("")}
                >
                  <X />
                </button>
              )}
            </h2>
            {["Basics", "Edit store"].includes(modal) && (
              <>
                {field("name", "Shop name")}
                {field("category", "Category")}
                {field("fee", "Delivery fee (₦)", "number")}
              </>
            )}
            {["Branding", "Edit store"].includes(modal) && (
              <>
                {field("color", "Accent color", "color")}
                <article style={{ background: draft.color, color: "white" }}>
                  <Store />
                  {draft.name}
                </article>
              </>
            )}
            {modal === "First products" && (
              <p>
                Launch your shop, then add your first product when you’re ready.
              </p>
            )}
            {modal === "Account" && (
              <>
                {draft.name !== undefined && field("name", "Display name")}
                {field("location", "Delivery area")}
              </>
            )}
            {modal === "Filters" && (
              <>
                <label>
                  Maximum price (₦)
                  <input
                    type="number"
                    min="0"
                    value={limit}
                    onChange={(e) => L(e.target.value)}
                  />
                </label>
                <button type="button" onClick={() => L("")}>
                  Clear price
                </button>
              </>
            )}
            {modal === "Add Product" && (
              <>
                {field("name", "Product name")}
                {field("price", "Price (₦)", "number")}
                {field("stock", "Stock quantity", "number")}
                {field("category", "Category")}
                <label className="create">
                  Product image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      B(true);
                      const reader = new FileReader();
                      reader.onload = () =>
                        D((old) => ({ ...old, image: reader.result }));
                      reader.onloadend = () => B(false);
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </>
            )}
            {[
              "Basics",
              "Branding",
              "First products",
              "Edit store",
              "Account",
              "Filters",
              "Add Product",
            ].includes(modal) && (
              <div className="row">
                <button type="button" onClick={() => M("")}>
                  Cancel
                </button>
                <button disabled={busy} className="primary push">
                  {{
                    Basics: "Next",
                    Branding: "Next",
                    "First products": "Launch shop",
                    "Add Product": "Save product",
                  }[modal] || "Save"}
                </button>
              </div>
            )}
            {modal === "Store live" && (
              <button
                className="primary"
                onClick={() => {
                  go("Catalog", sid);
                  add();
                }}
              >
                Add first product
              </button>
            )}
            {modal === "Product saved" && (
              <button
                className="primary"
                onClick={() => go("Store Front", sid)}
              >
                View storefront
              </button>
            )}
            {modal === "Product details" && (
              <>
                <img src={item.image || "/bags.svg"} />
                <h3>
                  {item.name} · {cash(item.price)}
                </h3>
                <button onClick={() => go("Store Front", item.shop)}>
                  {shop(item.shop).name}
                  <ChevronRight />
                </button>
                <p>{item.stock} in stock</p>
                {!catalog && (
                  <button
                    className="primary"
                    disabled={d.cart[item.id] >= item.stock}
                    onClick={() => {
                      adjust(item, 1);
                      go("My cart");
                    }}
                  >
                    Add to cart
                  </button>
                )}
              </>
            )}
            {modal === "Checkout" && (
              <>
                <h3>{shop(item.shop).name}</h3>
                {d.location}
                <p>Delivery {cash(item.fee)} included · No real charge</p>
                <button
                  className="primary"
                  onClick={() => order(shop(item.shop))}
                >
                  Place demo order · {cash(item.sum + item.fee)}
                </button>
              </>
            )}
            {modal === "Order confirmed" && (
              <>
                <Check />
                <h3>
                  {shop(item.shop).name} · {item.code}
                </h3>
                <p>ETA {item.eta}</p>
                <button className="primary" onClick={() => go("Orders")}>
                  Track order
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
