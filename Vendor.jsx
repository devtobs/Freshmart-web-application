import { db } from "./cloud";
import React, { useState } from "react";
import {
  Plus,
  Check,
  ArrowRight,
  Store,
  Package,
  LoaderCircle,
  CreditCard,
  ShoppingBag,
  Coins,
} from "lucide-react";
import { useApp, cats, Steps, money, Empty } from "./common";
import { Tiles, Card } from "./Shop";
import { Orders } from "./Orders";
function Upload({ label, set, pending }) {
  return (
    <label className="upload">
      {label}
      <input
        type="file"
        accept="image/*"
        onChange={async (e) => {
          const input = e.target;
          input.setCustomValidity("");
          set("");
          const file = e.target.files[0];
          if (!file) return;
          pending?.(true);
          input.disabled = true;
          try {
            const bitmap = await createImageBitmap(file);
            const canvas = document.createElement("canvas");
            const scale = Math.min(
              1,
              900 / Math.max(bitmap.width, bitmap.height),
            );
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            canvas
              .getContext("2d")
              .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            bitmap.close();
            set(canvas.toDataURL("image/webp", 0.82));
          } catch {
            input.setCustomValidity(
              "Choose a readable JPEG, PNG or WebP image.",
            );
          } finally {
            input.disabled = false;
            pending?.(false);
            input.reportValidity();
          }
        }}
      />
    </label>
  );
}
export function Wizard() {
  const { d, save, go, M } = useApp(),
    [step, S] = useState(0),
    [name, N] = useState(""),
    [category, C] = useState(cats[0]),
    [color, B] = useState("#1fc763"),
    [logo, L] = useState(""),
    [tagline, T] = useState(""),
    [items, I] = useState([{}]),
    [id, X] = useState(null);
  const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
  function launch(e) {
    e.preventDefault();
    if (step < 2) return S(step + 1);
    const id = d.shops.length,
      shop = {
        id,
        name: name.trim(),
        color,
        logo,
        tagline,
        category,
        fee: 500,
        open: true,
        mine: true,
        uid: db ? crypto.randomUUID() : undefined,
      };
    const products = items
      .filter((p) => p.name?.trim())
      .map((p, i) => ({
        ...p,
        id: d.products.length + i,
        price: +p.price,
        shop: id,
        stock: 1,
        category,
      }));
    if (
      save({
        shops: [...d.shops, shop],
        products: [...d.products, ...products],
      })
    ) {
      X(id);
      S(3);
      setTimeout(() => S(4), 950);
    }
  }
  return (
    <form onSubmit={launch}>
      <Steps
        names={["Store basics", "Branding", "First products", "Launch"]}
        index={step}
      />
      <h2>
        {
          [
            "Let's build your store",
            "Make it yours",
            "Add your first products",
          ][step]
        }
      </h2>
      {step === 0 && (
        <>
          <p>Takes about 10 minutes. You can change everything later.</p>
          <label>
            Store name
            <input
              required
              pattern=".*\S.*"
              value={name}
              placeholder="Green Fields Farm"
              onChange={(e) => N(e.target.value)}
            />
          </label>
          <small>
            Your store URL · <i>freshmarts.com/{slug || "your-store"}</i>
          </small>
          <label>
            What do you sell?
            <select value={category} onChange={(e) => C(e.target.value)}>
              {cats.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </>
      )}
      {step === 1 && (
        <>
          <p>
            Pick your logo and colors. Shoppers will see this on your
            storefront.
          </p>
          Theme Picker
          <div className="palette">
            {[
              "#1fc763",
              "#9235ef",
              "#ffffff",
              "#e33944",
              "#238eef",
              "#db2363",
            ].map((x, i) => (
              <button type="button" key={x} onClick={() => B(x)}>
                <b style={{ background: x }}>{color === x && <Check />}</b>
                {["Emerald", "Violet", "White", "Crimson", "Ocean", "Rose"][i]}
              </button>
            ))}
            <label>
              <input
                type="color"
                value={color}
                onChange={(e) => B(e.target.value)}
              />
              Custom
            </label>
          </div>
          <div className="row">
            {logo ? (
              <img src={logo} className="avatar" />
            ) : (
              <b style={{ background: color }}>
                {name.slice(0, 2).toUpperCase()}
              </b>
            )}
            <Upload label="Upload logo" set={L} />
          </div>
          <label>
            Tagline
            <textarea
              placeholder="Farm-picked produce delivered across the states"
              value={tagline}
              onChange={(e) => T(e.target.value)}
            />
          </label>
        </>
      )}
      {step === 2 && (
        <>
          <p>Start with 1–3 items. You can add more later from your catalog.</p>
          {items.map((p, i) => (
            <div className="pair" key={i}>
              {["name", "price"].map((k) => (
                <label key={k}>
                  Product {k}
                  <input
                    required={!!(p.name || p.price)}
                    pattern={k === "name" ? ".*\\S.*" : undefined}
                    min="1"
                    type={k === "price" ? "number" : "text"}
                    value={p[k] || ""}
                    onChange={(e) =>
                      I(
                        items.map((a) =>
                          a === p ? { ...p, [k]: e.target.value } : a,
                        ),
                      )
                    }
                  />
                </label>
              ))}
            </div>
          ))}
          {items.length < 3 && (
            <button
              className="green"
              type="button"
              onClick={() => I([...items, {}])}
            >
              + Add another product
            </button>
          )}
          <article>
            Leave blank to launch with a draft catalog. Each starter product
            begins with one unit.
          </article>
        </>
      )}
      {step < 3 ? (
        <footer className="row">
          <button
            type="button"
            className="outline push"
            onClick={() => (step ? S(step - 1) : M(null))}
          >
            {step ? "Back" : "Cancel"}
          </button>
          <button className="primary">
            Continue <ArrowRight />
          </button>
        </footer>
      ) : step === 3 ? (
        <center>
          <LoaderCircle className="spin" />
          <h2>Setting up your store …</h2>
          <p>Creating your storefront and publishing your first products.</p>
        </center>
      ) : (
        <center>
          <Check className="success" />
          <h2>Your store is live!</h2>
          <i>freshmarts.com/{slug}</i>
          <footer>
            <button
              type="button"
              className="outline"
              onClick={() => go("Store Front", id)}
            >
              View live store
            </button>{" "}
            <button
              type="button"
              className="primary"
              onClick={() => go("Dashboard", id)}
            >
              Go to dashboard <ArrowRight />
            </button>
          </footer>
        </center>
      )}
    </form>
  );
}
export function Editor() {
  const [processing, pending] = useState(false);
  const { d, shop, M, save, modal, T, go } = useApp(),
    add = modal === "add",
    [image, I] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (processing) return;
        const data = Object.fromEntries(new FormData(e.target));
        if (
          save(
            add
              ? {
                  products: [
                    ...d.products,
                    {
                      ...data,
                      price: +data.price,
                      stock: +data.stock,
                      id: d.products.length,
                      shop: shop.id,
                      image,
                    },
                  ],
                }
              : {
                  shops: d.shops.map((x) =>
                    x === shop
                      ? {
                          ...x,
                          ...data,
                          fee: +data.fee,
                          logo: image || shop.logo,
                        }
                      : x,
                  ),
                },
          )
        ) {
          M(null);
          if (add) go("Catalog", shop.id);
          T(add ? data.name + " saved to " + shop.name : "Store updated");
        }
      }}
    >
      <h2>{add ? "Add Product" : "Edit storefront"}</h2>
      {Object.entries(
        add
          ? {
              name: "Product name",
              price: "Price (₦)",
              stock: "Stock quantity",
              category: "Category",
            }
          : {
              name: "Store name",
              category: "Category",
              fee: "Delivery fee",
              color: "Accent color",
              tagline: "Tagline",
            },
      ).map(([key, x]) => (
        <label key={key}>
          {x}
          <input
            name={key}
            required={key !== "tagline"}
            type={
              ["price", "stock", "fee"].includes(key)
                ? "number"
                : key === "color"
                  ? "color"
                  : "text"
            }
            min={key === "fee" ? 0 : 1}
            defaultValue={
              add && key === "stock"
                ? 1
                : !add || key === "category"
                  ? shop[key]
                  : ""
            }
          />
        </label>
      ))}
      <Upload
        label={add ? "Product image" : "Upload logo"}
        set={I}
        pending={pending}
      />
      {image && <img className="avatar" src={image} alt="Upload preview" />}
      <footer className="row">
        <button type="button" onClick={() => M(null)}>
          Cancel
        </button>
        <button disabled={processing} className="primary push">
          {processing
            ? "Preparing image…"
            : add
              ? "Save product"
              : "Save changes"}
        </button>
      </footer>
    </form>
  );
}
function Publish({ store, rows }) {
  const { connected, d, save } = useApp();
  const [message, status] = useState("");
  if (db)
    return (
      <p>
        {store.open
          ? "Open stores appear in Marketplace automatically."
          : "Store closed"}
      </p>
    );
  if (!connected)
    return <p>Local preview only. Shared catalog storage is unavailable.</p>;
  return (
    <details>
      <summary>Publish store to Marketplace</summary>
      <p>
        Share this store and its products, including prices, stock and photos,
        with other browsers. Publish again after edits.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const key = e.currentTarget.elements.secret.value;
          const uid = store.uid || crypto.randomUUID();
          if (
            !store.uid &&
            !save({
              shops: d.shops.map((x) => (x === store ? { ...x, uid } : x)),
            })
          )
            return;
          status("Publishing…");
          try {
            const { name, category, open, color, fee } = store;
            const body = JSON.stringify({
              uid,
              name,
              category,
              open,
              color,
              fee,
              items: rows.map(
                ({ id, name, category, price, stock, image }) => ({
                  index: id,
                  name,
                  category,
                  price,
                  stock,
                  image,
                }),
              ),
            });
            const r = await fetch("/api/catalog", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + key,
              },
              body,
            });
            status(
              r.ok
                ? "Store published."
                : r.status === 413
                  ? "Catalog too large. Use smaller photos."
                  : (await r.json()).error,
            );
          } catch {
            status("Could not publish. Please retry.");
          }
        }}
      >
        <label>
          Publishing key
          <input required name="secret" type="password" autoComplete="off" />
        </label>
        <button disabled={message === "Publishing…"} className="primary">
          Publish store
        </button>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}
