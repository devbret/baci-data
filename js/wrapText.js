export function wrapText(textSelection, widthPx) {
  textSelection.each(function () {
    const text = d3.select(this);
    const words = text.text().split(/\s+/).filter(Boolean);
    let line = [];
    let lineNumber = 0;
    const lineHeight = 1.1;
    const yAttr = text.attr("y");
    const dy = parseFloat(text.attr("dy") || 0);

    text.text(null);

    const xAttr = text.attr("x") ?? 0;

    let tspan = text
      .append("tspan")
      .attr("x", xAttr)
      .attr("y", yAttr)
      .attr("dy", `${dy}em`);

    for (let i = 0; i < words.length; i++) {
      line.push(words[i]);
      tspan.text(line.join(" "));
      if (tspan.node().getComputedTextLength() > widthPx && line.length > 1) {
        line.pop();
        tspan.text(line.join(" "));
        line = [words[i]];
        tspan = text
          .append("tspan")
          .attr("x", xAttr)
          .attr("y", yAttr)
          .attr("dy", `${++lineNumber * lineHeight + dy}em`)
          .text(words[i]);
      }
    }
  });
}
