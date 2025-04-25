import { getSvgReference } from "../utils";
import CloseIcon from "./CloseIcon";

interface SpotlightProps {
  svgId: string;
  copy: boolean;
  loading: boolean;
  onClose: () => void;
}

const Spotlight: React.FC<SpotlightProps> = ({
  svgId,
  copy = false,
  loading = false,
  onClose,
}) => {
  const svgElement = getSvgReference(svgId, copy);
  if (!svgElement) return null;

  const rect = svgElement.getBoundingClientRect();
  const elementTopAbsolute = rect.top + window.pageYOffset;
  const offset = window.innerHeight * 0.2;

  window.scrollTo({
    top: elementTopAbsolute - offset,
    behavior: "instant",
  });

  return (
    <div>
      {/* Backdrop Overlay */}
      <div
        style={{
          position: "fixed",
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          boxShadow: "0 0 0 99999px rgba(0, 0, 0, 0.7)",
          pointerEvents: "none",
        }}
      />
{copy && (
  <div
    className="expert-highlight-box"
    style={{
      left: `${rect.left - 6}px`,
      top: `${rect.top - 40}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    }}
  >
    <div className="expert-highlight-box-label">
      <img
        src={chrome.runtime.getURL("icons/icon-48.png")}
        style={{ height: "20px", width: "20px" }}
      />
      Annotated Visualization
    </div>
  </div>
)}

{/* {copy && (
  <div
    className="expert-highlight-box"
    style={{
      left: `${rect.left - 40}px`,
      top: `${rect.top - 40}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    }}
  >
    <div className="expert-highlight-box-label">
      <img
        src={chrome.runtime.getURL("icons/icon-48.png")}
        style={{ height: "20px", width: "20px" }}
      />
      Expert Process
    </div>
  </div>
)} */}
      {/* Loading Spinner */}
      {loading && (
        <div
          className="flex items-center justify-center bg-black/70 text-2xl text-white"
          style={{
            position: "fixed",
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            pointerEvents: "none",
          }}
        >
          Loading...
        </div>
      )}

      <button
        className="fixed top-4 right-4 hover:cursor-grab"
        onClick={onClose}
      >
        <CloseIcon size={50} />
      </button>
    </div>
  );
};

export default Spotlight;
