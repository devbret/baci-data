export const state = {
  years: [],
  yearIndex: 0,
  yearToProducts: new Map(),
};

export function getTopNForYear(year, topN) {
  const products = state.yearToProducts.get(year) ?? [];
  const sorted = products.slice().sort((a, b) => d3.descending(a.v, b.v));
  return sorted.slice(0, topN);
}
