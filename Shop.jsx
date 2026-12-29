import React, { useState } from "react";
import {
  Store,
  Heart,
  Plus,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  List,
  LayoutGrid,
  SlidersHorizontal,
  ShoppingCart,
  Sparkles,
  ArrowUp,
  ShoppingBag,
  Bot,
  LoaderCircle,
} from "lucide-react";
import { useApp, Empty, Qty, cats, pic, money, Brand } from "./common";
function Banner() {
  const { first, home, create, go, page } = useApp(),
    [slide, S] = useState(0);
  const images = home
    ? [3962294, 1367242, 3985066, 264636]
    : [page === "Stores" ? 264636 : 3985066, 533280, 3962294, 3735641];
  return (
    <section
      className="banner"
      style={{ "--photo": "url(" + pic(images[slide]) + ")" }}
    >
      {home && (
        <div>
          <button className="delivery" onClick={() => go("Settings")}>
            <span aria-hidden="true" /> Delivering to <strong>Home</strong> <ChevronDown aria-hidden="true" />
          </button>
          <h1>Good Morning, {first} 🥕🫑</h1>Thoughtful groceries and good
          finds, delivered to your doorstep.
        </div>
      )}
      <div>
        THIS WEEK AT FRESH MARTS
        <h2>
          Everything you need,
          <br />
          <span className="orange">from stores you trust.</span>
        </h2>
        Shop locally grown produce, pantry staples, and thoughtful
        <br /> finds from stores you can trust.
        <button className="primary" onClick={create}>
          Create a new store <Store />
        </button>
      </div>
      <div className="dots">
        {images.map((x, i) => (
          <button
            key={i}
            aria-label={"Slide " + (i + 1)}
            aria-pressed={i === slide}
            onClick={() => S(i)}
          />
        ))}
      </div>
    </section>
  );
}
export function Tiles({ list, manage = false }) {
  const { go, create } = useApp();
  return (
    <div className="rail">
      {list.map((x) => (
        <button
          key={x.id}
          className="tile"
          style={{
            "--accent": x.color,
            color: parseInt(x.color.slice(1, 3), 16) > 200 ? "black" : "white",
          }}
          onClick={() => go(manage ? "Dashboard" : "Store Front", x.id)}
        >
          <small>{x.open ? "● " + (manage ? "Live" : "open") : "Closed"}</small>
          {x.logo ? <img className="avatar" src={x.logo} /> : <Store />}
          <strong>{x.name}</strong>
          {x.category}
          {!manage && <img className="art" src={x.cover || "/bags.svg"} />}
        </button>
      ))}
      {manage && (
        <button className="create" onClick={create}>
          <Plus />
          Create a new shop<small>Start a new storefront</small>
        </button>
      )}
    </div>
  );
}
function Like({ code }) {
  const { d, favorite } = useApp();
  return (
    <button
      className="like"
      aria-label="Save favorite"
      aria-pressed={d.likes.includes(code)}
      onClick={() => favorite(code)}
    >
      <Heart fill={d.likes.includes(code) ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({ p }) {
  const { d, go, setQty, T } = useApp(),
    x = d.shops[p.shop],
    n = d.cart[p.id] || 0;
  function add() {
    if (setQty(p, n + 1)) T(p.name + " added to cart");
  }
  return (
    <article className="card">
      <button className="photo" onClick={() => go("Product", p.id)}>
        <img src={p.image || x.logo || "/bags.svg"} alt={p.name} />
        {!x.mine && !x.remote && (
          <span>
            10% DISCOUNT
            <br />
            <i>fresh today</i>
          </span>
        )}
      </button>
      <button
        className="quick"
        disabled={n >= p.stock}
        aria-label={"Quick add " + p.name}
        onClick={add}
      >
        <Plus />
      </button>
      <Like code={p.id} />
      <div>
        <small>
          {(p.category || x.category).toUpperCase()}
          <span className="orange">★ 4.9 (164)</span>
        </small>
        <button className="name" onClick={() => go("Product", p.id)}>
          {p.name}
        </button>
        <p>{p.description || x.tagline || "Available from " + x.name}</p>
        <button className="shoplink" onClick={() => go("Store Front", x.id)}>
          <Store />
          {x.name}
          <span className="push">Only {p.stock} left</span>
        </button>
        <div className="row price">
          {money(p.price)}
          <small>/{p.unit || "item"}</small>
          <button
            className="primary push"
            aria-label={"Add " + p.name}
            disabled={n >= p.stock}
            onClick={add}
          >
            <Plus /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
export function Market() {
  const { d, page, shop, home, go, query, Q, save, owned, create } = useApp(),
    [cat, C] = useState("All items"),
    [sort, S] = useState(""),
    [filters, F] = useState(false),
    [limit, L] = useState("");
  const stores = page === "Stores",
    market = page === "Marketplace",
    front = page === "Store Front",
    fav = page === "Favorites",
    match = (name) => name.toLowerCase().includes(query.toLowerCase().trim()),
    category = (x) =>
      cat === "All items" ||
      cat === x ||
      (cat === "Other" && !cats.includes(x));
  const list = d.products
    .filter((p) => {
      const x = d.shops[p.shop];
      return (
        x.open &&
        p.stock &&
        (!front || x === shop) &&
        (!fav || d.likes.includes(p.id)) &&
        category(p.category || x.category) &&
        match([p.name, x.name, p.category || x.category].join(" ")) &&
        (!limit || p.price <= +limit)
      );
    })
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : home
            ? Number(!!d.interests?.includes(d.shops[b.shop].category)) -
              Number(!!d.interests?.includes(d.shops[a.shop].category))
            : b.id - a.id,
    );
  const shops = d.shops
    .filter(
      (x) =>
        (stores || (fav && d.likes.includes("s" + x.id))) &&
        match(x.name + " " + x.category) &&
        category(x.category) &&
        (!limit || x.fee <= +limit),
    )
    .sort((a, b) =>
      sort === "low" ? a.fee - b.fee : sort === "high" ? b.fee - a.fee : 0,
    );
  if (home && d.role === 0) {
    return (
      <>
        <Banner />
        {owned.length ? (
          <>
            <h1>My stores</h1>
            <Tiles manage list={owned} />
            {owned.map((store) => (
              <section key={store.id}>
                <h3>{store.name} · Products</h3>
                <button
                  className="outline"
                  onClick={() => go("Store Front", store.id)}
                >
                  View storefront
                </button>
                <div className="grid">
                  {d.products
                    .filter((p) => p.shop === store.id && p.stock && store.open)
                    .reverse()
                    .map((p) => (
                      <Card p={p} key={p.id} />
                    ))}
                </div>
              </section>
            ))}
          </>
        ) : (
          <Empty
            label="Your shop"
            copy="You haven’t created a shop yet."
            action="Create a new shop"
            fn={create}
          />
        )}
      </>
    );
  }
  function heading(text, label, target) {
    return (
      <div className="sectionTitle">
        <div className="orange">
          {text}
          <h3>{label}</h3>
        </div>
        <button className="push" onClick={() => go(target)}>
          See All
          <ChevronRight />
        </button>
      </div>
    );
  }
  return (
    <>
      {home ? (
        <>
          <Banner />
          {heading("Shop by vendor", "Stores near you", "Stores")}
          <Tiles list={[...owned, ...d.shops.filter((x) => !x.mine)]} />
          {heading("Curated for you", "Freshly added", "Marketplace")}
        </>
      ) : front ? (
        <article className="storeBanner" style={{ background: shop.color }}>
          {shop.logo && <img className="avatar" src={shop.logo} />}
          <h1>{shop.name}</h1>
          {shop.tagline || shop.category} · {shop.open ? "Open" : "Closed"}
        </article>
      ) : fav ? (
        <h1>Favorites</h1>
      ) : (
        <>
          <small>MARKETPLACE</small>
          <h1>Browse all stores 🥕🫑</h1>
          <p>Every store on Fresh Marts, in every category.</p>
          <div className="row tabs">
            <button
              className={market ? "primary" : ""}
              onClick={() => go("Marketplace")}
            >
              <ShoppingBag />
              All Products
            </button>
            <button
              className={stores ? "primary" : ""}
              onClick={() => go("Stores")}
            >
              <Store />
              Stores
            </button>
            <small className="push">
              {stores
                ? shops.length + " stores near you"
                : list.length +
                  " products across " +
                  new Set(list.map((p) => p.shop)).size +
                  " stores"}
            </small>
          </div>
        </>
      )}
      <div className="filters">
        {["All items", ...cats.filter((x) => x !== "Health & wellness")].map(
          (x) => (
            <button
              key={x}
              className={cat === x ? "active" : ""}
              onClick={() => C(x)}
            >
              {x}
            </button>
          ),
        )}
        <button className="push" onClick={() => F(!filters)}>
          <SlidersHorizontal />
          Filters
        </button>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => S(e.target.value)}
        >
          <option value="">Sort by</option>
          <option value="low">Lowest first</option>
          <option value="high">Highest first</option>
        </select>
        {!home &&
          [LayoutGrid, List].map((Icon, i) => (
            <button
              key={i}
              className={!!d.list === !!i ? "active" : ""}
              aria-label={i ? "List" : "Grid"}
              onClick={() => save({ list: i })}
            >
              <Icon />
            </button>
          ))}
      </div>
      {(filters || limit) && (
        <label>
          Maximum {stores ? "delivery fee" : "price"} (₦)
          <input
            type="number"
            min="0"
            value={limit}
            onChange={(e) => L(e.target.value)}
          />
        </label>
      )}
      {!!shops.length && (
        <div className={d.list ? "list" : "grid stores"}>
          {shops.map((x) => (
            <article className="card" key={x.id}>
              <button className="photo" onClick={() => go("Store Front", x.id)}>
                <img src={x.cover || x.logo || "/bags.svg"} />
                <span>{x.open ? "🟢 open now" : "Closed"}</span>
              </button>
              <Like code={"s" + x.id} />
              <div>
                <small>
                  {x.category}
                  <span className="orange">★ 4.9</span>
                </small>
                <h3>{x.name}</h3>
                {x.tagline}
                <div className="row">
                  <small>{money(x.fee)} · 35–50 min</small>
                  <button
                    className="push"
                    onClick={() => go("Store Front", x.id)}
                  >
                    Visit store <ArrowRight />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {!stores && (
        <div className={!home && d.list ? "list" : "grid"}>
          {list.slice(0, home && !query ? 3 : undefined).map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
      )}
      {!shops.length && (stores || !list.length) && (
        <Empty
          label={
            fav
              ? "No favorites yet"
              : front
                ? "No matching products"
                : "Your marketplace is empty"
          }
          copy="Explore more stores or try a different category."
          fn={() => {
            C("All items");
            L("");
            Q("");
            go("Marketplace");
          }}
        />
      )}
      {(market || stores) && <Banner />}
    </>
  );
}
export function Product() {
  const { product: p, d, go, M, setQty } = useApp(),
    [qty, N] = useState(1),
    [image, I] = useState(0),
    [busy, B] = useState(false),
    x = d.shops[p.shop],
    available = p.stock - (d.cart[p.id] || 0),
    images = [
      p.image || x.logo || "/bags.svg",
      ...(!p.id ? [1327838, 1367242, 1391487].map(pic) : []),
    ];
  function add(buy) {
    if (!setQty(p, (d.cart[p.id] || 0) + qty)) return;
    B(true);
    setTimeout(() => {
      B(false);
      M(buy ? { id: x.id } : "cart");
    }, 350);
  }
  return (
    <>
      <h1>{p.name}</h1>
      <div className="detail">
        <div>
          <div className="gallery">
            <img src={images[image]} />
            <Like code={p.id} />
          </div>
          <div className="thumbs">
            {images.map((src, i) => (
              <button
                aria-label={"Image " + (i + 1)}
                key={src}
                onClick={() => I(i)}
              >
                <img src={src} />
              </button>
            ))}
          </div>
          <h3>Customer Reviews</h3>
          <h2>
            4.9　<span className="orange">★★★★★</span>
          </h2>
          {[
            "Carefully packed and delivered right on time.",
            "Just as described. I’d order again.",
            "Great value and helpful service.",
          ].map((t, i) => (
            <section className="review" key={t}>
              {["Jimoh Oyindamola", "Ada Eze", "Tobi Ade"][i]}
              <p>{t}</p>
            </section>
          ))}
        </div>
        <div>
          <button onClick={() => go("Store Front", x.id)}>
            <Store />
            {x.name}
          </button>
          <h2>{p.name}</h2>
          <small>⭐ 4.9 (164 reviews)　 |　 35–45 min delivery</small>
          <p>{p.description || x.tagline}</p>
          <article className="sale">
            {!p.id && <h3>⚡ Flash Sales</h3>}
            <strong>{money(p.price)}</strong> per {p.unit || "item"}{" "}
            {!x.mine && !x.remote && <s>{money(Math.round(p.price / 0.9))}</s>}
            <p>
              + shipping from {money(x.fee)} to {d.area}
            </p>
          </article>
          <div className="row">
            <Qty n={qty} change={(v) => N(Math.max(1, v))} max={available} />
            <button
              className="outline"
              disabled={busy || qty > available}
              onClick={() => add(false)}
            >
              {busy ? <LoaderCircle className="spin" /> : <ShoppingCart />}
              {busy ? "Adding to cart…" : "Add to cart"}
            </button>
            <button
              disabled={busy || qty > available}
              className="primary"
              onClick={() => add(true)}
            >
              Buy now
            </button>
          </div>
          {qty > available && (
            <button onClick={() => M("cart")}>
              Review cart · {available} more available
            </button>
          )}
          <article>
            <h3>Shipping to Nigeria</h3>
            <p>Delivery and store pickup</p>
            <p>Return policy · Contact the store for help with your order.</p>
            <i>✓ Tracked delivery　 ✓ Customer service</i>
          </article>
          {Object.entries({
            "Product details": p.description || p.name,
            ...(!p.id
              ? {
                  "Nutrition facts": "A source of vitamin C and potassium.",
                  "Storage Tips": "Keep at room temperature until ripe.",
                  "Origin & Quality": "Locally grown and hand selected.",
                }
              : {}),
            "About Store": x.name + " · " + x.category,
          }).map(([k, v]) => (
            <details key={k}>
              <summary>{k}</summary>
              <p>{v}</p>
            </details>
          ))}
        </div>
      </div>
      <h3>Customers also viewed</h3>
      <div className="grid">
        {d.products
          .filter((a) => a !== p && a.stock && d.shops[a.shop].open)
          .slice(0, 4)
          .map((a) => (
            <Card p={a} key={a.id} />
          ))}
      </div>
    </>
  );
}
export function Assistant() {
  const { d, first, go, save } = useApp(),
    [q, Q] = useState(""),
    chat = d.chat || [];
  function ask(msg) {
    if (!msg.trim()) return;
    const last = d.orders[0],
      max = Number(msg.replaceAll(",", "").match(/\d+/)?.[0] || Infinity),
      results = d.products
        .filter(
          (p) =>
            p.stock &&
            d.shops[p.shop].open &&
            p.price <= max &&
            (/trending|deal|essential/i.test(msg) ||
              msg
                .toLowerCase()
                .split(/\W+/)
                .some(
                  (w) =>
                    w.length > 3 &&
                    (p.name + " " + d.shops[p.shop].category)
                      .toLowerCase()
                      .includes(w.slice(0, -1)),
                ) ||
              (/fresh|grocer/i.test(msg) && p.shop === 2)),
        )
        .slice(0, 4);
    const answer = /track|order|deliver/i.test(msg)
      ? last
        ? last.code +
          " · " +
          d.shops[last.shop].name +
          " · " +
          (last.status === 3 ? "Delivered" : last.eta)
        : "No orders yet."
      : /cook|spinach|meal/i.test(msg)
        ? "Try sautéing spinach with tomatoes, onion and garlic. Serve over rice."
        : results.map((p) => p.name + " · " + money(p.price)).join(" / ") ||
          "No matches. Try a product name or “deals under ₦5,000”.";
    save({ chat: [...chat, { msg, answer }].slice(-20) });
    Q("");
  }
  return (
    <>
      <h1>
        Hello! {first}, <Sparkles color="orchid" />
      </h1>
      <p>
        Your shopping companion for finding products, comparing prices and
        discovering stores.
      </p>
      <section className={"assistant " + (chat.length ? "chat" : "")}>
        {chat.length ? (
          <>
            <button onClick={() => save({ chat: [] })}>+ New chat</button>
            {chat.map(({ msg, answer }, i) => (
              <div key={i}>
                <p>{msg}</p>
                <article>
                  <Bot /> {answer}
                </article>
              </div>
            ))}
            <div className="pair">
              {[
                "What's trending this week?",
                "Show me deals under ₦5,000",
                "Recommend groceries for a family",
                "Track my last order",
              ].map((x) => (
                <button key={x} onClick={() => ask(x)}>
                  {x}
                </button>
              ))}
            </div>
          </>
        ) : (
          <center>
            <Brand />
            <h2>
              Good Evening, {first}.<br />
              Can I help you with anything?
            </h2>
            <p>Ask about fresh produce, your orders or meal ideas.</p>
          </center>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
        >
          <input
            placeholder="How can I help you today?"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <button className="primary push" aria-label="Send">
            <ArrowUp />
          </button>
        </form>
        {!chat.length && (
          <div className="trio">
            {["Fresh Picks", "Meal Inspiration", "Everyday Essentials"].map(
              (x, i) => (
                <button key={x} onClick={() => ask(x)}>
                  {x}
                  <small>
                    {
                      [
                        "Find fresh fruits and vegetables.",
                        "Discover simple meal ideas.",
                        "Stock up on household favorites.",
                      ][i]
                    }
                  </small>
                </button>
              ),
            )}
          </div>
        )}
        <button onClick={() => go("Marketplace")}>
          Browse marketplace <ArrowRight />
        </button>
      </section>
    </>
  );
}
