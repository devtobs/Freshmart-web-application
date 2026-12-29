import React, { useContext, createContext } from "react";
import {
  ShoppingBag,
  Check,
  Plus,
  Minus,
  Store,
  ArrowRight,
} from "lucide-react";
export const Context = createContext(null),
  useApp = () => useContext(Context);
export const money = (n) => "₦" + n.toLocaleString("en-NG"),
  pic = (id) => window.photos?.[id] ?? "/" + id + ".jpg",
  cats = [
    "Groceries",
    "Electronics",
    "Fashion",
    "Home & Living",
    "Beauty",
    "Health & wellness",
    "Other",
  ];
export const shops = ["Cool wears", "TechHub", "Green Fields Farm"].map(
  (name, id) => ({
    name,
    id,
    category: cats[2 - id],
    color: ["#ebeafc", "#500561", "#075632"][id],
    fee: [900, 750, 500][id],
    cover: pic([5709661, 264636, 2733918][id]),
    open: true,
  }),
);
export const products = [
  [
    "Organic Tomatoes",
    2,
    500,
    533280,
    "Juicy, organic tomatoes grown without pesticides.",
    "kg",
  ],
  [
    "Wireless Earbuds",
    1,
    2000,
    3825517,
    "Sleek, noise-cancelling earbuds with all-day battery life.",
    "pair",
  ],
  [
    "Nice T-shirt",
    0,
    500,
    3735641,
    "A lightweight cotton tee with a relaxed fit.",
    "piece",
  ],
  [
    "Studio headphones",
    1,
    48000,
    "1505740420928-5e560c06d30e",
    "Over-ear comfort and balanced sound.",
  ],
  [
    "Air Max sneakers",
    0,
    62500,
    "1542291026-7eec264c27ff",
    "Lightweight cushioning for everyday wear.",
  ],
  [
    "Seasonal fruit box",
    2,
    12500,
    "1619566636858-adf3ef46400b",
    "A selection of ripe seasonal fruit.",
  ],
  [
    "Classic watch",
    0,
    35500,
    "1523275335684-37898b6baf30",
    "Minimal dial with a leather strap.",
  ],
  [
    "Fresh vegetables",
    2,
    1700,
    1656663,
    "A market mix of fresh seasonal greens.",
  ],
].map(([name, shop, price, img, description, unit = "item"], id) => ({
  name,
  shop,
  price,
  image: pic(img),
  description,
  unit,
  id,
  stock: 4,
}));
export function Brand() {
  return (
    <div className="brand">
      <ShoppingBag />
      <span>
        Fresh<i>mart</i>
      </span>
    </div>
  );
}
export function Steps({ names, index }) {
  return (
    <div className="steps">
      {names.map((x, i) => (
        <span key={x} className={index >= i ? "green" : ""}>
          <b>{i < index ? <Check /> : i + 1}</b>
          {x}
        </span>
      ))}
    </div>
  );
}
export function Qty({ n, change, max }) {
  return (
    <div className="qty">
      <button aria-label="Decrease" disabled={!n} onClick={() => change(n - 1)}>
        <Minus />
      </button>
      {n}
      <button
        aria-label="Increase"
        disabled={n >= max}
        onClick={() => change(n + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
export function Empty({ label, copy, action = "Continue shopping", fn }) {
  const { go } = useApp();
  return (
    <div className="empty">
      <Store />
      <h3>{label}</h3>
      <p>{copy}</p>
      <button className="primary" onClick={fn || (() => go("Marketplace"))}>
        {action}
        <ArrowRight />
      </button>
    </div>
  );
}
