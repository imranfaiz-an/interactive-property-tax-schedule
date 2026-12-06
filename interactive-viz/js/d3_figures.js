chartSource = d3.select(".source");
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
  d3.select("#faiz-viz > .tooltip").remove();
  chartSource.text("");
  return createSVG();
}

function checkForSVG() {
  // function that creates a new svg element if there isn't one already and
  let svg = d3.select("#faiz-viz > svg");
  return svg.empty() ? createSVG() : removeSVG();
}

async function loadData(file) {
  // function to load in the json data need to make charts -> we sort the data
  // by a column in the json before charting
  let data = await d3.json(file);
  data.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  return data;
}

function addChartSource(html) {
  return chartSource
    .html(html)
    .style("opacity", 0)
    .transition()
    .duration(1000)
    .style("opacity", 1);
}
function addLegend(svg, data, colorScale, size, legendX, legendY) {
  // function to add a legend and position it around the svg
  var size = size;
  var legendX = legendX;

  svg
    .selectAll("mydots")
    .data(data)
    .enter()
    .append("rect")
    .attr("x", legendX)
    .attr("y", function (d, i) {
      return legendY + i * (size + 5);
    })
    .attr("width", size)
    .attr("height", size)
    .style("fill", (d) => {
      return colorScale(d);
    });

  svg
    .selectAll("mylabels")
    .data(data)
    .enter()
    .append("text")
    .attr("x", legendX + size * 1.2)
    .attr("y", function (d, i) {
      return legendY + i * (size + 5) + size / 1.5;
    })
    .style("fill", "black")
    .text(function (d) {
      return d;
    })
    .attr("text-anchor", "left")
    .attr("font-size", "0.8rem")
    .style("alignment-baseline", "middle");

  return svg;
}

function createTooltip() {
  // function to return a DOM div that can serve as a tooltip for a D3 chart
  return d3
    .select("#faiz-viz")
    .append("div")
    .attr("class", "tooltip")
    .style("opacity", 0)
    .attr("class", "tooltip")
    .style("position", "fixed")
    .style("background-color", "white")
    .style("pointer-events", "none")
    .style("border", "solid")
    .style("font-size", "1rem")
    .style("border-width", "2px")
    .style("border-radius", "5px")
    .style("padding", "5px");
}

var mouseover = function (d) {
  //only works for donuts because we are selecting a path element
  Tooltip.style("opacity", 1);
  d3.select(this).select("path").style("stroke", "black").style("opacity", 1);
  console.log(d3.select(this));
};
var mouseoverG = function (d) {
  Tooltip.style("opacity", 1);
  d3.select(this).select("circle").style("stroke", "black").style("opacity", 1);
};
var mouseoverR = function (d) {
  Tooltip.style("opacity", 1);
  console.log(d3.select(this));
  d3.select(this).style("stroke", "black").style("opacity", 1);
};

var mousemoveDonut = function (event, d) {
  var format = d3.format("$,.0f");
  Tooltip.html(d.data.id + "<br>Amount: " + format(d.value) + " Billion")
    .style("left", d3.pointer(event)[0] + 400 + "px")
    .style("top", d3.pointer(event)[1] + 180 + "px");
};

var mousemove = function (event, d) {
  var format = d3.format(",d");
  Tooltip.html(d.data.id + "<br>" + "Count: " + format(d.value))
    .style("left", event.pageX / 2 + "px")
    .style("top", event.pageY / 10 + "px");
};

var mousemoveR = function (event, d) {
  var format = d3.format(".0%");
  Tooltip.html("Percent Share: " + format(d.value))
    .style("left", event.pageX / 20 + "px")
    .style("top", event.pageY / 16 + "px");
};

var mouseleave = function (d) {
  Tooltip.style("opacity", 0);
  d3.select(this).select("path").style("stroke", "none").style("opacity", 0.8);
};

var mouseleaveG = function (d) {
  Tooltip.style("opacity", 0);
  d3.select(this)
    .select("circle")
    .style("stroke", "none")
    .style("opacity", 0.9);
};
var mouseleaveR = function (d) {
  Tooltip.style("opacity", 0);
  d3.select(this).style("stroke", "none").style("opacity", 0.9);
};

