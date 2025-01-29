import icon from "./expert_process_button_icon.png";
import React from "react";

interface IconButtonProps {
  key: any;
  onClick: () => void;
  position: DOMRect;
}

const IconButton: React.FC<IconButtonProps> = ({ key, onClick, position }) => {
  return (
    <img
      key={`icon-button-${key}`}
      className={"data-expert-process-button"}
      style={{
        zIndex: 1000,
        top: position.top,
        left: position.left,
        color: "transparent",
        width: "50px",
        cursor: "pointer",
      }}
      onClick={onClick}
      src={icon}
    ></img>
  );
};

export default IconButton;
