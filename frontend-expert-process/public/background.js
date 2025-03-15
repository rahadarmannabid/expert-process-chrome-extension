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

chrome.runtime.onMessage.addListener((message, sender) => {
  switch (message.type) {
    case "SEND_TO_SIDE_PANEL": {
      const tabId = sender.tab?.id;

      if (!tabId) return console.error("No tabId found");

      chrome.sidePanel.setOptions({
        tabId,
        path: "index.html",
        enabled: true,
      });

      chrome.sidePanel.open({ tabId });

      new Promise((resolve) => setTimeout(resolve, 1000)).then(() =>
        chrome.runtime.sendMessage({
          type: "RECEIVE_ELEMENT",
          payload: message.payload,
        }),
      );

      break;
    }
  }
});