// Total budget and budget split data comes from this articles and we manually
// declare the data since it is very small ------------------------------------
totalBudget = [{ id: "Total Budget", value: 125 }];

budgetData = [
  { id: "Other Revenue", value: 89 },
  { id: "Property Taxes", value: 36 },
];

// set the dimensions and margins of the graph---------------------------------
const margin = { top: 50, right: 50, bottom: 50, left: 50 },
  width = 600 - margin.left - margin.right,
  height = 400 - margin.top - margin.bottom;
widthWithMargin = width + margin.right + margin.left;
heightWithMargin = height + margin.top + margin.bottom;
const radius = Math.min(width, height) / 2;

const outerRadius = height / 2 - 8;
const innerRadius = outerRadius * 1.4;
const tau = 2 * Math.PI;

// Main chart functions -------------------------------------------------------

function cityHall() {
  // document.querySelector("figure").style.backgroundColor = "black"
  svg = checkForSVG();
  addChartSource("New York City Hall - 2016, Wikimedia Commons");
  svg
    .append("image")
    .transition()
    .duration(10)
    .attr("href", "images/city_hall.jpg")
    .attr("x", 0)
    .attr("y", 0)
    .attr("height", 400)
    .attr("width", 600)
    .attr("preserveAspectRatio", "xMidYMid meet");
}

function pieChart(data, key = "value") {
  // https://observablehq.com/@d3/pie-chart-update => documentation referred

  // function that return a pie chart for an input data that animates from the strating angle
  // to the end angle and has text labels for the fields
  const colorScale = d3.scaleOrdinal(
    d3.schemeObservable10.slice(0, data.length),
  );

  let currentKey = key;
  const pie = d3
    .pie()
    .sort(null)
    .padAngle(1 / radius)
    .value((d) => d[currentKey]);

  const arcData = pie(data);
  const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius);

  let svg = checkForSVG();

  svg = svg
    .append("g")
    .attr(
      "transform",
      "translate(" + widthWithMargin / 2 + "," + heightWithMargin / 2 + ")",
    ); //we need to center the chart around origin

  Tooltip = createTooltip();

  // pie.value((d) => d[currentKey]);
  let group = svg.append("g").selectAll("g").data(arcData).join("g");

  group // for each group we attach the hovering functionality for the tooltip
    // and add text labels -> each path is also animated
    .call((g) =>
      g
        .append("path")
        .attr("fill", (d, i) => colorScale(i))
        .attr("stroke", "none")
        .transition()
        .duration(1200)
        .attrTween("d", function (d) {
          const interpolate = d3.interpolateNumber(d.startAngle, d.endAngle);
          return (t) => arc({ ...d, endAngle: interpolate(t) });
        })
        .each(function (d) {
          this._current = d;
        }),
    )
    .on("mouseover", mouseover)
    .on("mousemove", mousemoveDonut)
    .on("mouseleave", mouseleave);

  legendKeys = data.map((item) => item.id).sort();

  var size = 20;
  var legendX = -50;

  svg
    .selectAll("mydots")
    .data(legendKeys)
    .enter()
    .append("rect")
    // .transition()
    // .duration(1000)
    .attr("x", legendX)
    .attr("y", function (d, i) {
      return -30 + i * (size + 5);
    })
    .attr("width", size)
    .attr("height", size)
    .style("fill", (d) => {
      return colorScale(d);
    });
  svg
    .selectAll("mylabels")
    .data(legendKeys)
    .enter()
    .append("text")
    .attr("x", legendX + size * 1.2)
    .attr("y", function (d, i) {
      return -30 + i * (size + 5) + size / 1.5;
    })
    // .style("opacity", 0)
    .style("fill", "black")
    .text(function (d) {
      return d;
    })
    .attr("text-anchor", "left")
    .style("alignment-baseline", "middle");

  function change(newKey) {
    // function that updates the pie chart to a new angle based on a new key
    currentKey = newKey;
    const newArcData = pie(data);

    group.data(newArcData); //compute new angles
    group.select("path").transition().duration(700).attrTween("d", arcTween);
  }

  function arcTween(d) {
    const i = d3.interpolate(this._current, d);
    this._current = i(0);
    return (t) => arc(i(t));
  }
  return { change };
}

