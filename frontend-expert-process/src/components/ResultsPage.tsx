import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "../store";
import Button from "./Button";
import Card from "./Card";

const ResultsPage = () => {
  const dispatch = useDispatch();
  const selectedTopic = useSelector((store) => store.selectedTopic);
  const { updatedSvg, curriculum } = useSelector((store) => store.fetchedData);
  const currentTopicSvg = selectedTopic?.updatedSvg || updatedSvg;
  const [loading, setLoading] = useState(false);

  // Fetch Updated SVG when topic changes
  useEffect(() => {
    if (!chrome.runtime || !selectedTopic || selectedTopic.updatedSvg) return; // Prevent unnecessary fetches

    console.log("Fetching updated SVG for topic:", selectedTopic.name);
    setLoading(true);
    
    chrome.runtime.sendMessage(
      {
        type: "FETCH_UPDATED_SVG",
        payload: {
          selectedTopic,
        },
      },
      (response) => {
        setLoading(false);
        if (response.status) {
          dispatch({
            type: "setSelectedTopic",
            payload: {
              ...selectedTopic,
              updatedSvg: response.updatedSvg,
            },
          });
        }
      }
    );
  }, [selectedTopic, dispatch]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-around bg-gray-100 p-4">
      <Card className="max-h-1/2 relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-50">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          </div>
        )}
        <div
          className="fetched-svg-container"
          dangerouslySetInnerHTML={{
            __html: currentTopicSvg,
          }}
        />
      </Card>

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
              {curriculum.map((topic, index) => (
                <div key={index} className="relative mb-4 flex">
                  {/* Side Dot */}
                  <div
                    className={`absolute top-1 -left-2 h-4 w-4 rounded-full ${
                      selectedTopic?.name === topic.name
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
                    <Button
                      onClick={() => {
                        dispatch({
                          type: "setSelectedTopic",
                          payload: topic,
                        });
                      }}
                    >
                      Explanation
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {selectedTopic && (
          <Card className="absolute top-0 flex h-full flex-col md:relative">
            <div className="mb-4 flex justify-between">
              <h5 className="mr-4 text-xl font-semibold text-slate-800">
                {selectedTopic.explanation.title}
              </h5>
              <Button
                onClick={() =>
                  dispatch({ type: "setSelectedTopic", payload: null })
                }
              >
                Close
              </Button>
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
