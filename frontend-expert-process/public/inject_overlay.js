// let originalZIndex = "";
// let originalScrollPosition = { top: 0, left: 0 }; // To restore scroll position

// function centerSVGInView(svgElement) {
//   const rect = svgElement.getBoundingClientRect();
//   const scrollTop = document.documentElement.scrollTop;
//   const scrollLeft = document.documentElement.scrollLeft;

//   // Calculate the position to center the SVG
//   const svgCenterX = rect.left + rect.width / 2;
//   const svgCenterY = rect.top + rect.height / 2;

//   const viewportCenterX = window.innerWidth / 2;
//   const viewportCenterY = window.innerHeight / 2;

//   const offsetX = svgCenterX - viewportCenterX;
//   const offsetY = svgCenterY - viewportCenterY;

//   // Store current scroll position
//   originalScrollPosition = { top: scrollTop, left: scrollLeft };

//   // Scroll to center the SVG
//   window.scrollTo({
//     top: scrollTop + offsetY,
//     left: scrollLeft + offsetX,
//     behavior: "smooth", // Smooth scrolling
//   });
// }

// function createOverlay(svgElement) {
//   console.log("svgElement");
//   console.log(svgElement);

//   centerSVGInView(svgElement); // Center the SVG before overlay opens

//   // Disable scrolling after centering
//   setTimeout(() => {
//     document.documentElement.style.overflow = "hidden";
//   }, 300); // Wait for the smooth scroll to finish

//   // Bring SVG in front of the overlay
//   if (svgElement) {
//     originalZIndex = svgElement.style.zIndex || "";
//     svgElement.style.position = "relative";
//     svgElement.style.zIndex = "10001";
//   }

//   const overlay = document.createElement("div");
//   overlay.id = "expert-process-overlay";
//   overlay.style.position = "fixed";
//   overlay.style.top = "0";
//   overlay.style.left = "0";
//   overlay.style.width = "100vw";
//   overlay.style.height = "100vh";
//   overlay.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
//   overlay.style.zIndex = "10000";
//   overlay.style.display = "flex";
//   overlay.style.justifyContent = "center";
//   overlay.style.alignItems = "center";
//   overlay.style.flexDirection = "column";

//   const message = document.createElement("div");
//   message.textContent = "Analyzing Graph...";
//   message.style.color = "white";
//   message.style.fontSize = "24px";
//   message.style.fontWeight = "bold";
//   message.id = "expert-overlay-message";

//   const closeButton = document.createElement("button");
//   closeButton.textContent = "×";
//   closeButton.style.position = "absolute";
//   closeButton.style.top = "20px";
//   closeButton.style.right = "20px";
//   closeButton.style.background = "transparent";
//   closeButton.style.border = "none";
//   closeButton.style.color = "white";
//   closeButton.style.fontSize = "30px";
//   closeButton.style.cursor = "pointer";
//   closeButton.style.transition = "color 0.3s ease";

//   closeButton.addEventListener(
//     "mouseover",
//     () => (closeButton.style.color = "red")
//   );
//   closeButton.addEventListener(
//     "mouseout",
//     () => (closeButton.style.color = "white")
//   );

//   closeButton.addEventListener("click", () => {
//     document.documentElement.style.overflow = ""; // Re-enable scrolling
//     overlay.remove();

//     // Restore scroll position
//     window.scrollTo({
//       top: originalScrollPosition.top,
//       left: originalScrollPosition.left,
//       behavior: "smooth",
//     });

//     // Restore original z-index of the SVG
//     if (svgElement) svgElement.style.zIndex = originalZIndex;
//   });

//   overlay.appendChild(closeButton);
//   overlay.appendChild(message);
//   document.body.appendChild(overlay);
// }

// function updateOverlayWithData(payload) {
//   const overlay = document.getElementById("expert-process-overlay");
//   if (!overlay) createOverlay();

//   const message = document.getElementById("expert-overlay-message");
//   if (message) message.textContent = "Graph Analysis Complete!";

//   const dataContainer = document.createElement("div");
//   dataContainer.style.color = "white";
//   dataContainer.style.marginTop = "20px";
//   dataContainer.style.padding = "10px";
//   dataContainer.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
//   dataContainer.style.borderRadius = "8px";
//   dataContainer.style.maxWidth = "90%";
//   dataContainer.style.maxHeight = "30%";
//   dataContainer.style.overflow = "auto";

//   dataContainer.textContent = JSON.stringify(payload, null, 2);
//   overlay.appendChild(dataContainer);
// }

// chrome.runtime.onMessage.addListener(({ type, payload }) => {
//   if (type === "SHOW_OVERLAY") createOverlay(payload.data);
//   else if (type === "OVERLAY_DATA") updateOverlayWithData(svgElement);
// });
