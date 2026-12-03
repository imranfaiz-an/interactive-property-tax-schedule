// Helper Functions ------------------------------------------

function createSVG() {
  // function that creates an svg element that we build upon for our viz
  return d3
    .select("#faiz-viz")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom);
}

function removeSVG() {
  // removes an already existing svg element and returns a fresh empty svg element
  d3.select("#faiz-viz > svg").remove();
  return createSVG();
}

function checkForSVG() {
  // function that creates a new svg element if there isn't one already and
  let svg = d3.select("#faiz-viz > svg");
  return svg.empty() ? createSVG() : removeSVG();
}

function createTooltip() {
  return d3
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
}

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

// Radial pie chart
totalBudget = [{ name: "Total Budget 2027", value: 125 }];

budgetData = [
  { name: "Other Revenue", value: 89 },
  { name: "Property Taxes", value: 36 },
];

// set the dimensions and margins of the graph---------------------------------
const margin = { top: 50, right: 50, bottom: 50, left: 50 },
  width = 600 - margin.left - margin.right,
  height = 400 - margin.top - margin.bottom;
widthWithMargin = width + margin.right + margin.left;
heightWithMargin = height + margin.top + margin.bottom;

const outerRadius = height / 2 - 10;
const innerRadius = outerRadius * 0.75;
const tau = 2 * Math.PI;
const color = d3.scaleOrdinal(d3.schemeObservable10);

// const arc = d3
//   .arc()
//   .innerRadius(innerRadius)
//   .outerRadius(outerRadius)
//   .startAngle(0);

const pie = d3.pie();
const arcData = pie(totalBudget.map((d) => d.value));
console.log(arcData);
const colorScale = d3.scaleOrdinal(
  d3.schemeTableau10.slice(0, totalBudget.length),
);

const arc = d3
  .arc()
  .startAngle((d) => d.startAngle)
  .endAngle((d) => d.endAngle)
  .innerRadius(innerRadius)
  .outerRadius(outerRadius);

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
  let svg = checkForSVG();
  svg = svg
    .append("g")
    .attr(
      "transform",
      "translate(" + widthWithMargin / 2 + "," + heightWithMargin / 2 + ")",
    ); //we need to center the chart around origin

  const background = svg
    .append("g")
    .selectAll("g")
    .data(arcData)
    .join("g")
    .call((g) =>
      g
        .append("path")
        .attr("fill", (d, i) => colorScale(i))
        .attr("stroke", "none")
        .attr("d", arc),
    )
    .each(function (d, i) {
      const [x, y] = arc.centroid(d);
      d3.select(this)
        .append("text")
        .attr("x", (d) => x)
        .attr("y", (d) => y)
        .attr("fill", "white")
        .attr("text-anchor", "middle")
        .attr("dy", "0.33rem")
        .text(totalBudget[i].name);
    });

  // const backgroud = svg
  //   .append("path")
  //   .attr("id", "arcTooltip")
  //   .datum({ startAngle: 0, endAngle: 0 })
  //   .style("fill", "#66c2a5")
  //   .attr("d", arc);

  background.transition().duration(1000).attrTween("d", arcTween(tau));

  // svg
  //   .append("text")
  //   .attr("text-anchor", "middle")
  //   .attr("dy", "0.35em")
  //   .style("font-size", "24px")
  //   .style("fill", "white")
  //   .text("$125 Billion");

  // var tooltip = d3
  //   .select("#faiz-viz")
  //   .append("div")
  //   .style("position", "absolute")
  //   .style("visibility", "hidden")
  //   .text("Budget for 2027: $125 Billion")
  //   .style("font-size", "1.2rem");

  // d3.select("#arcTooltip")
  //   .on("mouseover", () => tooltip.style("visibility", "visible"))
  //   .on("mousemove", () =>
  //     tooltip
  //       .style("top", event.offsetY - 30 + "px")
  //       .style("left", event.offsetX + 10 + "px"),
  //   )
  //   .on("mouseout", () => tooltip.style("visibility", "hidden"));
}

function propOtherChart() {}

function propertiesByClass() {
  let svg = checkForSVG();
  svg = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // createSVG();
  // copy pasting json for now - due to cors error
  data = [
    { base_class: 4, count: 130172 },
    { base_class: 1, count: 705880 },
    { base_class: 2, count: 325700 },
    { base_class: 3, count: 380 },
  ];

  // data = await d3.json("../../data/cleaned/class_counts_27.json")
  console.log(data);

  // sorting our data
  data.sort(function (a, b) {
    return a.base_class - b.base_class;
  });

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

  svg
    .append("g")
    .attr("transform", "translate(0," + height + ")")
    .transition()
    .duration(900)
    .call(d3.axisBottom(xScale))
    .selectAll("text")
    .style("text-anchor", "middle");

  yScale = d3.scaleLinear([0, 750000], [height, 0]);
  svg.append("g").transition().duration(900).call(d3.axisLeft(yScale));

  svg
    .append("text")
    .attr("class", "x label")
    .attr("text-anchor", "end")
    .style("fill", "white")
    .attr("x", width / 1.8)
    .attr("y", height + 45)
    .text("Class");

  Tooltip = createTooltip();

  svg
    .selectAll("rect")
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
