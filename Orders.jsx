import React, { useState } from "react";
import {
  ShoppingCart,
  ArrowRight,
  ArrowLeft,
  Truck,
  X,
  Check,
  Store,
} from "lucide-react";
import { money, useApp, Empty, Qty, Steps } from "./common";
function basket(d, x) {
  const lines = d.products
    .filter((p) => p.shop === x.id && d.cart[p.id])
    .map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      qty: d.cart[p.id],
    }));
  return {
    shop: x.id,
    fee: x.fee,
    lines,
    sum: lines.reduce((a, l) => a + l.price * l.qty, 0),
  };
}
function Summary({ o }) {
  return (
    <section className="summary">
      {["Subtotal", "Delivery fee", "Total"].map((x, i) => (
        <div key={x} className="row">
          {x}
          <span className="push">
            {money([o.sum, o.fee, o.sum + o.fee][i])}
          </span>
        </div>
      ))}
    </section>
  );
}
function Lines({ o, edit }) {
  const { d, setQty } = useApp();
  return o.lines.map((l) => {
    const p = d.products[l.id];
    return (
      <div className="line" key={l.id}>
        <img src={p.image || "/bags.svg"} />
        <span>
          {l.name}
          <small>
            {l.qty} × {money(l.price)}
          </small>
          {money(l.price * l.qty)}
        </span>
        {edit && (
          <div className="push">
            <button
              className="push"
              aria-label="Remove"
              onClick={() => setQty(p, 0)}
            >
              <X />
            </button>
            <Qty n={l.qty} change={(v) => setQty(p, v)} max={p.stock} />
          </div>
        )}
      </div>
    );
  });
}
export function Cart() {
  const { d, count, M } = useApp();
  return (
    <>
      <small>VendorCart™</small>
      <h1>
        <ShoppingCart /> Your cart ({count})
      </h1>
      {!count ? (
        <Empty
          label="Your cart is empty"
          copy="Add a few fresh things and they'll show up here."
        />
      ) : (
        d.shops.map((x) => {
          const o = basket(d, x);
          return o.lines.length ? (
            <section className="basket" key={x.id}>
              <h3>{x.name}</h3>
              <Lines o={o} edit />
              <Summary o={o} />
              <button
                disabled={!x.open}
                className="primary"
                onClick={() => M({ id: x.id })}
              >
                {x.open ? "Continue to checkout" : "Store closed"}
                <ArrowRight />
              </button>
            </section>
          ) : null;
        })
      )}
    </>
  );
}
export function Checkout() {
  const { d, save, M, modal, go, T } = useApp(),
    x = d.shops[modal.id],
    o = basket(d, x);
  const [step, S] = useState(0),
    [pickup, P] = useState(false),
    [slot, L] = useState(0),
    [address, A] = useState(0),
    [edit, E] = useState(null),
    [method, Y] = useState(0),
    [error, H] = useState("");
  const slots = [
    "Today · 6:00 PM – 7:00 PM",
    "Today · 7:00 PM – 8:00 PM",
    "Tomorrow · 9:00 AM – 10:00 AM",
    "Tomorrow · 12:00 PM – 1:00 PM",
    "Tomorrow · 5:00 PM – 6:00 PM · Full",
  ];
  if (pickup) o.fee = 0;
  const location = pickup ? "Pickup at " + x.name : d.addresses[address],
    methods = ["Debit / Credit Card", "Bank Transfer", "USSD", "OPay"];
  function pay() {
    const prefix =
      "FM-" +
      x.name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
    let sequence = 1001;
    while (d.orders.some((a) => a.code === prefix + sequence)) sequence++;
    const code = prefix + sequence,
      date = new Date();
    date.setDate(date.getDate() + (slot > 1 ? 1 : 0));
    const eta =
      date.toLocaleDateString("en-GB", { month: "short", day: "numeric" }) +
      " · " +
      slots[slot].split(" · ")[1];
    const record = {
      ...o,
      code,
      eta,
      location,
      status: 0,
      method: methods[method],
      date: new Date().toLocaleDateString(),
    };
    if (
      save({
        orders: [record, ...d.orders],
        products: d.products.map((p) =>
          p.shop === x.id ? { ...p, stock: p.stock - (d.cart[p.id] || 0) } : p,
        ),
        cart: Object.fromEntries(
          Object.entries(d.cart).filter(([id]) => d.products[id].shop !== x.id),
        ),
      })
    ) {
      go("Home");
      T("Order confirmed! " + code + " · " + x.name + " · ETA " + eta);
    } else
      H("Order not placed. No money was taken. Free up storage and try again.");
  }
  return (
    <div className="checkout">
      <button
        className="back"
        aria-label="Previous step"
        onClick={() => (step ? S(step - 1) : M("cart"))}
      >
        <ArrowLeft />
      </button>
      <Steps index={step} names={["Delivery", "Review", "Payment"]} />
      <h2>{["Delivery details", "Order review", "Payment"][step]}</h2>
      <p>
        {
          [
            "Where should we deliver your order?",
            "Review your items before paying.",
            "Choose how you’d like to pay. Demo only, no real charge.",
          ][step]
        }
      </p>
      {step === 0 ? (
        <>
          <section className="outline">
            Choose delivery options
            <div className="pair modes">
              {["Delivery", "Store pickup"].map((name, i) => (
                <button
                  key={name}
                  aria-pressed={pickup === !!i}
                  onClick={() => {
                    P(!!i);
                    E(null);
                  }}
                >
                  {i ? <Store /> : <Truck />}
                  {name}
                </button>
              ))}
            </div>
          </section>
          {!pickup && (
            <>
              <div className="row">
                Delivery address
                <button
                  className="green push"
                  onClick={() => E(d.addresses.length)}
                >
                  + Add new address
                </button>
              </div>
              {d.addresses.map((a, i) => (
                <div key={i} className="row outline">
                  <input
                    type="radio"
                    aria-label={a}
                    checked={i === address}
                    onChange={() => A(i)}
                  />
                  <span>
                    {["Home", "Work"][i] || "Address " + (i + 1)}
                    <small>{a}</small>
                  </span>
                  <button className="push" onClick={() => E(i)}>
                    Edit
                  </button>
                </div>
              ))}
              {edit !== null && (
                <form
                  key={edit}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const addresses = [...d.addresses];
                    addresses[edit] = e.target.elements.street.value;
                    if (save({ addresses })) {
                      A(edit);
                      E(null);
                    }
                  }}
                >
                  <label>
                    Street address
                    <input
                      required
                      name="street"
                      defaultValue={d.addresses[edit]}
                    />
                  </label>
                  <button className="primary">Save address</button>
                </form>
              )}
            </>
          )}
          <p>{pickup ? "Pickup" : "Delivery"} slot</p>
          <div className="trio">
            {slots.map((x, i) => (
              <button
                key={x}
                disabled={i === 4}
                aria-pressed={slot === i}
                onClick={() => L(i)}
              >
                {x}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          {step === 1 ? (
            <>
              <article className="active">
                {x.name} · {location}
              </article>
              <Lines o={o} />
              <p>{slots[slot]}</p>
            </>
          ) : (
            <>
              {methods.map((x, i) => (
                <button
                  key={x}
                  className="choice"
                  aria-pressed={method === i}
                  onClick={() => Y(i)}
                >
                  {method === i ? "◉" : "○"}　{x}
                </button>
              ))}
              {!method ? (
                <article>
                  Card information · test card
                  <label>
                    <input readOnly value="•••• •••• •••• 4242" />
                  </label>
                  <div className="pair">
                    <input readOnly value="12/30" />
                    <input readOnly value="•••" />
                  </div>
                  <label>
                    Cardholder name
                    <input readOnly value={d.name} />
                  </label>
                </article>
              ) : (
                <article>{methods[method]} will be simulated.</article>
              )}
            </>
          )}
          <Summary o={o} />
        </>
      )}
      {error}
      <footer className="row">
        <div>
          <small>Total</small>
          {money(o.sum + o.fee)}
        </div>
        <button
          className="primary push"
          disabled={edit !== null}
          onClick={() => (step < 2 ? S(step + 1) : pay())}
        >
          {
            [
              "Continue to order review",
              "Continue to payment",
              "Pay " + money(o.sum + o.fee),
            ][step]
          }
          <ArrowRight />
        </button>
      </footer>
    </div>
  );
}
export function Orders({ recent = false }) {
  const { d, save, go, shop, vendor, page } = useApp(),
    [filter, F] = useState(0);
  const all = d.orders.filter((o) => !vendor || o.shop === shop.id),
    sets = [
      all,
      all.filter((o) => o.status < 3),
      all.filter((o) => o.status === 3),
      all.filter((o) => o.status === 4),
    ];
  return (
    <>
      {!recent && (
        <>
          <small>ORDER HISTORY</small>
          <h1>
            {page}
            <Truck />
            {!vendor && (
              <button
                className="push outline"
                onClick={() => go("Marketplace")}
              >
                Continue shopping <ArrowRight />
              </button>
            )}
          </h1>
        </>
      )}
      {!all.length ? (
        <article>
          Recent orders
          <Empty
            label="No orders yet"
            copy="New orders will appear here after checkout."
            action={vendor ? "View catalog" : "Start shopping"}
            fn={() => (vendor ? go("Catalog", shop.id) : go("Marketplace"))}
          />
        </article>
      ) : (
        <>
          {!recent && (
            <>
              <div className="trio">
                {["Total orders", "Active deliveries", "Delivered"].map(
                  (x, i) => (
                    <article key={x}>
                      {x}
                      <h2>{sets[i].length}</h2>
                    </article>
                  ),
                )}
              </div>
              <div className="filters">
                {["All orders", "Active", "Delivered", "Cancelled"].map(
                  (x, i) => (
                    <button
                      key={x}
                      className={filter === i ? "active" : ""}
                      onClick={() => F(i)}
                    >
                      {x}
                    </button>
                  ),
                )}
              </div>
            </>
          )}
          {!sets[filter].length && <p>No orders in this group.</p>}
          {sets[filter].slice(0, recent ? 3 : undefined).map((o, i) => (
            <details key={o.code} open={!recent && !i}>
              <summary className="row">
                <img
                  className="avatar"
                  src={d.products[o.lines[0].id].image || "/bags.svg"}
                />
                <div>
                  {o.lines[0].name}
                  <small className="green">{o.code}</small>
                  <small>
                    {o.date} · {money(o.sum + o.fee)}
                  </small>
                </div>
                <i className="push">
                  {
                    ["New", "Accepted", "Packed", "Delivered", "Cancelled"][
                      o.status
                    ]
                  }
                </i>
              </summary>
              {o.status < 4 && (
                <Steps
                  names={[
                    "Order placed",
                    "Order confirmed",
                    "Order packed",
                    "Delivered",
                  ]}
                  index={o.status + 1}
                />
              )}
              <article>
                Sold by {d.shops[o.shop].name}
                <p>{o.location}</p>
                {o.status < 4 && "ETA " + o.eta}
              </article>
              ITEMS IN THIS ORDER
              <Lines o={o} />
              {vendor && o.status < 3 && (
                <button
                  className="primary"
                  onClick={() =>
                    save({
                      orders: d.orders.map((a) =>
                        a === o ? { ...o, status: o.status + 1 } : a,
                      ),
                    })
                  }
                >
                  Mark as {["Accepted", "Packed", "Fulfilled"][o.status]}
                </button>
              )}
              {!vendor && !o.status && (
                <button
                  className="outline"
                  onClick={() =>
                    save({
                      orders: d.orders.map((a) =>
                        a === o ? { ...o, status: 4 } : a,
                      ),
                      products: d.products.map((p) => ({
                        ...p,
                        stock:
                          p.stock +
                          (o.lines.find((l) => l.id === p.id)?.qty || 0),
                      })),
                    })
                  }
                >
                  Cancel order
                </button>
              )}
            </details>
          ))}
        </>
      )}
    </>
  );
}
