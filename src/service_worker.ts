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
