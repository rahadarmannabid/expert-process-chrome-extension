import LoadingOverlay from "./components/LoadingOverlay";
import { useEffect, useState } from "react";
import { closeReactApp, openReactApp, sendChromeMessage } from "./utils";
import Spotlight from "./components/SpotLight";
import { RawTopic, Topic } from "./types";

interface DisplayDataProps {
  svgId: string;
  topics: Topic[];
}

const DisplayData: React.FC<DisplayDataProps> = ({ svgId, topics }) => {
  useEffect(() => {
    console.log("DisplayData mounted");
  }, []);

  return (
    <>
      {/* Only add the spotlight if a svgId exists */}
      <Spotlight svgId={svgId} />
      <div>{topics.toString()}</div>
    </>
  );
};

const App = () => {
  const [svgId, setSvgId] = useState("");
  const [loading, setLoading] = useState(true);
  const [topics, setTopics] = useState<Topic[]>([]);

  useEffect(() => {
    // Single async handler for storage changes
    const handleStorageChange = async (changes: any) => {
      console.log("Changes", changes);
      if (changes.isOpen?.newValue) {
        openReactApp();

        if (changes.svgId) {
          const svgIdValue = changes.svgId.newValue;
          console.log("svgId changed, fetching new data for", svgIdValue);

          // Locate the SVG element in the document
          const originalSvg = document.querySelector(
            `svg[data-expert-graph-id="${svgIdValue}"]`,
          );
          if (!originalSvg) {
            console.error("SVG not found");
            return;
          }

          // Update state to indicate a new svgId is loading
          setSvgId(svgIdValue);
          setLoading(true);

          try {
            // First, fetch the topics (curriculum) data
            const curriculumResponse = await sendChromeMessage({
              type: "FETCH_CURRICULUM",
              payload: { svgHTML: originalSvg.outerHTML },
            });

            const fetchedTopics: Topic[] = curriculumResponse.curriculum.map(
              (topic: RawTopic) => ({
                ...topic,
                svgStatus: "idle", // Default value for svgStatus
                newSvg: "", // Default value for newSvg
              }),
            );

            console.log("Topics response", fetchedTopics);

            // Update state with the fetched topics
            setTopics(fetchedTopics);
            setLoading(false);

            // Then, fetch the first SVG for faster loading based on the first topic
            const svgResponse = await sendChromeMessage({
              type: "FETCH_SVG",
              payload: {
                svgHTML: originalSvg.outerHTML,
                topic: fetchedTopics[0],
              },
            });

            const newSvg: string = svgResponse.updatedSvg;
            console.log("SVG response", newSvg);

            // Update the first topic with the new SVG details and status
            setTopics([
              { ...fetchedTopics[0], svgStatus: "success", newSvg: newSvg },
              ...fetchedTopics.slice(1),
            ]);
          } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
          }
        }
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.onChanged.removeListener(handleStorageChange);
  }, []);

  return (
    <div>
      {loading ? (
        <LoadingOverlay
          message={svgId ? svgId : "Not set"}
          onClose={closeReactApp}
        />
      ) : (
        <DisplayData svgId={svgId} topics={topics} />
      )}
    </div>
  );
};

export default App;
