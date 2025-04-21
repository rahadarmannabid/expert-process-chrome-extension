// /// <reference types="chrome" />

// chrome.action.onClicked.addListener((tab) => {
//   chrome.tabs.sendMessage(tab.id, { type: "PROCESS_SVGS" });
// });

// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   switch (message.type) {
//     case "FETCH_CURRICULUM": {
//       const { svgHTML } = message.payload;

//       fetch("http://localhost:8000/api/analyze-graph", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ svgHTML: svgHTML }),
//       })
//         .then((response) => response.json())
//         .then((responseJSON) => sendResponse(responseJSON))
//         .catch((error) => {
//           console.error("Error:", error);
//           sendResponse({ error: "Failed to fetch curriculum" });
//         });

//       return true;
//     }
//     case "FETCH_SVG": {
//       const { svgHTML, topic } = message.payload;

//       fetch("http://localhost:8000/api/update-svg", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ svgHTML: svgHTML, topic: topic }),
//       })
//         .then((response) => response.json())
//         .then((responseJSON) => sendResponse(responseJSON))
//         .catch((error) => {
//           console.error("Error:", error);
//           sendResponse({ error: "Failed to fetch SVG" });
//         });

//       return true;
//     }
//   }
// });

/// <reference types="chrome" />

chrome.action.onClicked.addListener((tab) => {
  chrome.tabs.sendMessage(tab.id, { type: "PROCESS_SVGS" });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case "FETCH_CURRICULUM": {
      const { svgHTML } = message.payload;

      fetch("http://localhost:8000/api/analyze-graph", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ svgHTML: svgHTML }),
      })
        .then((response) => response.json())
        .then((responseJSON) => sendResponse(responseJSON))
        .catch((error) => {
          console.error("Error:", error);
          sendResponse({ error: "Failed to fetch curriculum" });
        });

      return true;
    }

    case "FETCH_SVG": {
      const { svgHTML, topic } = message.payload;

      fetch("http://localhost:8000/api/update-svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ svgHTML: svgHTML, topic: topic }),
      })
        .then((response) => response.json())
        .then((responseJSON) => sendResponse(responseJSON))
        .catch((error) => {
          console.error("Error:", error);
          sendResponse({ error: "Failed to fetch SVG" });
        });

      return true;
    }

    case "ASK_QUESTION": {
      const { question, topic } = message.payload;

      fetch("http://localhost:8000/api/ask-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, topic }),
      })
        .then((response) => response.json())
        .then((responseJSON) => sendResponse(responseJSON))
        .catch((error) => {
          console.error("Error:", error);
          sendResponse({ error: "Failed to get answer" });
        });

      return true;
    }
  }
});