export function Vendor() {
  const {
    d,
    owned,
    go,
    hub,
    avatar,
    shop: s,
    page,
    first,
    M,
    save,
    query,
  } = useApp();
  if (hub)
    return (
      <>
        <p>MY STORES</p>
        <h1>Manage your shops</h1>
        <article className="profile">
          {avatar}
          <div>
            {d.name}
            <p>Building honest businesses, one shop at a time.</p>
          </div>
        </article>
        <h3>
          Your shops　
          <Store />
        </h3>
        {!owned.length && (
          <p>
            You haven’t created a shop yet. Tap “Create a new shop” to get
            started.
          </p>
        )}
        <Tiles manage list={owned} />
      </>
    );
  const rows = d.products.filter((p) => p.shop === s.id),
    orders = d.orders.filter((o) => o.shop === s.id && o.status === 3),
    total = orders.reduce((sum, o) => sum + o.sum, 0);
  function update(data) {
    save({ shops: d.shops.map((x) => (x === s ? { ...s, ...data } : x)) });
  }
  if (page === "Orders") return <Orders />;
  if (page === "Catalog")
    return (
      <>
        <h1>{s.name} · Catalog</h1>
        <button className="outline" onClick={() => go("Store Front", s.id)}>
          View storefront
        </button>
        <Publish key={s.id} store={s} rows={rows} />
        {!s.open && (
          <p>
            Open your store in Store Builder to show products in Marketplace.
          </p>
        )}
        {!rows.length ? (
          <Empty
            label="No products yet"
            action="Add Product"
            fn={() => M("add")}
          />
        ) : (
          rows
            .slice()
            .reverse()
            .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
            .map((p) => (
              <article className="row" key={p.id}>
                <img
                  className="avatar"
                  alt=""
                  src={p.image || s.logo || "/bags.svg"}
                />
                <span>
                  {p.name} · {money(p.price)} · {p.stock} in stock
                  <small>{s.name}</small>
                </span>
                <button
                  className="outline push"
                  onClick={() =>
                    save({
                      products: d.products.map((x) =>
                        x === p ? { ...p, stock: p.stock + 1 } : x,
                      ),
                    })
                  }
                >
                  + Stock
                </button>
              </article>
            ))
        )}
      </>
    );
  if (["Settings", "Store Builder"].includes(page))
    return (
      <>
        <h1>{page}</h1>
        <article className="storeBanner" style={{ background: s.color }}>
          {s.logo && <img className="avatar" src={s.logo} />}
          <h2>{s.name}</h2>
          {s.tagline}
        </article>
        <button className="primary" onClick={() => M("edit")}>
          Edit storefront
        </button>
        <button onClick={() => update({ open: !s.open })}>
          {s.open ? "Close" : "Open"} shop
        </button>
        <button onClick={() => go("Store Front", s.id)}>View live store</button>
      </>
    );
  return (
    <>
      <p>WELCOME BACK, {first.toUpperCase()}</p>
      <h1>{page === "Dashboard" ? "Store dashboard" : page}</h1>
      <div className="grid stats">
        {[
          "Total revenue",
          "Orders fulfilled",
          "Live products",
          "Available payout",
        ].map((x, i) => {
          const Icon = [Coins, ShoppingBag, Package, CreditCard][i];
          return (
            <article key={x} className="row">
              <Icon />
              <span>
                <small>{x}</small>
                {
                  [
                    money(total),
                    orders.length,
                    rows.filter((p) => p.stock && s.open).length,
                    money(total - (s.paid || 0)),
                  ][i]
                }
              </span>
            </article>
          );
        })}
      </div>
      {page === "Dashboard" && rows.length > 0 && (
        <>
          <h3>{s.name} · Latest products</h3>
          <button className="outline" onClick={() => go("Catalog", s.id)}>
            Manage catalog
          </button>
          <div className="grid">
            {rows
              .slice(-4)
              .reverse()
              .map((p) => (
                <Card key={p.id} p={p} />
              ))}
          </div>
        </>
      )}
      {page === "Payouts" && (
        <button
          disabled={!total || total === s.paid}
          className="primary"
          onClick={() => update({ paid: total })}
        >
          Request demo payout
        </button>
      )}
      <div className="dashboard">
        <div>
          <Orders recent />
        </div>
        <article>
          Quick actions
          {["Add product", "Edit storefront", "Request payout"].map((x, i) => (
            <button
              className="choice"
              key={x}
              onClick={() =>
                i ? go(i === 1 ? "Store Builder" : "Payouts", s.id) : M("add")
              }
            >
              <Plus />
              {x}
            </button>
          ))}
        </article>
      </div>
    </>
  );
}
