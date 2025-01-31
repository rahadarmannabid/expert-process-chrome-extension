import React from "react";
import icon from "../assets/icon-48.png";

interface IconButtonProps {
  onClick: () => void;
  position: DOMRect;
}

const IconButton: React.FC<IconButtonProps> = ({  onClick, position }) => {
  return (
    <img
      className="expert-process-icon-button"
      src={icon}
      alt="Icon"
      style={{
        position: "absolute",
        zIndex: 1000,
        top: `${position.top+window.scrollY}px`,
        left: `${position.left+window.scrollX}px`,
        width: "48px",
        height: "48px",
        cursor: "pointer",
      }}
      onClick={onClick}
    />
  );
};

export default IconButton;
