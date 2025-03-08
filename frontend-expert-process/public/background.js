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

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender?.tab?.id;
  switch (message.type) {
    case "open_side_panel": {
      chrome.sidePanel.setOptions({
        tabId: tabId,
        path: "index.html",
        enabled: true,
      });
      chrome.sidePanel.open({ tabId: tabId });
      break;
    }
    case "FETCH_ANALYZED_DATA": {
      const { elementType, elementHTML } = message.payload;

      sendFetchStatus(tabId, "loading");

      fetch("http://localhost:8000/api/analyze-graph", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: elementType, data: elementHTML }),
      })
        .then((response) => response.json())
        .then((responseJSON) => {
          chrome.runtime.sendMessage({
            type: "DISPLAY_DATA",
            payload: responseJSON,
          });

          sendFetchStatus(tabId, "success");
        })
        .catch((error) => {
          console.error(error.message);
          sendFetchStatus(tabId, "error");
        });

      return true;
    }
    case "FETCH_UPDATED_SVG": {
      const { selectedTopic } = message.payload;
      const { updatedSvg, selected, ...fetchedTopic } = selectedTopic;

      fetch("http://localhost:8000/api/update-svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fetchedTopic),
      })
        .then((response) => response.json())
        .then((responseJSON) => {
          sendResponse(responseJSON);
        });
        
      return true;
    }
  }
});

function sendFetchStatus(tabId, status) {
  // Send status to content script and side panel
  chrome.tabs.sendMessage(tabId, {
    type: "FETCH_STATUS",
    payload: status,
  });
  chrome.runtime.sendMessage({ type: "FETCH_STATUS", payload: status });
}
