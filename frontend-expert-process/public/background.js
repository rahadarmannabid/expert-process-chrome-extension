// Note: Cannot import functions from content scripts (web page DOM), use messaging

// Process SVGs when the extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.tabs.sendMessage(tab.id, { type: "PROCESS_SVGS" });
});

// Handle incoming messages
chrome.runtime.onMessage.addListener(async (message, sender) => {
  if (message.type === "BUTTON_CLICK") {
    chrome.tabs.sendMessage(sender.tab.id, {
      type: "SHOW_OVERLAY",
      payload: message.payload,
    });

    // const response = await fetch("http://localhost:8000/api/analyze-graph", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(message.payload),
    // });

    // const data = await response.json();

    //await new Promise((resolve) => setTimeout(resolve, 2000));

    // chrome.tabs.sendMessage(sender.tab.id, {
    //   type: "OVERLAY_DATA",
    //   payload: data,
    // });
  }
});
