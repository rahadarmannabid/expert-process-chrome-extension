import { useState } from "react";

const App = () => {
  const [display, setDisplay] = useState(false);

  chrome.runtime.onMessage.addListener(({ type }: { type: string }) => {
    if (type === "SHOW_OVERLAY") setDisplay(true);
  });

  return <div>{display && <div>tdxrcftvjgybkhudjhsckbscsdhch</div>} </div>;
};

export default App;


