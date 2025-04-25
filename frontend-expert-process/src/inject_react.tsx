import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import tailwindCSS from "./inject_react.css?inline";
import DisplayManager from "./DisplayManager.tsx";
import { CurriculumProvider } from "./context/CurriculumContext.tsx";

chrome.storage.local.set({ isOpen: false, svgId: "" });

const globalStyles = document.createElement("style");
globalStyles.textContent = `
  .disable-scrolling {
    height: 100%;
    overflow: hidden;
  }
`;
document.head.appendChild(globalStyles);

// Create a container div to host the shadow DOM
const container = document.createElement("div");
container.id = "expert-process-extension-container";
const shadowRoot = container.attachShadow({ mode: "open" });
document.documentElement.appendChild(container);

// Create a style element and set its text content to the imported CSS
const styleEl = document.createElement("style");
styleEl.textContent = tailwindCSS;
shadowRoot.appendChild(styleEl);

// Create element to load the React app
const reactContainer = document.createElement("div");
reactContainer.id = "expert-process-extension-root";
reactContainer.style.display = "none";
shadowRoot.appendChild(reactContainer);

// 🔹 Add Topbar
const topBar = document.createElement("div");
topBar.className = "expert-process-topbar";
topBar.innerHTML = `
  <img src="${chrome.runtime.getURL("icons/icon-48.png")}" style="height: 24px; width: 24px;" />
  Annotated Visualization
`;
shadowRoot.appendChild(topBar);

// 🔹 Add Left & Right Side Shadows
const leftShadow = document.createElement("div");
leftShadow.className = "expert-left-shadow";
shadowRoot.appendChild(leftShadow);

const rightShadow = document.createElement("div");
rightShadow.className = "expert-right-shadow";
shadowRoot.appendChild(rightShadow);

// Render your React app
createRoot(reactContainer).render(
  <StrictMode>
    <CurriculumProvider>
      <DisplayManager />
    </CurriculumProvider>
  </StrictMode>,
);
