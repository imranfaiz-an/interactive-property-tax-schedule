// using d3 for convenience
var main = d3.select("main");
var scrolly = main.select("#scrolly");
var figure = scrolly.select("figure");
var article = scrolly.select("article");
var step = article.selectAll(".step");

// initialize the scrollama
var scroller = scrollama();

// generic window resize listener event
function handleResize() {
  // 1. update height of step elements
  var stepH = Math.floor(window.innerHeight * 0.75);

  step.style("height", stepH + "px");
  // step.style("width", "350px");

  var figureHeight = window.innerHeight / 2;
  var figureMarginTop = (window.innerHeight - figureHeight) / 2;

  figure
    .style("height", figureHeight + "px")
    .style("top", figureMarginTop + "px");

  // 3. tell scrollama to update new element dimensions
  scroller.resize();
}

// scrollama event handlers
function handleStepEnter(response) {
  console.log(response);

  let currentIndex = response.index;
  // response = { element, direction, index }

  // add color to current step only
  step.classed("is-active", function (d, i) {
    return i === response.index;
  });

  // update graphic based on step
  // figure.select("div").text(" ");

  switch (currentIndex) {
    case 0:
      cityHall();
      console.log("image");
      break;
    case 1:
      budgetChart();
      console.log("radial chart");
      break;
    case 2:
      propOtherTax();
      console.log("radial chart 2");
      break;
    case 3:
      bubbleChart();
      console.log("bubble chart");
      break;
    case 4:
      groupBarClass();
      // classTransitionalValue();
      console.log("group");
      break;
    case 5:
      taxRateBar();
      // chart.change("transitional_total");
      console.log("bar rate");
      break;
    case 6:
      classMarketValue();
      // chart.change("transitional_total");
      console.log("market value");
      break;
    case 7:
      classAssessedValue();
      // chart.change("transitional_total");
      console.log("assessed value");
      break;
    case 8:
      classTransitionalValue();
      // classTransitionalValue();
      console.log("transitional");
      break;
    case 9:
      checkForSVG();
      // classTransitionalValue();
      console.log("fin");
      break;
  }
}

function init() {
  // 1. force a resize on load to ensure proper dimensions are sent to scrollama
  handleResize();

  // 2. setup the scroller passing options
  // 		this will also initialize trigger observations
  // 3. bind scrollama event handlers (this can be chained like below)
  scroller
    .setup({
      step: "#scrolly article .step",
      offset: 0.43,
      debug: false,
    })
    .onStepEnter(handleStepEnter);
}

// kick things off
init();

window.addEventListener("resize", handleResize);
