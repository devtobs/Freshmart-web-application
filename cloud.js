import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const db = url && key ? createClient(url, key) : null;

export async function catalog(signal) {
  const { data, error } = await db
    .from("stores")
    .select(
      "uid,name,category,color,logo,tagline,fee,open,items:products(index,name,category,price,stock,image)",
    )
    .abortSignal(signal);
  if (error) throw error;
  return data;
}
export async function account(user, initial) {
  const { data, error } = await db
    .from("profiles")
    .select()
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (data) return data;
  const p = user.user_metadata.freshmart;
  const profile = {
    ...initial,
    name: p?.name || user.email,
    role: p?.role ?? 1,
    phone: p?.phone,
    interests: p?.interests || [],
    area: p?.city || "",
    addresses: p?.street ? [p.street + ", " + p.city] : [],
  };
  const result = await db
    .from("profiles")
    .insert({ id: user.id, data: profile })
    .select()
    .single();
  if (result.error) throw result.error;
  return result.data;
}
export function writer(row) {
  let queue = Promise.resolve();
  return (state) => {
    const data = {
      ...state,
      products: state.products.map((p) =>
        p.remote ? { ...p, image: null } : p,
      ),
    };
    queue = queue.then(async () => {
      const result = await db
        .from("profiles")
        .update({ data })
        .eq("id", row.id)
        .eq("version", row.version)
        .select("version")
        .single();
      if (result.error) throw result.error;
      row.version = result.data.version;
    });
    return queue;
  };
}
