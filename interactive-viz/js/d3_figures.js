// Radial pie chart

totalBudget = [{ name: "total", value: 125 }];

budgetData = [
  { name: "other_taxes", value: 89 },
  { name: "property_taxes", value: 36 },
];

// set the dimensions and margins of the graph
const margin = { top: 30, right: 30, bottom: 45, left: 50 },
  width = 600 - margin.left - margin.right,
  height = 400 - margin.top - margin.bottom;

// const svg = d3
//   .select("#faiz-viz")
//   .append("svg")
//   .attr("width", width)
//   .attr("height", height);

// const g = svg
//   .append("g")
//   .attr("transform", "translate(" + width / 2 + "," + height / 2 + ")");

const outerRadius = height / 2 - 10;
const innerRadius = outerRadius * 0.75;
const tau = 2 * Math.PI;
const color = d3.scaleOrdinal(d3.schemeObservable10);

const arc = d3
  .arc()
  .innerRadius(innerRadius)
  .outerRadius(outerRadius)
  .startAngle(0);

// const foreground = g
//   .append("path")
//   .datum({ endAngle: 0.72 * tau })
//   .style("fill", "orange")
//   .attr("d", arc);

// foreground
//   .transition()
//   .style("fill", "red")
//   .duration(800)
//   .attrTween("d", arcTween(tau));

function arcTween(newAngle) {
  return function (d) {
    const interpolate = d3.interpolate(d.endAngle, newAngle);
    return function (t) {
      d.endAngle = interpolate(t);
      return arc(d);
    };
  };
}

function budgetChart() {
  const svg = d3
    .select("#faiz-viz")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom);

  // svg
  //   .append("text")
  //   .attr("x", (width + margin.left + margin.right) / 2)
  //   .attr("y", margin.top / 2)
  //   .attr("text-anchor", "middle")
  //   .style("font-size", "18px")
  //   .style("font-weight", "bold")
  //   .text("Budget");

  const g = svg
    .append("g")
    .attr("transform", "translate(" + width / 1.8 + "," + height / 1.6 + ")");

  const backgroud = g
    .append("path")
    .attr("id", "arcTooltip")
    .datum({ startAngle: 0, endAngle: 0 })
    .style("fill", "#66c2a5")
    .attr("d", arc);

  backgroud.transition().duration(1000).attrTween("d", arcTween(tau));

  const label = g
    .append("text")
    .attr("text-anchor", "middle")
    .attr("dy", "0.35em")
    .style("font-size", "24px")
    .style("fill", "white")
    .text("$125 Billion");

  var tooltip = d3
    .select("#faiz-viz")
    .append("div")
    .style("position", "absolute")
    .style("visibility", "hidden")
    .text("Budget for 2027: $125 Billion")
    .style("font-size", "1.2rem");

  d3.select("#arcTooltip")
    .on("mouseover", () => tooltip.style("visibility", "visible"))
    .on("mousemove", () =>
      tooltip
        .style("top", event.offsetY - 30 + "px")
        .style("left", event.offsetX + 10 + "px"),
    )
    .on("mouseout", () => tooltip.style("visibility", "hidden"));
}

function propOtherChart() {}

function propertiesByClass() {
  // copy pasting json for now - due to cors error
  data = [
    { base_class: 4, count: 130172 },
    { base_class: 1, count: 705880 },
    { base_class: 2, count: 325700 },
    { base_class: 3, count: 380 },
  ];

  console.log(data);

  // sorting our data
  data.sort(function (a, b) {
    return a.base_class - b.base_class;
  });

  const svg = d3
    .select("#faiz-viz")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom);

  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  barWidth = width / data.length;

  xScale = d3
    .scaleBand()
    .range([0, width])
    .domain(
      data.map(function (d) {
        return d.base_class;
      }),
    )
    .padding(0.2);

  g.append("g")
    .attr("transform", "translate(0," + height + ")")
    .transition()
    .duration(900)
    .call(d3.axisBottom(xScale))
    .selectAll("text")
    .style("text-anchor", "middle");

  yScale = d3.scaleLinear([0, 750000], [height, 0]);
  g.append("g").transition().duration(900).call(d3.axisLeft(yScale));

  var Tooltip = d3
    .select("#faiz-viz")
    .append("div")
    .style("opacity", 0)
    .attr("class", "tooltip")
    .style("position", "absolute")
    .style("background-color", "black")
    .style("pointer-events", "none")
    .style("border", "solid")
    .style("font-size", "1rem")
    .style("border-width", "2px")
    .style("border-radius", "5px")
    .style("padding", "5px");

  var mouseover = function (d) {
    Tooltip.style("opacity", 1);
    d3.select(this).style("stroke", "black").style("opacity", 1);
  };
  var mousemove = function (event, d) {
    Tooltip.html("Class: " + d.base_class + "<br> Count: " + d.count)
      .style("left", d3.pointer(event)[0] + 70 + "px")
      .style("top", d3.pointer(event)[1] + "px");
  };
  var mouseleave = function (d) {
    Tooltip.style("opacity", 0);
    d3.select(this).style("stroke", "none").style("opacity", 0.8);
  };

  g.append("text")
    .attr("class", "x label")
    .attr("text-anchor", "end")
    .style("fill", "white")
    .attr("x", width / 1.8)
    .attr("y", height + 45)
    .text("Class");

  g.selectAll("rect")
    .data(data)
    .join("rect")
    .attr("x", (d) => xScale(d.base_class))
    .attr("y", (d) => yScale(d.count))
    .attr("width", xScale.bandwidth())
    .on("mouseover", mouseover)
    .on("mousemove", mousemove)
    .on("mouseleave", mouseleave)
    .transition()
    .delay((d, i) => {
      return i * 300;
    })
    .duration(900)
    .attr("height", (d, i) => {
      return height - yScale(d.count);
    })
    .style("fill", "orange");
}
