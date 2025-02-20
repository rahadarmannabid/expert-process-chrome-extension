// Explanaton Button
import { useState } from "react";

const App = () => {
  const [display, setDisplay] = useState(false);
  const [showBasicsExplanation, setShowBasicsExplanation] = useState(false);
  const [showIntermediateExplanation, setShowIntermediateExplanation] = useState(false);
  const [showExpertExplanation, setShowExpertExplanation] = useState(false);

  chrome.runtime.onMessage.addListener(({ type }: { type: string }) => {
    if (type === "SHOW_OVERLAY") setDisplay(true);
  });

  return (
    <div>
      {display && (
        <div style={{
          position: "fixed",
          top: "20px",
          left: "20px",
          width: "300px",
          backgroundColor: "#f4f4f4",
          boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.1)",
          zIndex: 10000,
          padding: "20px",
          borderRadius: "8px",
          overflowY: "auto",
          maxHeight: "80vh",
        }}>
          <h2 style={{ marginBottom: "20px", fontSize: "18px", fontWeight: "bold" }}>Curriculum</h2>

          {/* Basics Section */}
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{ fontSize: "16px", marginBottom: "10px" }}>Basics</h3>
            <button
              style={{
                padding: "5px 10px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
              onClick={() => setShowBasicsExplanation(!showBasicsExplanation)}
            >
              Explanation
            </button>
            {showBasicsExplanation && (
              <div style={{
                marginTop: "10px",
                padding: "10px",
                backgroundColor: "#e9ecef",
                borderRadius: "4px",
                fontSize: "14px",
              }}>
                This function utilizes recursion to break a problem into smaller, manageable subproblems, which is a common strategy in algorithm design.
              </div>
            )}
          </div>

          {/* Intermediate Section */}
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{ fontSize: "16px", marginBottom: "10px" }}>Intermediate</h3>
            <button
              style={{
                padding: "5px 10px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
              onClick={() => setShowIntermediateExplanation(!showIntermediateExplanation)}
            >
              Explanation
            </button>
            {showIntermediateExplanation && (
              <div style={{
                marginTop: "10px",
                padding: "10px",
                backgroundColor: "#e9ecef",
                borderRadius: "4px",
                fontSize: "14px",
              }}>
                This function utilizes recursion to break a problem into smaller, manageable subproblems, which is a common strategy in algorithm design.
              </div>
            )}
          </div>

          {/* Expert Section */}
          <div style={{ marginBottom: "15px" }}>
            <h3 style={{ fontSize: "16px", marginBottom: "10px" }}>Expert</h3>
            <button
              style={{
                padding: "5px 10px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
              onClick={() => setShowExpertExplanation(!showExpertExplanation)}
            >
              Explanation
            </button>
            {showExpertExplanation && (
              <div style={{
                marginTop: "10px",
                padding: "10px",
                backgroundColor: "#e9ecef",
                borderRadius: "4px",
                fontSize: "14px",
              }}>
                This function utilizes recursion to break a problem into smaller, manageable subproblems, which is a common strategy in algorithm design.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;