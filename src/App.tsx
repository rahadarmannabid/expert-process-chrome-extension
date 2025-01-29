import ReactDOM from "react-dom";
import { useEffect, useState } from "react";
import Overlay from "./components/Overlay";
import icon from "./expert_process_button_icon.png";

const App = () => {
  const [buttons, setButtons] = useState<JSX.Element[]>([]);
  const [overlayContent, setOverlayContent] = useState<string | null>(null);

  useEffect(() => {
    const buttonContainer = document.getElementById("expert-process-root")!;

    const graphs = document.getElementsByTagName("svg");

    const buttonsToRender = Array.from(graphs).map((graph, index) => {
      const position = graph.getBoundingClientRect();

      return ReactDOM.createPortal(
        <img
          key={`icon-button-${index}`}
          className={"data-expert-process-button"}
          style={{
            position: "absolute",
            zIndex: 1000,
            top: `${position.top + window.scrollY}px`,
            left: `${position.left + window.scrollX}px`,
            color: "transparent",
            width: "50px",
            cursor: "pointer",
          }}
          onClick={() => {
            setOverlayContent(`Details for Graph ${graph.id}: \n${graph}`);
          }}
          src={icon}
        ></img>,

        buttonContainer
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
