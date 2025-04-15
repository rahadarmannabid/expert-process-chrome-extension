import { closeReactApp, getSvgReference } from "../utils";
import CloseIcon from "./CloseIcon";

interface SpotlightProps {
  svgId: string;
}

const Spotlight: React.FC<SpotlightProps> = ({ svgId }) => {
  const svgElement = getSvgReference(svgId);
  if (!svgElement) return null;

  const rect = svgElement.getBoundingClientRect();

  return (
    <div>
      <div
        style={{
          position: "fixed",
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          boxShadow: "0 0 0 99999px rgba(0, 0, 0, 0.8)",
          pointerEvents: "none",
        }}
      />
      <button
        className="fixed top-4 right-4 hover:cursor-grab"
        onClick={closeReactApp}
      >
        <CloseIcon size={50} />
      </button>
    </div>
  );
};

export default Spotlight;
