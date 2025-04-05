import { FC, useEffect, useState } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import LoadingOverlay from "../components/LoadingOverlay";
import { CurriculumTopic } from "../types";

interface ResultsPageProps {
  curriculum: CurriculumTopic[];
  elementHTML: string;
  graphId: string;
  page: string;
}

const ResultsPage: FC<ResultsPageProps> = ({
  curriculum,
  elementHTML,
  graphId,
  page,
}) => {
  const [loading, setLoading] = useState(false);
  const [fetchedSvg, setFetchedSvg] = useState<string | null>(null);
  const [currentTopic, setCurrentTopic] = useState<CurriculumTopic | null>(
    null,
  );
  const [svgCache, setSvgCache] = useState<Record<string, string>>({});
  const [selectedTopics, setSelectedTopics] = useState<CurriculumTopic[]>([]);

  // Fetch Updated SVG when the topic changes, only if it's not cached
  useEffect(() => {
    if (!currentTopic) return;

    const cachedSvg = svgCache[currentTopic.name];
    if (cachedSvg) return setFetchedSvg(cachedSvg);

    setLoading(true);

    fetch("http://localhost:8000/api/update-svg", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentTopic),
    })
      .then((response) => response.json())
      .then((data) => {
        setFetchedSvg(data.updatedSvg);
        setSvgCache((prevCache) => ({
          ...prevCache,
          [currentTopic.name]: data.updatedSvg,
        }));
      })
      .catch((error) => {
        console.error("Error fetching updated SVG:", error);
        setFetchedSvg(null);
      })
      .finally(() => setLoading(false));
  }, [currentTopic]);

  useEffect(() => {
    if (fetchedSvg === null) return;
    const updateSvg = async () => {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          type: "REPLACE_SVG",
          payload: { newSvg: fetchedSvg, graphId, page },
        });
      } else {
        console.error("No active tab found.");
      }
    };
    updateSvg();
  }, [fetchedSvg]);

  const handleExplanationClick = (topic: CurriculumTopic) => {
    setCurrentTopic(topic);
    setSelectedTopics((prev) =>
      prev.some((t) => t.name === topic.name) ? prev : [...prev, topic],
    );
  };
  const handleCloseClick = () => {
    setCurrentTopic(null);
    setFetchedSvg(null);
  };

  const selectedTopicNames = new Set(selectedTopics.map((t) => t.name));

  return (
    <div className="flex h-screen w-full flex-col items-center justify-around bg-gray-100 p-4">
      {/* SVG Display Card */}
      <Card className="max-h-1/2">
        <div className="relative h-full w-full">
          {loading ? (
            <LoadingOverlay />
          ) : (
            <div
              className="fetched-svg-container"
              dangerouslySetInnerHTML={{
                __html: fetchedSvg ?? elementHTML,
              }}
            />
          )}
        </div>
      </Card>

      {/* Curriculum Section */}
      <div className="relative flex max-h-1/2">
        <Card className="flex h-full flex-col">
          <h2 className="mb-4 text-center text-xl font-bold">Curriculum</h2>
          <input
            type="text"
            placeholder="Search topic"
            className="mb-4 w-full rounded-lg border p-2 text-gray-500"
          />
          <div className="relative overflow-hidden">
            <div className="absolute top-0 bottom-0 left-[15px] w-0.5 bg-gray-300" />
            {/* Curriculum List */}
            <div className="relative h-full overflow-auto px-4">
              {curriculum.map((topic) => (
                <div key={topic.name} className="relative mb-4 flex">
                  {/* Side Dot Indicator */}
                  <div
                    className={`absolute top-1 -left-2 h-4 w-4 rounded-full ${
                      selectedTopicNames.has(topic.name)
                        ? "bg-blue-500"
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
                    <Button onClick={() => handleExplanationClick(topic)}>
                      Explanation
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Explanation Card */}
        {currentTopic && (
          <Card className="absolute top-0 flex h-full flex-col md:relative">
            <div className="mb-4 flex justify-between">
              <h5 className="mr-4 text-xl font-semibold text-slate-800">
                {currentTopic.explanation.title}
              </h5>
              <Button onClick={handleCloseClick}>Close</Button>
            </div>
            <p className="overflow-auto leading-normal font-light text-slate-600">
              {currentTopic.explanation.content}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
