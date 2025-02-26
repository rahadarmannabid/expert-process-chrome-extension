import { useState, useEffect } from "react";
import ReactDOM from "react-dom";

interface Message {
  type: string;
  payload: any;
}

interface ParentElementData {
  element: Element | null;
  rect: DOMRect;
}

interface FetchedData {
  updatedSvg: string;
  explanations: string;
  scaffolding: string;
}

interface OverlayContainerProps {
  children: React.ReactNode;
  onClose: () => void;
  style: React.CSSProperties;
}

const OverlayContainer: React.FC<OverlayContainerProps> = ({
  children,
  onClose,
  style,
}) => (
  <div
    style={{
      position: "fixed",
      background: "red",
      zIndex: 9999,
      padding: "10px",
      ...style,
    }}
  >
    <button
      onClick={onClose}
      style={{
        position: "absolute",
        top: "5px",
        right: "5px",
        background: "white",
        border: "none",
        cursor: "pointer",
      }}
    >
      ❌
    </button>
    {children}
  </div>
);

const App = () => {
  const [parentData, setParentData] = useState<ParentElementData | null>(null);
  const [showComponents, setShowComponents] = useState<boolean>(true);
  const [fetchedData, setFetchedData] = useState<FetchedData | null>(null);

  useEffect(() => {
    const messageListener = ({ type, payload }: Message) => {
      if (type === "PLACE_COMPONENTS") {
        const svgParentElement = document.querySelector(
          `[data-expert-svg-parent-id="${payload.parentElementId}"]`
        ) as HTMLElement;
        if (svgParentElement) {
          setParentData({
            element: svgParentElement,
            rect: svgParentElement.getBoundingClientRect(),
          });
          setShowComponents(true);
        }
      } else if (type === "DISPLAY_DATA") {
        setFetchedData(payload as FetchedData);
      }
    };

    chrome.runtime.onMessage.addListener(messageListener);
    return () => chrome.runtime.onMessage.removeListener(messageListener);
  }, []);

  useEffect(() => {
    const svgElement = document.getElementById("expert-process-backend-svg");
    if (svgElement) {
      svgElement.style.visibility = "visible";
    }
  }, [fetchedData]);

  const handleClose = () => {
    setShowComponents(false);
    document.documentElement.style.overflow = "";
    document
      .querySelectorAll("#expert-process-overlay")
      .forEach((el) => el.remove());
    if (parentData?.element) {
      (parentData.element as HTMLElement).style.transform = "scale(1)";
    }
    const svgElement = document.getElementById("expert-process-backend-svg");
    if (svgElement) {
      svgElement.style.visibility = "hidden";
    }
  };

  return (
    <>
      {parentData &&
        showComponents &&
        ReactDOM.createPortal(
          <OverlayContainer
            onClose={handleClose}
            style={{
              top: `${parentData.rect.bottom + 20}px`,
              left: `${parentData.rect.left}px`,
              width: `${parentData.rect.width}px`,
              height: `${window.innerHeight - parentData.rect.bottom - 20}px`,
            }}
          >
            <h1>This is the explanation</h1>
            {fetchedData && <p>{fetchedData.explanations}</p>}
          </OverlayContainer>,
          document.documentElement
        )}
      {fetchedData &&
        ReactDOM.createPortal(
          <div
            id="expert-process-backend-svg"
            style={{
              position: "fixed",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 9999,
            }}
            dangerouslySetInnerHTML={{ __html: fetchedData.updatedSvg || "" }}
          ></div>,
          document.documentElement
        )}
    </>
  );
};

export default App;
