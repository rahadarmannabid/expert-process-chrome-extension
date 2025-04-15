import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// import App from "./App.tsx";
import tailwindCSS from "./inject_react.css?inline";
import CurriculumManager from "./CurriculumManager.tsx";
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

// Render your React app
createRoot(reactContainer).render(
  <StrictMode>
    <CurriculumProvider>
      <CurriculumManager />
    </CurriculumProvider>
  </StrictMode>,
);
