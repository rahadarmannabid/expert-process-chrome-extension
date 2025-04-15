// import { useEffect, useState } from "react";
// import Button from "./components/Button";
// import Card from "./components/Card";
// import { Topic } from "./types";
// import { getSvgReference, sendChromeMessage, switchSvg } from "./utils";

// const ResultsPage = () => {
//   const { selectedCurriculum } = useCurriculum();

//   if (!selectedCurriculum) return;
//   const [loading, setLoading] = useState(false);
//   const [svgCache, setSvgCache] = useState<Record<string, string>>({});

//   // Access the topic manager
//   const {
//     currentTopic,
//     setCurrentTopic,
//     updateTopic,
//     addVisitedTopic,
//     isTopicVisited,
//   } = useTopicManager();

//   // Example: When a topic is selected, update the current topic and mark it visited.
//   const handleTopicSelection = async (topic: Topic) => {
//     setLoading(true);
//     setCurrentTopic(topic);

//     if (!isTopicVisited(topic.name)) addVisitedTopic(topic.name);

//     if (topic.newSvg) {
//       switchSvg(selectedCurriculum.svgId, topic.newSvg);
//       setLoading(false);
//       return;
//     }

//     const svgElement = getSvgReference(selectedCurriculum.svgId);
//     if (!svgElement) return;

//     const newSvg = await sendChromeMessage({
//       type: "FETCH_SVG",
//       payload: { svgHTML: svgElement.outerHTML, topic: topic },
//     });

//     switchSvg(selectedCurriculum.svgId, newSvg.updatedSvg);
//     updateTopic;
//   };

//   // Example: Fetch an updated SVG for the current topic.
//   useEffect(() => {
//     if (!currentTopic) return;

//     const fetchUpdatedSvg = async () => {
//       const cachedSvg = svgCache[currentTopic.name];
//       if (cachedSvg) {
//         return;
//       }
//       setLoading(true);
//       const svgElement = getSvgReference(selectedCurriculum.svgId);
//       if (!svgElement) {
//         setLoading(false);
//         return; // Invalid SVG
//       }
//       try {
//         const svgResponse = await sendChromeMessage({
//           type: "FETCH_SVG",
//           payload: {
//             svgHTML: svgElement.outerHTML,
//             topic: currentTopic,
//           },
//         });
//         // Here we assume svgResponse.updatedSvg contains the updated SVG markup.
//         setSvgCache((prevCache) => ({
//           ...prevCache,
//           [currentTopic.name]: svgResponse.updatedSvg,
//         }));
//         // Optionally, update the topic's newSvg value in the global map.
//         updateTopic({ ...currentTopic, newSvg: svgResponse.updatedSvg });
//       } catch (error) {
//         console.error("Error fetching updated SVG:", error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchUpdatedSvg();
//   }, [currentTopic, svgCache, selectedCurriculum.svgId, updateTopic]);

//   return (
//     <div className="flex h-screen w-full flex-col items-center justify-around bg-gray-100 p-4">
//       {/* Curriculum Section */}
//       <div className="relative flex max-h-1/2">
//         <Card className="flex h-full flex-col">
//           <h2 className="mb-4 text-center text-xl font-bold">Topics</h2>
//           <input
//             type="text"
//             placeholder="Search topic"
//             className="mb-4 w-full rounded-lg border p-2 text-gray-500"
//           />
//           <div className="relative overflow-hidden">
//             <div className="absolute top-0 bottom-0 left-[15px] w-0.5 bg-gray-300" />
//             {/* Topic List */}
//             <div className="relative h-full overflow-auto px-4">
//               {selectedCurriculum.topics.map((topic: Topic) => (
//                 <div key={topic.name} className="relative mb-4 flex">
//                   <div className="flex w-full justify-between">
//                     <div className="mx-4">
//                       <p className="font-semibold">{topic.name}:</p>
//                       <p className="text-sm text-gray-600">
//                         {topic.description}
//                       </p>
//                     </div>
//                     <Button onClick={() => handleTopicSelection(topic)}>
//                       Explanation{loading}
//                     </Button>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </Card>
//       </div>
//     </div>
//   );
// };

// export default ResultsPage;
