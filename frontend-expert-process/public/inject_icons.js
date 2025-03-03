const iconPath = chrome.runtime.getURL("icons/icon-48.png");

function isGraph(svgElement) {
  const hasGraphElements = svgElement.querySelector(
    ":scope > g, :scope > path, :scope > rect, :scope > circle, :scope > line, :scope > polyline, :scope > polygon, :scope > title, :scope > text",
  );

  const { width, height } = svgElement.getBoundingClientRect();
  return hasGraphElements && width > 100 && height > 100;
}

function createAndAttachIconButton(svgElement) {
  const button = document.createElement("button");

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
    chrome.runtime.sendMessage({ type: "open_side_panel" });

    svgElement.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });

    chrome.runtime.sendMessage({
      type: "FETCH_ANALYZED_DATA",
      payload: {
        elementType: "test",
        elementHTML: svgElement.outerHTML,
      },
    });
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

chrome.runtime.onMessage.addListener(
  ({ type }) => type === "PROCESS_SVGS" && processSVGs(),
);
