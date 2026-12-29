import { get, put, list } from "@vercel/blob";
const prefix = "freshmart-v1/";
const validText = (x) => typeof x === "string" && x.trim() && x.length <= 150;
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const key = process.env.CATALOG_PUBLISH_KEY;
  if (!key || !process.env.BLOB_READ_WRITE_TOKEN)
    return res
      .status(503)
      .json({ error: "Shared catalog storage is not connected." });
  try {
    if (req.method === "GET") {
      const { blobs } = await list({ prefix, limit: 50 });
      const stores = await Promise.all(
        blobs.map(async ({ pathname }) => {
          const file = await get(pathname, {
            access: "private",
            useCache: false,
          });
          if (!file) return null;
          return new Response(file.stream).json();
        }),
      );
      return res.json(stores.filter(Boolean));
    }
    if (req.method !== "POST") return res.status(405).end();
    if (req.headers.authorization !== "Bearer " + key)
      return res.status(403).json({ error: "Check the publishing key." });
    const { uid, name, category, open, color, fee, items } = req.body || {};
    const amount = (x) => Number.isSafeInteger(x) && x >= 0;
    if (
      !/^[a-f0-9-]{36}$/.test(uid) ||
      !validText(name) ||
      !validText(category) ||
      !amount(fee) ||
      !/^#[0-9a-f]{6}$/i.test(color) ||
      !Array.isArray(items) ||
      !items.every(
        (p) =>
          amount(p.index) &&
          validText(p.name) &&
          validText(p.category) &&
          amount(p.price) &&
          p.price &&
          amount(p.stock) &&
          (!p.image ||
            /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(
              p.image,
            )),
      )
    )
      return res
        .status(400)
        .json({ error: "Check names, prices and images in this catalog." });
    const body = JSON.stringify({
      uid,
      name,
      category,
      color,
      fee,
      open: !!open,
      items: items.map(({ index, name, category, price, stock, image }) => ({
        index,
        name,
        category,
        price,
        stock,
        image,
      })),
    });
    await put(prefix + uid + ".json", body, {
      access: "private",
      allowOverwrite: true,
      contentType: "application/json",
    });
    return res.json({ ok: true });
  } catch {
    return res
      .status(502)
      .json({ error: "Catalog storage unavailable. Try again later." });
  }
}
