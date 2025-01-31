function attachButtonToSVG(svg, isD3Chart) {
  const btn = document.createElement("button");
  btn.textContent = isD3Chart ? "Send D3 Chart" : "Send SVG";
  btn.style.position = "absolute";
  btn.style.zIndex = "1000";

  const rect = svg.getBoundingClientRect();
  btn.style.left = rect.left + "px";
  btn.style.top = rect.top + "px";

  btn.onclick = function () {
    if (isD3Chart) {
      const d3Data = extractD3Data(svg);
      sendChartToServer(d3Data, "d3");
    } else {
      sendChartToServer(svg.outerHTML, "svg");
    }
  };

  document.body.appendChild(btn);
}

function extractD3Data(svg) {
  // Extract relevant data for D3.js charts
  const data = {
    outerHTML: svg.outerHTML, // Include the outer SVG HTML
    // Add more fields here to capture D3-specific data (e.g., bound data)
  };
  return data;
}

function sendChartToServer(chartData, chartType) {
  const endpoint = chartType === "d3" ? "http://localhost:5006/d3" : "http://localhost:5006/svg";

  fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ chart: chartData, type: chartType }),
  })
    .then((response) => {
      if (response.headers.get("content-type")?.includes("application/json")) {
        return response.json();
      } else {
        return response.text();
      }
    })
    .then((data) => {
      window.open("http://localhost:5006", "_blank");
    })
    .catch((error) => console.error("Error:", error));
}

function isD3Chart(svg) {
  // Check for D3.js-specific patterns
  const d3Patterns = [
    "[__data__]", // Check for elements with bound data
    ".d3", // Check for elements with class 'd3'
    "[class*='d3']", // Check for elements with class containing 'd3'
    "[data-d3]", // Check for elements with data-d3 attribute
    "path[transform]", // Check for transformed paths
    "rect[transform]", // Check for transformed rectangles
    "circle[transform]", // Check for transformed circles
    "text[transform]", // Check for transformed text
  ];

  return d3Patterns.some((pattern) => svg.querySelector(pattern) !== null);
}

function isChart(svgElement) {
  // Check for axes (lines with text labels)
  const lines = svgElement.querySelectorAll('line, path');
  const texts = svgElement.querySelectorAll('text');
  if (lines.length > 1 && texts.length > 1) {
    return true;
  }

  // Check for repeated shapes (e.g., bars or points)
  const rects = svgElement.querySelectorAll('rect');
  const circles = svgElement.querySelectorAll('circle');
  if (rects.length > 5 || circles.length > 5) {
    return true;
  }

  // Check for grid lines
  const gridLines = svgElement.querySelectorAll('line[stroke-dasharray], path[stroke-dasharray]');
  if (gridLines.length > 1) {
    return true;
  }

  // Check for chart-specific classes or IDs
  if (svgElement.querySelector('.bar, .axis, .legend, .chart')) {
    return true;
  }

  return false;
}

// function detectCharts() {
//   const svgs = Array.from(document.getElementsByTagName('svg'));
//   console.log(`Detected ${svgs.length} SVGs with chart-like features.`);

//   svgs.forEach((svg) => {
//     const isD3 = isD3Chart(svg); // Check if it's a D3-generated chart
//     attachButtonToSVG(svg, isD3);
//   });
// }

function detectCharts() {
  const svgs = Array.from(document.getElementsByTagName('svg'));
  let chartCount = 0;

  svgs.forEach((svg) => {
    const isChartDetected = isChart(svg); // Check if it's a chart
    const isD3 = isD3Chart(svg); // Check if it's a D3-generated chart

    if (isChartDetected || isD3) {
      chartCount++;
      attachButtonToSVG(svg, isD3);
    }
  });

  console.log(`Detected ${chartCount} SVGs with chart-like features.`);
}

// Initialize the detection process
detectCharts();
