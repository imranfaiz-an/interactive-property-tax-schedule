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
  const data = await d3.json(file);
  data.sort(function (a, b) {
    //sort our data by class
    return a.id - b.id;
  });
  return data;
}
function addChartSource(text) {
  return chartSource
    .text(text)
    .style("opacity", 0)
    .transition()
    .duration(1000)
    .style("opacity", 1);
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

var mousemoveDonut = function (event, d) {
  var format = d3.format("$,.0f");
  Tooltip.html("Amount: " + format(d.value) + " Billion")
    .style("left", d3.pointer(event)[0] + 400 + "px")
    .style("top", d3.pointer(event)[1] + 180 + "px");
};

var mousemove = function (event, d) {
  var format = d3.format(",d");
  Tooltip.html(d.data.id + "<br>" + "Count: " + format(d.value))
    .style("left", event.pageX / 2 + "px")
    .style("top", event.pageY / 10 + "px");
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

// Total budget and budget split data comes from this articles and we manually
// declare the data since it is very small ------------------------------------
totalBudget = [{ id: "Budget", value: 125 }];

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
  // function that return a pie chart for an input data that animates from the strating angle
  // to the end angle and has text labels for the fields
  const colorScale = d3.scaleOrdinal(
    d3.schemeObservable10.slice(0, data.length),
  );
  const pie = d3
    .pie()
    .sort(null)
    .padAngle(1 / radius);
  const arcData = pie(data.map((d) => d.value));

  const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius);

  let svg = checkForSVG();

  svg = svg
    .append("g")
    .attr(
      "transform",
      "translate(" + widthWithMargin / 2 + "," + heightWithMargin / 2 + ")",
    ); //we need to center the chart around origin

  Tooltip = createTooltip();

  let group = svg.append("g").selectAll("g").data(arcData).join("g");

  group // for each group we attach the hovering functionality for the tooltip
    // and add text labels -> each path is also animated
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
    .on("mousemove", mousemoveDonut)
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
        .text((d) => `${data[i].id}: $${data[i].value} Billion`)
        // .text(data[i].value)
        .style("font-size", "1.2rem")
        .style("fill", "black")
        .transition()
        .duration(1000)
        .style("opacity", "1");
    });

  //adding a legend instead of text for each pie segment above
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
}

function propOtherTax() {
  pieChart(budgetData);
}

async function classMarketValue() {
  data = await loadData("mat.json");
  const chart = pieChart(data, "market_total");
  return chart;
}

async function classAssessedValue() {
  data = await loadData("mat.json");
  const chart = pieChart(data, "market_total");
  chart.change("as_actual_total");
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
