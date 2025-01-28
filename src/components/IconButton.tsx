import icon from "./expert_process_button_icon.png";
import React from "react";

interface IconButtonProps {
  key: any;
  onClick: () => void;
}

const IconButton: React.FC<IconButtonProps> = ({ key, onClick }) => {
  return (
    <button
      key={`icon-button-${key}`}
      className={"data-expert-process-button"}
      style={{
        position: "absolute",
        zIndex: 1000,
      }}
      onClick={onClick}
    >
      <img src={icon} />
    </button>
  );
};

export default IconButton;
