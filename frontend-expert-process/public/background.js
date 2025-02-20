// Process SVGs when the extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  // Try sending a test message to check if the content script is already injected
  chrome.tabs.sendMessage(tab.id, { type: "PING" }, (response) => {
    if (chrome.runtime.lastError || !response) {
      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          files: ["inject_scripts.js", "inject_icons.js", "inject_react.js"],
        },
        () => chrome.tabs.sendMessage(tab.id, { type: "PROCESS_SVGS" })
      );
    } else chrome.tabs.sendMessage(tab.id, { type: "PROCESS_SVGS" });
  });
});

// Handle incoming messages
chrome.runtime.onMessage.addListener(async (message, sender) => {
  if (message.type === "FETCH_ANALYZED_DATA") {
    const { parentElementId, elementId, elementType, elementHTML } =
      message.payload;

    chrome.tabs.sendMessage(sender.tab.id, {
      type: "PLACE_COMPONENTS",
      payload: { parentElementId: parentElementId, elementId: elementId },
    });

    const response = await fetch("http://localhost:8000/api/analyze-graph", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: elementType, data: elementHTML }),
    });

    const responseData = await response.json();

    chrome.tabs.sendMessage(sender.tab.id, {
      type: "DISPLAY_DATA",
      payload: { data: responseData, svgHTML: elementHTML },
    });
  }
});
