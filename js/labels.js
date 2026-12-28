import { hs6 } from "./format.js";

export function shortLabelFromText(full) {
  if (!full) return "";
  if (full.includes(":")) return full.split(":")[0].trim();
  return full.split(" ")[0].trim();
}

export function productLabel(d) {
  return d?.name || d?.hs6 || (d?.k != null ? hs6(d.k) : "");
}
