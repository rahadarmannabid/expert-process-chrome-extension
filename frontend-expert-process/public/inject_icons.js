const iconPath = chrome.runtime.getURL("icons/icon-48.png");

// Utility function to detect when scrolling stops
function waitForScrollToFinish(callback, maxFrames = 5) {
  let lastPosition = window.scrollY;
  let frames = 0;

  function checkScroll() {
    const currentPosition = window.scrollY;
    if (currentPosition === lastPosition) {
      frames++;
      if (frames > maxFrames) return callback();
    } else {
      frames = 0;
      lastPosition = currentPosition;
    }
    requestAnimationFrame(checkScroll);
  }

  requestAnimationFrame(checkScroll);
}

function findContainer(svgElement) {
  // TODO: traverse up the dom to find the container of the svg
  return svgElement;
}

// Check if an SVG is a graph based on its content and size
function isGraph(svgElement) {
  const hasGraphElements = svgElement.querySelector(
    ":scope > g, :scope > path, :scope > rect, :scope > circle, :scope > line, :scope > polyline, :scope > polygon, :scope > title, :scope > text"
  );
  const { width, height } = svgElement.getBoundingClientRect();
  return hasGraphElements && width > 100 && height > 100;
}

// Create a semi-transparent overlay rectangle
function createOverlay({ top, left, width, height }) {
  const overlay = document.createElement("div");
  overlay.id = "expert-process-overlay";
  Object.assign(overlay.style, {
    position: "fixed",
    top: `${top}px`,
    left: `${left}px`,
    width: `${width}px`,
    height: `${height}px`,
    zIndex: "9998",
    background: "rgba(0, 0, 0, 0.3)",
    backdropFilter: "blur(8px)",
  });
  return overlay;
}

// Create and attach the icon button
function createAndAttachIconButton(svgElement) {
  let rect = svgElement.getBoundingClientRect();
  const img = document.createElement("img");

  img.src = iconPath;
  Object.assign(img.style, {
    position: "absolute",
    cursor: "pointer",
    height: "48px",
    width: "48px",
    zIndex: "9999",
    top: `${rect.top + window.scrollY}px`,
    left: `${rect.left + window.scrollX}px`,
  });

  img.addEventListener("click", () => {
    //img.style.visibility = "hidden"; // Hide icon to avoid interference
    document.documentElement.style.overflow = "hidden";

    svgElement.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });

    waitForScrollToFinish(() => {
      const svgParent = svgElement.parentElement.parentElement.parentElement;
      svgParent.dataset.expertSvgParentId = crypto.randomUUID(); // Assign unique parent ID

      svgParent.style.transform = "scale(0.8)";

      rect = svgParent.getBoundingClientRect(); // Update rect after scroll

      // Create overlay areas
      const overlays = [
        createOverlay({
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: rect.top,
        }),
        createOverlay({
          top: rect.top,
          left: 0,
          width: rect.left,
          height: rect.height,
        }),
        createOverlay({
          top: rect.bottom,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight - rect.bottom,
        }),
        createOverlay({
          top: rect.top,
          left: rect.right,
          width: window.innerWidth - rect.right,
          height: rect.height,
        }),
      ];

      document.documentElement.append(...overlays);

      chrome.runtime.sendMessage({
        type: "FETCH_ANALYZED_DATA",
        payload: {
          parentElementId: svgParent.dataset.expertSvgParentId,
          elementId: svgElement.dataset.expertGraphId,
          elementType: "test",
          elementHTML: svgElement.outerHTML,
        },
      });
    });
  });

  document.body.appendChild(img);
}

// Process all SVG elements on the page
function processSVGs() {
  document
    .querySelectorAll("svg:not([data-expert-graph-id])")
    .forEach((svgElement) => {
      if (isGraph(svgElement)) {
        svgElement.dataset.expertGraphId = crypto.randomUUID(); // Assign unique graph ID
        createAndAttachIconButton(svgElement);
      }
    });
}

// Listen for messages to reprocess SVGs
chrome.runtime.onMessage.addListener(({ type }) => {
  if (type === "PROCESS_SVGS") processSVGs();
});
