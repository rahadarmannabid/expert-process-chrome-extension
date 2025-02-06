interface Message {
  type: string;
  payload: any;
}

chrome.action.onClicked.addListener(async (tab) => {
  const currentTab = tab.id;
  if (currentTab && (await chrome.action.isEnabled(currentTab))) {
    // Inject the content script into the current tab
    chrome.scripting.executeScript({
      target: { tabId: currentTab },
      files: ["content_script.js"],
    });
    chrome.action.disable(currentTab);
  }
});

chrome.runtime.onMessage.addListener((message, _, sendResponse) => {
  if (message.type === "ANALYZE_GRAPH") {
    handleAnalyzeGraph(message, sendResponse);
    return true;
  }
});

async function handleAnalyzeGraph(message: Message, sendResponse: any) {
  const response = await fetch("http://localhost:8000/api/analyze-graph", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message.payload),
  });
  const data = await response.json();
  sendResponse(data);
}
