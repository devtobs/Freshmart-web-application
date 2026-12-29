// Preserve numeric array positions used by cart lines and order history.
export function mergeCatalog(data, stores) {
  const shops = data.shops.map((s) => (s.remote ? { ...s, open: false } : s));
  const products = data.products.map((p) =>
    p.remote ? { ...p, stock: 0 } : p,
  );
  for (const { items, ...store } of stores) {
    const existing = shops.find((x) => x.uid === store.uid);
    if (existing?.mine) continue;
    const shop = existing?.id ?? shops.length;
    shops[shop] = { ...store, id: shop, remote: true };
    for (const item of items) {
      const id =
        products.find(
          (p) => p.remote && p.shop === shop && p.index === item.index,
        )?.id ?? products.length;
      products[id] = { ...item, id, shop, remote: true };
    }
  }
  return { ...data, shops, products };
}
