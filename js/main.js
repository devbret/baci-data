import { state } from "./state.js";
import { yearSlider } from "./dom.js";
import { setYearIndex, bindEvents } from "./controls.js";

async function init() {
  const json = await d3.json("./out/product_space_timeseries.json");

  state.years = json.years;
  state.yearToProducts = new Map(json.data.map((d) => [d.year, d.products]));

  yearSlider.min = 0;
  yearSlider.max = state.years.length - 1;
  yearSlider.value = 0;

  bindEvents();

  setYearIndex(0);
}

init();
