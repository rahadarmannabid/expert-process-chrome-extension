import { closeReactApp } from "../utils";
import CloseIcon from "./CloseIcon";

interface SpotlightProps {
  svgId: string;
}

const Spotlight: React.FC<SpotlightProps> = ({ svgId }) => {
  // Find the SVG element by its data attribute
  const svgElement = document.querySelector(
    `svg[data-expert-graph-id="${svgId}"]`,
  ) as HTMLElement;

  // If the SVG element is not found, return null
  if (!svgElement) return;

  // Get the bounding rectangle of the SVG element
  const rect = svgElement.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Compute mask areas for top, bottom, left, and right
  const maskAreas = [
    {
      // Top mask: covers area above the SVG
      left: 0,
      top: 0,
      width: vw,
      height: rect.top,
    },
    {
      // Bottom mask: covers area below the SVG
      left: 0,
      top: rect.bottom,
      width: vw,
      height: vh - rect.bottom,
    },
    {
      // Left mask: covers area to the left of the SVG
      left: 0,
      top: rect.top,
      width: rect.left,
      height: rect.height,
    },
    {
      // Right mask: covers area to the right of the SVG
      left: rect.right,
      top: rect.top,
      width: vw - rect.right,
      height: rect.height,
    },
  ];

  return (
    <>
      {maskAreas.map((area, index) => (
        <div
          key={index}
          className="pointer-events-none fixed z-[9999999999] bg-black opacity-70"
          style={{
            left: `${area.left}px`,
            top: `${area.top}px`,
            width: `${area.width}px`,
            height: `${area.height}px`,
          }}
        />
      ))}
      <button
        className="fixed top-4 right-4 z-[9999999999] cursor-pointer rounded-full"
        onClick={closeReactApp}
      >
        <CloseIcon size={50} />
      </button>
    </>
  );
};

export default Spotlight;
