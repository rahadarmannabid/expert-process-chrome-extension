chrome.runtime.onMessage.addListener(({ type }, sender, sendResponse) => {
  if (type === "PING") sendResponse({ status: "active" });
});
