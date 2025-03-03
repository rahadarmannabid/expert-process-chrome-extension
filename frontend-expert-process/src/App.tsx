import { useEffect } from "react";
import FallbackPage from "./components/FallbackPage";
import { useDispatch, useSelector } from "./store";
import { Message } from "./types";
import ResultsPage from "./components/ResultsPage";
//import { backendData } from "./testData";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    //if (true) dispatch({ type: "setFetchedDataState", payload: backendData });

    if (chrome.runtime) {
      console.log("this is inside chrome.runtime");

      const handleMessage = ({ type, payload }: Message) => {
        if (type === "DISPLAY_DATA") {
          console.log(payload);
          dispatch({ type: "setFetchedDataState", payload });
        }
      };

      chrome.runtime.onMessage.addListener(handleMessage);
      return () => chrome.runtime.onMessage.removeListener(handleMessage);
    }
  }, []);

  const { status } = useSelector((store) => store.fetchedData);

  useEffect(() => console.log(status), [dispatch]);

  return status ? <ResultsPage /> : <FallbackPage />;
};

export default App;
