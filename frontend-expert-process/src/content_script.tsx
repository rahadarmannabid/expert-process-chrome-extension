import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Create a root container for React
const rootElement = document.createElement("div");
rootElement.id = "expert-process-root";
document.documentElement.appendChild(rootElement);

// Render the React app
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
