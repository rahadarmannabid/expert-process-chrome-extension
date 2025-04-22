import Button from "./components/Button";
import Card from "./components/Card";
import { Topic } from "./types";
import { marked } from "marked";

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
  const [userQuestion, setUserQuestion] = useState("");
  const [qaPairs, setQaPairs] = useState<{ question: string; answer: string }[]>([]);

  const handleTopicSelection = async (topic: Topic) => {
    const currentSvgId = selectedCurriculum.svgId;
    markTopicVisited(currentSvgId, topic.name);
    setSelectedTopic(topic.name);

    switch (topic.svgStatus) {
      case "idle": {
        updateTopic(currentSvgId, { ...topic, svgStatus: "loading" });
        const svgElement = getSvgReference(currentSvgId);
        if (!svgElement) return;
        try {
          const response = await sendChromeMessage({
            type: "FETCH_SVG",
            payload: { svgHTML: svgElement.outerHTML, topic },
          });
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
      case "loading":
        break;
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
      case "failure":
        break;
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
    setQaPairs([]); // reset Q&A when explanation is closed
  };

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
            <div className="relative h-full overflow-auto px-4">
              {selectedCurriculum.topics.map((topic: Topic) => (
                <div key={topic.name} className="relative mb-4 flex">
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
                      <p className="text-sm text-gray-600">{topic.description}</p>
                    </div>
                    <Button onClick={() => handleTopicSelection(topic)}>Explanation</Button>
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

            {/* <div
              className="overflow-auto leading-normal font-light text-slate-600 mb-4"
              dangerouslySetInnerHTML={{
                __html: selectedTopic.explanation.content as string,
              }}
            /> */}
            <div
            className="overflow-auto leading-normal font-light text-slate-600 mb-4"
            dangerouslySetInnerHTML={{
            __html: marked.parse(selectedTopic.explanation.content || ""),
            }}
/>


            {/* Q&A Block */}
            {qaPairs.length > 0 && (
              <div className="overflow-auto leading-normal font-light text-yellow-900 mb-4 pr-2">
                {qaPairs.map((pair, index) => (
                  <div
                    key={index}
                    className="mb-3 rounded-md border border-yellow-300 bg-yellow-50 p-3"
                  >
                    <p className="font-medium">Q: {pair.question}</p>
                    <p className="mt-1 text-sm whitespace-pre-line">A: {pair.answer}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Ask a Question Bar */}
            <div className="mt-auto flex justify-center">
              <div className="w-full max-w-xl rounded-lg bg-yellow-100 p-4 shadow-[0_0_10px_rgba(255,215,0,0.4)]">
                <label
                  htmlFor="user-question"
                  className="block font-medium text-slate-800 mb-2 text-center"
                >
                  Have a question about this topic?
                </label>
                <div className="flex gap-2">
                  <input
                    id="user-question"
                    type="text"
                    value={userQuestion}
                    onChange={(e) => setUserQuestion(e.target.value)}
                    placeholder="Ask a follow-up question..."
                    className="flex-1 rounded-md border border-yellow-300 px-3 py-2 text-sm shadow-sm focus:border-yellow-500 focus:outline-none focus:ring-1 focus:ring-yellow-500 bg-white"
                  />
                  <button
                    onClick={async () => {
                      if (userQuestion.trim()) {
                        const response = await sendChromeMessage({
                          type: "ASK_QUESTION",
                          payload: {
                            question: userQuestion,
                            topic: selectedTopic,
                          },
                        });

                        setQaPairs([
                          {
                            question: userQuestion,
                            answer:
                              response.answer ||
                              "Sorry, I couldn’t get an answer.",
                          },
                        ]);

                        setUserQuestion("");
                      }
                    }}
                    className="rounded-md bg-yellow-400 hover:bg-yellow-500 text-white font-semibold px-4 py-2 shadow-md transition-shadow duration-200"
                  >
                    Ask
                  </button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
