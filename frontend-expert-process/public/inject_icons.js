const iconPath = chrome.runtime.getURL("icons/icon-48.png");

function isGraph(svgElement) {
  const graphElements = svgElement.querySelectorAll(
    "g, path, rect, circle, line, polyline, polygon, title, text",
  );

  // Check for words similar to "chart" in the SVG content, including Highcharts-specific keywords
  const svgContent = svgElement.outerHTML.toLowerCase();
  const chartWordsPattern =
    /\b(chart|charts?|bar charts?|line charts?|pie charts?|area charts?|scatter charts?|bubble charts?|histograms?|box plot|funnel chart|polar chart|radar chart|heatmap|tree map|sankey diagram|waterfall chart|candlestick chart|graph|graphs?|plot|plots?|diagram|diagrams?|data visualization|visualization|trendline|trend|data plot|data points?|scatter|axis|axes|coordinates?|grid|legend|point|points?|dataset|data series|plotly|d3\.js|chart\.js|highcharts)\b/;
  const hasChartWord = chartWordsPattern.test(svgContent);

  const { width, height } = svgElement.getBoundingClientRect();

  // Also check if the element contains a Highcharts-related class or attribute
  const hasHighchartsClass =
    svgElement.classList.contains("highcharts-root") ||
    svgContent.includes("highcharts");

  return (
    (graphElements.length > 0 || hasChartWord || hasHighchartsClass) &&
    width > 100 &&
    height > 100
  );
}

function createAndAttachIconButton(svgElement) {
  const button = document.createElement("button");
  button.classList.add("expert-submit-button");
  Object.assign(button.style, {
    position: "absolute",
    top: "0",
    left: "0",
    height: "48px",
    width: "48px",
    backgroundImage: `url(${iconPath})`,
    cursor: "pointer",
  });

  // Attach event listener
  button.onclick = () => {
    svgElement.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    chrome.runtime.sendMessage({
      type: "SEND_TO_SIDE_PANEL",
      payload: {
        elementHTML: svgElement.outerHTML,
        graphId: svgElement.dataset.expertGraphId,
        page: document.documentElement.innerHTML,
      },
    });

    disableButtons(true);
  };

  svgElement.parentElement.appendChild(button);
}

function processSVGs() {
  document
    .querySelectorAll("svg:not([data-expert-graph-id])")
    .forEach((svgElement) => {
      if (isGraph(svgElement)) {
        console.log(svgElement);
        svgElement.dataset.expertGraphId = crypto.randomUUID();
        createAndAttachIconButton(svgElement);
      }
    });
}

function disableButtons(enabled) {
  const buttons = document.querySelectorAll(".expert-submit-button");
  if (enabled) {
    buttons.forEach((button) =>
      Object.assign(button.style, {
        pointerEvents: "none",
        filter: "grayscale(100%)",
      }),
    );
  } else {
    buttons.forEach((button) =>
      Object.assign(button.style, {
        pointerEvents: "",
        filter: "",
      }),
    );
  }
}

function replaceSVG({ newSvg, graphId }) {
  const targetSvg = document.querySelector(
    `svg[data-expert-graph-id="${graphId}"]`,
  );
  if (targetSvg && newSvg) {
    console.log("Replacing SVG", targetSvg);
    console.log("Replacing newSvg", newSvg);
    targetSvg.outerHTML = newSvg;
  }
}

function replacePage({page}) {
  console.log("Replacing page", page);
  document.documentElement.innerHTML = page;
}

chrome.runtime.onMessage.addListener(({ type, payload }) => {
  if (type === "PROCESS_SVGS") processSVGs();
  else if (type === "ENABLE_BUTTONS") disableButtons(false);
  else if (type === "REPLACE_SVG") replacePage(payload);
});
