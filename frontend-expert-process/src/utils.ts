import { ChromeMessage } from "./types";

export function openReactApp() {
  disableScroll();
  chrome.storage.local.set({ isOpen: true });

  // 1) grab the host from the light DOM
  const host = document.getElementById("expert-process-extension-container");
  if (!host) return;

  // 2) reach into its shadowRoot
  const shadow = host.shadowRoot;
  if (!shadow) return;

  // 3) query the react container *inside* the shadow
  const container = shadow.getElementById("expert-process-extension-root");
  if (container) container.style.display = "";
}

export function closeReactApp() {
  enableScroll();
  iconButtonsState("enable");

  chrome.storage.local.set({ isOpen: false, svgId: "" });

  const host = document.getElementById("expert-process-extension-container");
  if (!host) return;

  const shadow = host.shadowRoot;
  if (!shadow) return;

  const container = shadow.getElementById("expert-process-extension-root");
  if (container) container.style.display = "none";
}

function disableScroll() {
  document.documentElement.classList.add("disable-scrolling");
}
function enableScroll() {
  document.documentElement.classList.remove("disable-scrolling");
}

export function sendChromeMessage(message: ChromeMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
      else resolve(response);
    });
  });
}
type ButtonState = "enable" | "disable";
export function iconButtonsState(state: ButtonState) {
  const buttons: NodeListOf<HTMLElement> = document.querySelectorAll(
    ".expert-submit-button",
  );
  if (state === "enable") {
    buttons.forEach((button) => (button.style.display = ""));
  } else if (state === "disable") {
    buttons.forEach((button) => (button.style.display = "none"));
  }
}

export function getSvgReference(svgId: string) {
  // Locate the SVG element in the document
  const svgRef = document.querySelector(
    `svg[data-expert-graph-id="${svgId}"]`,
  ) as HTMLElement;
  if (!svgRef) return null;
  return svgRef;
}

export function switchSvg(
  svgId: string,
  newSvgContent: string = "",
  revert: boolean = false,
): void {
  // Get the current SVG element using your helper.
  const svgElement = getSvgReference(svgId);
  if (!svgElement) return; // Invalid SVG
  if (!svgElement.parentElement) return; // Invalid SVG

  if (revert) {
    // Find the appended SVG copy using its data attribute.
    const svgCopy = svgElement.parentElement.querySelector(
      `svg[data-new-svg="${svgId}"]`,
    );
    if (!svgCopy) return; // No copy to revert
    // Remove the appended SVG.
    svgCopy.remove();
    // Restore display of the original SVG.
    svgElement.style.display = "";
  } else {
    if (!newSvgContent) return;

    // Create a container to hold the new SVG markup.
    const newSvgContainer = document.createElement("div");
    newSvgContainer.innerHTML = newSvgContent;
    // Rename to avoid naming collisions with the parameter.
    const newSvgEl = newSvgContainer.querySelector("svg");
    if (!newSvgEl) return; // Provided new SVG content is invalid

    // Mark the new SVG copy so it can be found later on revert.
    newSvgEl.setAttribute("data-new-svg", svgId);
    // Append the new SVG copy to the parent of the original SVG.
    svgElement.parentElement.append(newSvgEl);
    // Hide the original SVG.
    svgElement.style.display = "none";
  }
}
