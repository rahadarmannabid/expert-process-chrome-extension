import Button from "./components/Button";
import Card from "./components/Card";
import { Topic } from "./types";
import {
  closeReactApp,
  deleteSvgCopies,
  getSvgReference,
  sendChromeMessage,
} from "./utils";
import { useCurriculumContext } from "./context/CurriculumContext";
import Spotlight from "./components/SpotLight";
import { useState } from "react";

const ResultsPage = () => {
  const {
    setSelectedTopic,
    updateTopic,
    getSelectedCurriculum,
    markTopicVisited,
    isTopicVisited,
    getSelectedTopic,
  } = useCurriculumContext();

  const selectedCurriculum = getSelectedCurriculum();
  const selectedTopic = getSelectedTopic();

  if (!selectedCurriculum) return null;

  const [displayCopy, setDisplayCopy] = useState(false);

  // Handle topic selection: mark the topic as visited and update its status.
  const handleTopicSelection = async (topic: Topic) => {
    const currentSvgId = selectedCurriculum.svgId;
    // Mark the topic as visited once.
    markTopicVisited(currentSvgId, topic.name);
    // Update the selected topic in context.
    setSelectedTopic(topic.name);

    // Determine action based on the topic's current status.
    switch (topic.svgStatus) {
      case "idle": {
        // Update topic status to "loading"
        updateTopic(currentSvgId, { ...topic, svgStatus: "loading" });
        const svgElement = getSvgReference(currentSvgId);
        if (!svgElement) return;
        try {
          const response = await sendChromeMessage({
            type: "FETCH_SVG",
            payload: { svgHTML: svgElement.outerHTML, topic },
          });
          // Update the topic with new SVG and mark as "success"
          updateTopic(currentSvgId, {
            ...topic,
            svgStatus: "success",
            newSvg: response.updatedSvg.trim(),
          });

          const template = document.createElement("template");
          template.innerHTML = response.updatedSvg.trim();
          const svgCopy = template.content.querySelector("svg");
          if (!svgCopy) return null;

          svgCopy.setAttribute("data-expert-svg-copy-id", currentSvgId);
          svgElement.parentNode?.insertBefore(svgCopy, svgElement);
          svgElement.style.display = "none";

          setDisplayCopy(true);
        } catch (error) {
          updateTopic(currentSvgId, { ...topic, svgStatus: "failure" });
        }
        break;
      }
      case "loading": {
        // Do nothing if already loading.
        break;
      }
      case "success": {
        deleteSvgCopies();
        const svgElement = getSvgReference(currentSvgId);
        if (!svgElement) return;

        const template = document.createElement("template");
        template.innerHTML = topic.newSvg;
        const svgCopy = template.content.querySelector("svg");
        if (!svgCopy) return null;

        svgCopy.setAttribute("data-expert-svg-copy-id", currentSvgId);
        svgElement.parentNode?.insertBefore(svgCopy, svgElement);
        svgElement.style.display = "none";

        setDisplayCopy(true);
        break;
      }
      case "failure": {
        // Optionally, you could allow a retry here.
        break;
      }
      default:
        break;
    }
  };

  const handleExplanationClose = () => {
    const copySvg = getSvgReference(selectedCurriculum.svgId, true)!;
    if (copySvg) {
      const originalSvg = copySvg.nextElementSibling as SVGSVGElement;
      originalSvg.style.display = "";
      copySvg.remove();
    }

    setSelectedTopic(undefined);
    setDisplayCopy(false);
  };

  // Calculate the position of the SVG element at render time.
  const svgElement = getSvgReference(selectedCurriculum.svgId);
  const position = svgElement ? svgElement.getBoundingClientRect().bottom : 0;

  return (
    <div>
      <Spotlight
        svgId={selectedCurriculum.svgId}
        copy={displayCopy}
        onClose={() => {
          handleExplanationClose();
          closeReactApp();
        }}
        loading={!!(selectedTopic && selectedTopic.svgStatus === "loading")}
      />
      <div
        className="fixed flex w-full flex-row items-center justify-around gap-4 p-4"
        style={{
          top: `${position}px`,
          height: `${window.innerHeight - position}px`,
        }}
      >
        {/* Curriculum Section */}
        <Card className="flex h-full flex-1 flex-col">
          <h2 className="mb-4 text-center text-xl font-bold">Topics</h2>

          <div className="relative overflow-hidden">
            <div className="absolute top-0 bottom-0 left-[15px] w-0.5 bg-gray-300" />
            {/* Topics List */}
            <div className="relative h-full overflow-auto px-4">
              {selectedCurriculum.topics.map((topic: Topic) => (
                <div key={topic.name} className="relative mb-4 flex">
                  {/* Side Dot Indicator */}
                  <div
                    className={`absolute top-1 -left-2 h-4 w-4 rounded-full ${
                      isTopicVisited(selectedCurriculum.svgId, topic.name)
                        ? selectedTopic && selectedTopic.name === topic.name
                          ? "bg-green-500"
                          : "bg-blue-500"
                        : "bg-gray-300"
                    }`}
                  />
                  <div className="flex w-full justify-between">
                    <div className="mx-4">
                      <p className="font-semibold">{topic.name}:</p>
                      <p className="text-sm text-gray-600">
                        {topic.description}
                      </p>
                    </div>
                    <Button onClick={() => handleTopicSelection(topic)}>
                      Explanation
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Explanation Section */}
        {selectedTopic && (
          <Card className="flex h-full flex-1 flex-col">
            <div className="mb-4 flex justify-between">
              <h5 className="mr-4 text-xl font-semibold text-slate-800">
                {selectedTopic.explanation.title}
              </h5>
              <Button onClick={handleExplanationClose}>Close</Button>
            </div>
            <p className="overflow-auto leading-normal font-light text-slate-600">
              {selectedTopic.explanation.content}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
