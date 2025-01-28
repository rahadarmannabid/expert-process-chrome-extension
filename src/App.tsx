import ReactDOM from "react-dom";
import { useEffect, useState } from "react";
import Overlay from "./components/Overlay";
import IconButton from "./components/IconButton";

const App = () => {
  const [buttons, setButtons] = useState<JSX.Element[]>([]);
  const [overlayContent, setOverlayContent] = useState<string | null>(null);

  useEffect(() => {
    const graphs = Array.from(document.getElementsByTagName("svg"));

    const buttonsToRender = graphs.map((graph, index) => {
      return ReactDOM.createPortal(
        <IconButton
          key={index}
          onClick={() => {
            setOverlayContent(`Details for Graph ${graph.id}: \n${graph}`);
          }}
        />,
        graph
      );
    });

    setButtons(buttonsToRender); // Store the buttons to render
  }, []);

  return (
    <>
      {/* Render Buttons */}
      {buttons}

      {/* Render Overlay */}
      {overlayContent && (
        <Overlay>
          <div style={{ fontSize: "20px", marginBottom: "20px" }}>
            <pre>{overlayContent}</pre>
          </div>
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
