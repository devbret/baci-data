export const fmtUSD = d3.format(",.2f");

export const fmt = (vKusd) => `${fmtUSD(vKusd)}k`;

export const fmtInt = d3.format(",.0f");

export function hs6(k) {
  return String(k).padStart(6, "0");
}
