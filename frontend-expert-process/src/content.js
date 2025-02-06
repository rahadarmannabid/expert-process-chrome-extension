function attachButtonToSVG(svg, isD3Chart) {
  const btn = document.createElement("button");
  btn.textContent = isD3Chart ? "Send D3 Chart" : "Send SVG";
  btn.style.position = "absolute";
  btn.style.zIndex = "1000";
  btn.style.backgroundColor = "green";

  const rect = svg.getBoundingClientRect();

  if (rect.width === 0 || rect.height === 0) {
    console.warn("Skipping invisible SVG.");
    return;
  }

  btn.style.left = `${window.scrollX + rect.left}px`;
  btn.style.top = `${window.scrollY + rect.top}px`;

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

function isTargetChart(svg) {
  const minWidth = 100; // Set a reasonable width threshold for a valid chart
  const minHeight = 50; // Set a reasonable height threshold for a valid chart

  const width = parseFloat(svg.getAttribute("width")) || svg.getBoundingClientRect().width;
  const height = parseFloat(svg.getAttribute("height")) || svg.getBoundingClientRect().height;

  const hasGTag = svg.querySelector("g") !== null; // Ensure it has <g> elements
  const hasClipPath = svg.querySelector("clipPath") !== null; // Ensure it has <clipPath>

  return width >= minWidth && height >= minHeight && hasGTag && hasClipPath;
}

function detectCharts() {
  const svgs = Array.from(document.getElementsByTagName("svg"));
  let chartCount = 0;

  svgs.forEach((svg) => {
    const isChart = isTargetChart(svg); // Detects general SVG charts
    const isD3 = isD3Chart(svg); // Detects D3.js charts

    if (isChart || isD3) { // Attach buttons if either check passes
      chartCount++;
      attachButtonToSVG(svg, isD3);
    }
  });

  console.log(`Detected ${chartCount} valid SVG/D3 chart elements.`);
}

// Initialize detection
detectCharts();