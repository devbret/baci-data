import { fmt, fmtInt, hs6 } from "./format.js";

const tooltip = d3
  .select("body")
  .append("div")
  .attr("id", "tooltip")
  .style("position", "fixed")
  .style("pointer-events", "none")
  .style("opacity", 0)
  .style("background", "rgba(17, 24, 39, 0.92)")
  .style("color", "white")
  .style("padding", "10px 12px")
  .style("border-radius", "10px")
  .style("font-size", "12px")
  .style("line-height", "1.25")
  .style("box-shadow", "0 10px 30px rgba(0,0,0,0.25)");

function positionTooltip(event) {
  const pad = 14;
  const xPos = Math.min(window.innerWidth - 260, event.clientX + pad);
  const yPos = Math.min(window.innerHeight - 140, event.clientY + pad);
  tooltip.style("left", `${xPos}px`).style("top", `${yPos}px`);
}

export function showTooltip(event, d) {
  const q = d.q != null && !Number.isNaN(d.q) ? `${fmtInt(d.q)} tons` : "n/a";
  tooltip.style("opacity", 1).html(
    `<div style="font-weight:700; font-size:13px; margin-bottom:6px;">
         ${d.name || "Unknown product"}
       </div>
       <div style="opacity:0.9;">HS6: <span style="font-weight:600">${d.hs6 || hs6(d.k)}</span></div>
       <div style="opacity:0.9;">Value: <span style="font-weight:600">${fmt(d.v)}</span> (thousand USD)</div>
       <div style="opacity:0.9;">Quantity: <span style="font-weight:600">${q}</span></div>`,
  );

  positionTooltip(event);
}

export function moveTooltip(event) {
  positionTooltip(event);
}

export function hideTooltip() {
  tooltip.style("opacity", 0);
}