async function barChart(data) {
  // a standard function to create bar charts
  const loadedData = await loadData();
  let svg = checkForSVG(); //clear previous svg and add a new one

  svg = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  barWidth = width / loadedData.length;
}
// call the pieChart function for total budget and budget split data
function budgetChart() {
  pieChart(totalBudget);
  addChartSource(
    "Source: <a href='https://www.rosenbergestis.com/media/blog/nyc-property-tax/new-york-city-property-tax-levy-and-provisional-rates-for-fiscal-year-2027-final-rates-could-still-change'>Rosenberg & Etis, P.C., 2026</a>",
  );
}

function propOtherTax() {
  pieChart(budgetData);
}

async function classMarketValue() {
  data = await loadData("mat.json");
  return pieChart(data, "market_total");
}

async function classAssessedValue() {
  data = await loadData("mat.json");
  chart = pieChart(data, "market_total");
  chart.change("as_actual_total");
}

async function classTransitionalValue() {
  data = await loadData("mat.json");
  chart = pieChart(data, "as_actual_total");
  chart.change("transitional_total");
}

async function propertiesByClass() {
  const data = await loadData("class_counts_27.json");
  console.log(data);

  let svg = checkForSVG();
  svg = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // sorting our data
  barWidth = width / data.length;

  xScale = d3
    .scaleBand()
    .range([0, width])
    .domain(
      data.map(function (d) {
        return d.id;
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
    .attr("x", (d) => xScale(d.id)) //use the scale function to place data on axis
    .attr("y", (d) => yScale(d.value))
    .attr("width", xScale.bandwidth())
    .on("mouseover", mouseover)
    .on("mousemove", mousemove)
    .on("mouseleave", mouseleave)
    .transition()
    .delay((d, i) => {
      //add each bar with a small delay
      return i * 300;
    })
    .duration(900)
    .attr("height", (d, i) => {
      return height - yScale(d.value);
    })
    .style("fill", "orange");
}

// Bubble Chart for Classes
async function bubbleChart() {
  data = await loadData("class_counts_27.json");

  console.log(data);

  // Specify the dimensions of the chart.
  const margin = 1; // to avoid clipping the root circle stroke
  const name = (d) => d.id.split(".").pop(); // "Strings" of "flare.util.Strings"
  const names = (d) => name(d).split(/(?=[A-Z][a-z])/g); // ["Legend", "Item"] of "flare.vis.legend.LegendItems"

  // Specify the number format for values.
  // const format = d3.format(",d");
  const format = d3.format(".0%");

  // Create a categorical color scale.
  const color = d3.scaleOrdinal(d3.schemeObservable10);

  // Create the pack layout.
  const pack = d3
    .pack()
    .size([width + 110, height + 110])
    .padding(10);

  // Compute the hierarchy from the (flat) data; expose the values
  // for each node; lastly apply the pack layout.
  const root = pack(d3.hierarchy({ children: data }).sum((d) => d.value));
  console.log(root);

  // Create the SVG container.
  const svg = checkForSVG();

  // Place each (leaf) node according to the layout’s x and y values.
  const node = svg
    .append("g")
    .selectAll()
    .data(root.leaves())
    .join("g")
    .attr("transform", (d, i) => `translate(${d.x},${d.y})`);

  // Add a title.
  // node.append("title").text((d) => `${d.data.id}\n${format(d.value)}`);
  node.append("title").text("Property Count by Class");

  Tooltip = createTooltip();
  // Add a filled circle.
  node
    .append("circle")
    .transition()
    .duration(750)
    .attr("fill-opacity", 0.8)
    .attr("fill", (d) => color(d.data))
    .attr("r", (d) => d.r + 2);

  node
    .on("mouseover", mouseoverG)
    .on("mousemove", mousemove)
    .on("mouseleave", mouseleaveG);

  // Add a label.
  const text = node.append("text").attr("clip-path", (d) => `circle(${d.r})`);

  // Add a tspan for each CamelCase-separated word.
  text
    .selectAll()
    .data((d) => names(d.data))
    .join("tspan")
    .attr("x", -35)
    .attr("y", (d, i, nodes) => `${i - nodes.length / 2 + 0.35}em`)
    .style("font-size", "1.4rem")
    .text((d) => d);

  // Add a tspan for the node’s value.
  text
    .append("tspan")
    .transition()
    .duration(750)
    .attr("x", -12)
    .attr("y", (d) => `${names(d.data).length / 2 + 0.35}em`)
    .attr("fill-opacity", 0.7)
    .style("font-size", "1.4rem")
    .text((d) => format(d.data.percent));

  // return Object.assign(svg.node(), {scales: {color}});
}

function groupBarChart(barData, subgroup, groupLabel) {
  // function to create grouped bar charts - we need to provide an array of
  // groups and subgroups for our data
  let svg = checkForSVG();

  svg = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  subgroups = subgroup;

  // var groups = d3
  //   .map(barData, function (d) {
  //     return d[group];
  //   })
  //   .keys();

  const colorScale = d3.scaleOrdinal(d3.schemeSet2.slice(0, subgroup.length));

  groups = ["Class 1", "Class 2", "Class 3", "Class 4"];

  // Add X axis
  var x = d3.scaleBand().domain(groups).range([0, width]).padding([0.2]);
  const xAxis = d3.axisBottom(x);
  svg
    .append("g")
    .attr("transform", "translate(0," + height + ")")
    .transition()
    .duration(900)
    .call(xAxis)
    .call((g) =>
      g
        .selectAll(".tick text")
        .attr("font-size", "1rem")
        .attr("font-family", "Times")
        .attr("font-weight", "bold")
        .attr("fill", "#333"),
    );

  // Add tooltip

  Tooltip = createTooltip();
  // Add Y axis
  var y = d3.scaleLinear().domain([0, 0.6]).range([height, 0]);
  const yAxis = d3.axisLeft(y).tickFormat(d3.format(".0%"));
  svg
    .append("g")
    .transition()
    .duration(900)
    .call(yAxis)
    .call((g) => g.selectAll(".tick text").attr("font-size", "0.7rem"));

  // Another scale for subgroup position?
  var xSubgroup = d3
    .scaleBand()
    .domain(subgroups)
    .range([0, x.bandwidth()])
    .padding([0.05]);

  // Show the bars
  svg
    .append("g")
    .selectAll("g")
    // Enter in data = loop group per group
    .data(barData)
    .enter()
    .append("g")
    .attr("transform", function (d) {
      return "translate(" + x(d.id) + ",0)";
    })
    .selectAll("rect")
    .data(function (d) {
      return subgroups.map(function (key) {
        return { key: key, value: d[key] };
      });
    })
    .enter()
    .append("rect")
    .attr("x", function (d) {
      return xSubgroup(d.key);
    })
    .attr("y", function (d) {
      return height; // - 0.5;
    }) //setting the y first so we can animate the bar grwoing up
    .attr("width", xSubgroup.bandwidth())
    .on("mouseover", mouseoverR)
    .on("mousemove", mousemoveR)
    .on("mouseleave", mouseleaveR)
    .attr("fill", function (d) {
      return colorScale(d.key);
    })
    .transition()
    .duration(1000)
    .attr("height", (d) => height - y(d.value))
    .attr("y", (d) => y(d.value));
  // the logic to animate bars from bottom to up: stackoverflow.com/questions/11364809/d3-js-transitions
  return addLegend(svg, groupLabel, colorScale, 20, 400, -20);
}

async function groupBarClass() {
  data = await loadData("mat.json");
  console.log(data);
  return groupBarChart(
    data,
    ["market_total_pct", "class_share"],
    ["Market Share '27", "Class Share '27"],
  );
}
