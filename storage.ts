type Kind = "localStorage" | "sessionStorage";
export function read(key: string, kind: Kind = "localStorage") {
  try {
    return window[kind].getItem(key);
  } catch {
    return null;
  }
}
export function write(
  key: string,
  value: string | null,
  kind: Kind = "localStorage",
) {
  try {
    const storage = window[kind];
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
