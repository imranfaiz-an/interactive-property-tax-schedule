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
  // function to return a DOM div that can serve as a tooltip for a D3 chart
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
  Tooltip.html("Amount: $" + d.value + " Billion")
    .style("left", d3.pointer(event)[0] + 400 + "px")
    .style("top", d3.pointer(event)[1] + 180 + "px");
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

const outerRadius = height / 2 - 8;
const innerRadius = outerRadius * 1.4;
const tau = 2 * Math.PI;

function arcTween(newAngle) {
  return function (d) {
    const interpolate = d3.interpolate(d.endAngle, newAngle);
    return function (t) {
      d.endAngle = interpolate(t);
      return arc(d);
    };
  };
}

// Main chart functions -------------------------------------------------------

function pieChart(data) {
  // function that return a pie chart for an input data
  const colorScale = d3.scaleOrdinal(
    d3.schemeObservable10.slice(0, data.length),
  );
  const pie = d3.pie();
  const arcData = pie(data.map((d) => d.value));

  const arc = d3
    .arc()
    .startAngle((d) => d.startAngle)
    .endAngle((d) => d.endAngle)
    .innerRadius(innerRadius)
    .outerRadius(outerRadius);

  let svg = checkForSVG();

  svg = svg
    .append("g")
    .attr(
      "transform",
      "translate(" + widthWithMargin / 2 + "," + heightWithMargin / 2 + ")",
    ); //we need to center the chart around origin

  Tooltip = createTooltip();
  svg
    .append("g")
    .selectAll("g")
    .data(arcData)
    .join("g")
    .call((g) =>
      g
        .append("path")
        .attr("fill", (d, i) => colorScale(i))
        .attr("stroke", "none")
        .transition()
        .duration(1000)
        .attrTween("d", function (d) {
          const interpolate = d3.interpolateNumber(d.startAngle, d.endAngle);
          return (t) => arc({ ...d, endAngle: interpolate(t) });
        }),
    )
    .on("mouseover", mouseover)
    .on("mousemove", mousemove)
    .on("mouseleave", mouseleave)

    .each(function (d, i) {
      const [x, y] = arc.centroid(d);
      d3.select(this)
        .append("text")
        .attr("x", (d) => x)
        .attr("y", (d) => y)
        .attr("fill", "white")
        .attr("text-anchor", "middle")
        .style("opacity", "0")
        .attr("dy", "-0.33rem")
        .text((d) => `${data[i].name}: $${data[i].value} Billion`)
        // .text(data[i].value)
        .style("font-size", "1.2rem")
        .style("fill", "yellow")
        .transition()
        .duration(1000)
        .style("opacity", "1");
    });
}

function budgetChart() {
  pieChart(totalBudget);
}

function propOtherTax() {
  pieChart(budgetData);
}

async function loadData(file) {
  const data = await d3.json(file);
  data.sort(function (a, b) {
    //sort our data by class
    return a.base_class - b.base_class;
  });
  return data;
}

async function propertiesByClass() {
  const data = await loadData("class_counts_27.json");
  console.log(data);

  let svg = checkForSVG();
  svg = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // copy pasting json for now - due to cors error
  // data = [
  //   { base_class: 4, count: 130172 },
  //   { base_class: 1, count: 705880 },
  //   { base_class: 2, count: 325700 },
  //   { base_class: 3, count: 380 },
  // ];

  // sorting our data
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
