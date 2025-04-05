import { useEffect, useState } from "react";
import ResultsPage from "./page/ResultsPage";
import FallbackPage from "./page/FallbackPage";
import LoadingOverlay from "./components/LoadingOverlay";
import { Curriculum, Message } from "./types";

const App = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [curriculum, setCurriculum] = useState<Curriculum>([]);
  const [elementHTML, setElementHTML] = useState<string>("");
  const [graphId, setGraphId] = useState<string>("");
  const [page, setPage] = useState<string>("");

  const fetchData = () => {
    if (!elementHTML) return; // No element available

    setLoading(true);

    fetch("http://localhost:8000/api/analyze-graph", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: elementHTML }),
    })
      .then((response) => response.json())
      .then((responseJSON) => setCurriculum(responseJSON.curriculum))
      .catch((error) => setError(error.message))
      .finally(() => {
        setLoading(false);
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const tabId = tabs[0]?.id;
          if (tabId) {
            chrome.tabs.sendMessage(tabId, {
              type: "ENABLE_BUTTONS",
            });
          }
        });
      });
  };

  // Handle the message event and set the elementHTML
  useEffect(() => {
    const handleMessage = ({ type, payload }: Message) => {
      if (type === "RECEIVE_ELEMENT") {
        setElementHTML(payload.elementHTML);
        setGraphId(payload.graphId);
        setPage(payload.page);
      }
    };
    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  // Fetch the data when elementHTML changes
  useEffect(fetchData, [elementHTML]);

  // Display loading overlay if loading or fetch error occurred
  if (loading) return <LoadingOverlay />;
  if (error)
    return <div style={{ color: "red", padding: "20px" }}>Error: {error}</div>;

  // Render the fetched curriculum or fallback if not fetched
  return curriculum && elementHTML ? (
    <ResultsPage curriculum={curriculum} elementHTML={elementHTML} graphId={graphId} page={page}/>
  ) : (
    <FallbackPage />
  );
};

export default App;
