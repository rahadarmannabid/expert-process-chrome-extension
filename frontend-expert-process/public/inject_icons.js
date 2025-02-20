// function isGraph(svg, rect) {
//   // Check if the SVG has certain child elements typical of graphs
//   const hasGraphElements = svg.querySelector(
//     "g, path, rect, circle, line, polyline, polygon, title, text"
//   );

//   // Check if the SVG's dimensions are large enough to be considered a graph
//   const isLargeEnough = rect.width > 100 && rect.height > 100;

//   return hasGraphElements && isLargeEnough;
// }

// function createAndAttachIconButton(iconURL, svg, rect) {
//   const img = document.createElement("img");
//   img.src = iconURL;
//   img.style.position = "absolute";
//   img.style.cursor = "pointer";
//   img.style.height = "48px";
//   img.style.width = "48px";
//   img.style.zIndex = "9999";
//   img.style.top = `${rect.top + window.scrollY}px`;
//   img.style.left = `${rect.left + window.scrollX}px`;

//   img.addEventListener("click", () => {
//     chrome.runtime.sendMessage({
//       type: "BUTTON_CLICK",
//       payload: {
//         type: "svg",
//         data: svg,
//       },
//     });
//     // centerSVGAndShowOverlay(svg, rect); // Center SVG and show overlay
//   });

//   document.body.appendChild(img);
// }

// function processSVGs() {
//   const iconURL = chrome.runtime.getURL("icons/icon-48.png");
//   const svgElements = document.querySelectorAll("svg:not([data-has-icon])");

//   svgElements.forEach((svg) => {
//     const rect = svg.getBoundingClientRect();
//     if (isGraph(svg, rect)) {
//       createAndAttachIconButton(iconURL, svg, rect);
//       svg.dataset.hasIcon = "true"; // Mark to not render button again
//     }
//   });
// }

// // Detect when to tool bar is clicked to reprocess SVGs
// chrome.runtime.onMessage.addListener(
//   ({ type }) => type === "PROCESS_SVGS" && processSVGs()
// );

// // function centerSVGAndShowOverlay(svg, rect) {
// //   svg.style.position = "absolute";
// //   svg.style.zIndex = "10000";
// //   const parent = svg.parentElement; // Get the SVG's parent

// //   // Scroll to center the SVG
// //   const scrollX =
// //     rect.left + rect.width - (window.innerWidth / 2 - rect.width / 2);
// //   const scrollY =
// //     rect.top + window.scrollY - (window.innerHeight / 2 - rect.height / 2);
// //   window.scrollTo({ top: scrollY, left: scrollX, behavior: "smooth" });

// //   setTimeout(() => {
// //     // Lock scrolling after centering
// //     document.documentElement.style.overflow = "hidden";

// //     // Create the overlay
// //     const overlay = document.createElement("div");
// //     overlay.style.position = "absolute";
// //     overlay.style.top = `${-rect.top}px`;
// //     overlay.style.left = `${-rect.left}px`;
// //     overlay.style.width = "100vw";
// //     overlay.style.height = "100vh";
// //     overlay.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
// //     overlay.style.zIndex = "9998"; // BELOW the SVG
// //     overlay.style.pointerEvents = "none"; // Keep SVG interactive

// //     // Close Button
// //     const closeButton = document.createElement("button");
// //     closeButton.textContent = "×";
// //     closeButton.style.position = "absolute";
// //     closeButton.style.top = `${svg.offsetTop - 30}px`;
// //     closeButton.style.left = `${svg.offsetLeft + svg.offsetWidth + 10}px`;
// //     closeButton.style.background = "transparent";
// //     closeButton.style.border = "none";
// //     closeButton.style.color = "white";
// //     closeButton.style.fontSize = "24px";
// //     closeButton.style.cursor = "pointer";
// //     closeButton.style.zIndex = "9999"; // ABOVE the overlay
// //     closeButton.style.pointerEvents = "auto";

// //     closeButton.addEventListener("click", () => {
// //       document.documentElement.style.overflow = ""; // Re-enable scrolling
// //       overlay.remove();
// //       closeButton.remove();
// //     });

// //     // Insert the overlay and button in the same parent as the SVG
// //     parent.appendChild(overlay);
// //     parent.appendChild(closeButton);
// //   }, 500);
// // }

/* 
NUR'S CODE
*/

function isGraph(svg, rect) {
  // Check if the SVG has certain child elements typical of graphs
  const hasGraphElements = svg.querySelector(
    "g, path, rect, circle, line, polyline, polygon, title, text"
  );

  // Check if the SVG's dimensions are large enough to be considered a graph
  const isLargeEnough = rect.width > 100 && rect.height > 100;

  return hasGraphElements && isLargeEnough;
}

function createAndAttachIconButton(iconURL, svg, rect) {
  const img = document.createElement("img");
  img.src = iconURL;
  img.style.position = "absolute";
  img.style.cursor = "pointer";
  img.style.height = "48px";
  img.style.width = "48px";
  img.style.zIndex = "9999";
  img.style.top = `${rect.top + window.scrollY}px`;
  img.style.left = `${rect.left + window.scrollX}px`;

  img.addEventListener("click", () => {
    chrome.runtime.sendMessage({
      type: "BUTTON_CLICK",
      payload: {
        type: "svg",
        data: svg,
      },
    });
  });

  document.body.appendChild(img);
}

function processSVGs() {
  const iconURL = chrome.runtime.getURL("icons/icon-48.png");
  const svgElements = document.querySelectorAll("svg:not([data-has-icon])");

  svgElements.forEach((svg) => {
    const rect = svg.getBoundingClientRect();
    if (isGraph(svg, rect)) {
      createAndAttachIconButton(iconURL, svg, rect);
      svg.dataset.hasIcon = "true"; // Mark to not render button again
    }
  });
}

// Detect when the tool bar is clicked to reprocess SVGs
chrome.runtime.onMessage.addListener(
  ({ type }) => type === "PROCESS_SVGS" && processSVGs()
);