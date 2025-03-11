import { useEffect, useState } from "react";
import FallbackPage from "./components/FallbackPage";
import { useDispatch, useSelector } from "./store";
import { Message } from "./types";
import ResultsPage from "./components/ResultsPage";
import LoadingOverlay from "./components/LoadingOverlay";

const App = () => {
  const dispatch = useDispatch();
  const [status, setStatus] = useState("init");

  useEffect(() => {
    if (!chrome.runtime) return; // Required to use "npm run dev" to build components

    const handleMessage = ({ type, payload }: Message) => {
      if (type === "DISPLAY_DATA") {
        dispatch({ type: "setFetchedDataState", payload });
      } else if (type === "FETCH_STATUS") {
        setStatus(payload);
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);
  const { status: fetched } = useSelector((store) => store.fetchedData);

  // When overlay is first opened
  if (status === "init") return <LoadingOverlay />;

  return (
    <>
      {status === "loading" && <LoadingOverlay />}
      {status === "success" || fetched ? <ResultsPage /> : <FallbackPage />}
    </>
  );
};

export default App;
