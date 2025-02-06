import ReactDOM from "react-dom";
import { useEffect, useState } from "react";
import Overlay from "./components/Overlay";
import IconButton from "./components/IconButton";

const App = () => {
  const [buttons, setButtons] = useState<JSX.Element[]>([]);
  const [overlayContent, setOverlayContent] = useState<string | null>(null);
  const [selectedGraph, setSelectedGraph] = useState<SVGSVGElement>();

  useEffect(() => {
    const buttonContainer = document.getElementById("expert-process-root")!;

    const graphs = document.getElementsByTagName("svg");

    // Create buttons for each graph and save them
    const buttonsToRender = Array.from(graphs).map((graph, index) => {
      const position = graph.getBoundingClientRect();

      return ReactDOM.createPortal(
        <IconButton
          key={`icon-button-${index}`}
          onClick={() => {
            chrome.runtime.sendMessage(
              {
                type: "ANALYZE_GRAPH",
                payload: {
                  type: "svg",
                  data: graph.outerHTML,
                },
              },
              (response) => {
                console.log("Backend Result:", response.data);
              }
            );

            setOverlayContent(`Details for Graph ${graph.id}: \n${graph}`);
            setSelectedGraph(graph);
          }}
          position={position}
        />,
        buttonContainer
      );
    });

    setButtons(buttonsToRender);
  }, []);

  return (
    <>
      {/* Render Buttons */}
      {buttons}

      {/* Render Overlay */}
      {overlayContent && (
        <Overlay>
          <div style={{ fontSize: "20px", marginBottom: "20px" }}>
            {overlayContent}
          </div>
          {selectedGraph ? (
            <div
              id="graph-container"
              dangerouslySetInnerHTML={{
                __html: selectedGraph.outerHTML,
              }}
            />
          ) : null}
          <button
            onClick={() => {
              setOverlayContent(null);
            }}
          >
            Close
          </button>
        </Overlay>
      )}
    </>
  );
};

export default App;
