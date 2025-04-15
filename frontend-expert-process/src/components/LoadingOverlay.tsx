import React from "react";

interface LoadingOverlayProps {
  message: string;
  onClose: () => void;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message = "Loading...",
  onClose,
}) => {
  return (
    <div className="fixed top-0 left-0 z-[9999999999] flex h-screen w-screen items-center justify-center bg-black/70 text-2xl text-white">
      {/* X button to close the overlay */}
      <button
        className="absolute top-4 right-4 cursor-pointer text-3xl font-bold text-white hover:opacity-75"
        onClick={onClose}
      >
        &times;
      </button>
      {message}
    </div>
  );
};

export default LoadingOverlay;
