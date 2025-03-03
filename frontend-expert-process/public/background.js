const injectedTabs = new Set();

chrome.action.onClicked.addListener((tab) => {
  if (injectedTabs.has(tab.id)) {
    return chrome.tabs.sendMessage(tab.id, { type: "PROCESS_SVGS" });
  }

  chrome.scripting.executeScript(
    {
      target: { tabId: tab.id },
      files: ["inject_icons.js"],
    },
    () => {
      injectedTabs.add(tab.id);
      chrome.tabs.sendMessage(tab.id, { type: "PROCESS_SVGS" });
    },
  );
});

chrome.runtime.onMessage.addListener(async (message, sender) => {
  switch (message.type) {
    case "open_side_panel": {
      chrome.sidePanel.setOptions({
        tabId: sender.tab.id,
        path: "index.html",
        enabled: true,
      });
      chrome.sidePanel.open({ tabId: sender.tab.id });
      break;
    }
    case "FETCH_ANALYZED_DATA": {
      const { elementType, elementHTML } = message.payload;

      const response = await fetch("http://localhost:8000/api/analyze-graph", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: elementType, data: elementHTML }),
      });

      const responseJSON = await response.json();

      // Send the analyzed data to the side panel
      chrome.runtime.sendMessage({
        type: "DISPLAY_DATA",
        payload: responseJSON,
      });
      break;
    }
  }
});
