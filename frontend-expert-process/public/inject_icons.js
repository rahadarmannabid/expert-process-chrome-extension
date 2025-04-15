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

    chrome.storage.local.set({
      isOpen: true,
      svgId: svgElement.dataset.expertGraphId,
    });

    // buttonState("disable");
  };

  svgElement.parentElement.appendChild(button);
}

function processSVGs() {
  document
    .querySelectorAll("svg:not([data-expert-graph-id])")
    .forEach((svgElement) => {
      if (isGraph(svgElement)) {
        svgElement.dataset.expertGraphId = crypto.randomUUID();
        createAndAttachIconButton(svgElement);
      }
    });
}

function buttonState(state) {
  const buttons = document.querySelectorAll(".expert-submit-button");
  if (state === "enable") {
    buttons.forEach((button) =>
      Object.assign(button.style, {
        pointerEvents: "",
        filter: "",
      }),
    );
  } else if (state === "disable") {
    buttons.forEach((button) =>
      Object.assign(button.style, {
        pointerEvents: "none",
        filter: "grayscale(100%)",
      }),
    );
  }
}

chrome.runtime.onMessage.addListener(({ type }) => {
  if (type === "PROCESS_SVGS") processSVGs();
  if (type === "ENABLE_BUTTONS") buttonState("enable");
  if (type === "DISABLE_BUTTONS") buttonState("disable");
});
