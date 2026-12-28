import { fmt, hs6 } from "./format.js";
import { shortLabelFromText, productLabel } from "./labels.js";
import { state, getTopNForYear } from "./state.js";
import { wrapText } from "./wrapText.js";
import { showTooltip, moveTooltip, hideTooltip } from "./tooltip.js";
import { svg, yearSlider, yearLabel, topNInput } from "./dom.js";

const margin = { top: 40, right: 80, bottom: 60, left: 420 };
let innerW = svg.node().clientWidth - margin.left - margin.right;
let innerH = svg.node().clientHeight - margin.top - margin.bottom;

const g = svg
  .append("g")
  .attr("transform", `translate(${margin.left},${margin.top})`);

const x = d3.scaleLinear().range([0, innerW]);
const y = d3.scaleBand().range([0, innerH]).padding(0.15);

const color = d3
  .scaleSequential()
  .interpolator(d3.interpolateRgbBasis(["#fbcfe8", "#fb7185", "#f59e0b"]));

const xAxisG = g.append("g").attr("class", "axis x-axis");
const yAxisG = g.append("g").attr("class", "axis y-axis");

const gridG = g.append("g").attr("class", "grid");
const barsG = g.append("g").attr("class", "bars");
const valuesG = g.append("g").attr("class", "values");

const watermark = g
  .append("text")
  .attr("class", "year-watermark")
  .attr("text-anchor", "end");

export function render(year) {
  const topN = Math.max(1, +topNInput.value || 30);
  const data = getTopNForYear(year, topN);

  const maxV = d3.max(data, (d) => d.v) ?? 0;
  x.domain([0, maxV * 1.06]);

  color.domain([0, maxV]);

  y.domain(data.map((d) => d.k));

  const labelByK = new Map(
    data.map((d) => [d.k, shortLabelFromText(productLabel(d)) || hs6(d.k)]),
  );

  xAxisG
    .attr("transform", `translate(0,${innerH})`)
    .transition()
    .duration(500)
    .call(
      d3
        .axisBottom(x)
        .ticks(8)
        .tickFormat((d) => `${d3.format(",.0f")(d)}k`),
    );

  yAxisG
    .transition()
    .duration(500)
    .call(
      d3.axisLeft(y).tickFormat((k) => {
        const kk = +k;
        return labelByK.get(kk) ?? hs6(kk);
      }),
    );

  yAxisG.selectAll(".tick text").call(wrapText, margin.left - 30);

  gridG
    .attr("transform", `translate(0,0)`)
    .transition()
    .duration(500)
    .call(
      d3
        .axisBottom(x)
        .ticks(8)
        .tickSize(innerH)
        .tickFormat(() => ""),
    );

  gridG.selectAll("line").attr("stroke", "rgba(0,0,0,0.08)");
  gridG.selectAll("path").attr("stroke", "none");

  watermark
    .attr("x", innerW - 10)
    .attr("y", innerH - 14)
    .text(year);

  const bars = barsG.selectAll("rect").data(data, (d) => d.k);

  bars
    .enter()
    .append("rect")
    .attr("x", 0)
    .attr("y", (d) => y(d.k))
    .attr("height", y.bandwidth())
    .attr("width", 0)
    .attr("rx", 8)
    .attr("ry", 8)
    .attr("fill", (d) => {
      const base = d3.color(color(d.v));
      base.opacity = 0.95;
      return base.formatRgb();
    })
    .attr("opacity", 0.95)
    .on("mouseenter", showTooltip)
    .on("mousemove", moveTooltip)
    .on("mouseleave", hideTooltip)
    .transition()
    .duration(700)
    .attr("width", (d) => x(d.v));

  bars
    .transition()
    .duration(700)
    .attr("y", (d) => y(d.k))
    .attr("height", y.bandwidth())
    .attr("width", (d) => x(d.v))
    .attr("fill", (d) => {
      const base = d3.color(color(d.v));
      base.opacity = 0.95;
      return base.formatRgb();
    })
    .attr("opacity", 0.95);

  bars
    .exit()
    .transition()
    .duration(350)
    .attr("width", 0)
    .attr("opacity", 0)
    .remove();

  const values = valuesG.selectAll("text.value-label").data(data, (d) => d.k);

  values
    .enter()
    .append("text")
    .attr("class", "value-label")
    .attr("x", (d) => x(d.v) + 8)
    .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
    .attr("text-anchor", "start")
    .attr("opacity", 0)
    .text((d) => fmt(d.v))
    .transition()
    .duration(500)
    .attr("opacity", 1);

  values
    .transition()
    .duration(700)
    .attr("x", (d) => x(d.v) + 8)
    .attr("y", (d) => y(d.k) + y.bandwidth() / 2)
    .text((d) => fmt(d.v))
    .attr("opacity", 0.95);

  values.exit().transition().duration(200).attr("opacity", 0).remove();

  yearLabel.textContent = String(year);
  yearSlider.value = String(state.yearIndex);
}

export function resize() {
  const width = svg.node().clientWidth;
  const height = svg.node().clientHeight;

  innerW = width - margin.left - margin.right;
  innerH = height - margin.top - margin.bottom;

  x.range([0, innerW]);
  y.range([0, innerH]);

  xAxisG.attr("transform", `translate(0,${innerH})`);

  watermark.attr("x", innerW - 10).attr("y", innerH - 14);

  const year = state.years[state.yearIndex];
  if (year != null) render(year);
}
