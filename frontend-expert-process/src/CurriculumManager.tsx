import { useEffect } from "react";
import {
  closeReactApp,
  openReactApp,
  getSvgReference,
  sendChromeMessage,
} from "./utils";
import LoadingOverlay from "./components/LoadingOverlay";
import { useCurriculumContext } from "./context/CurriculumContext";
import { Curriculum, RawTopic, Topic } from "./types";

const CurriculumManager = () => {
  // Get state and helper functions from ManagerContext.
  const {
    setSelectedCurriculum,
    updateCurriculum,
    curriculumMapRef,
    getSelectedCurriculum,
  } = useCurriculumContext();

  useEffect(() => {
    // Async handler for chrome.storage changes.
    const handleStorageChange = async (changes: any) => {
      if (changes.svgId) {
        const newSvgId: string = changes.svgId.newValue;
        if (!newSvgId) return; // Invalid SVG ID

        const svgElement = getSvgReference(newSvgId);
        if (!svgElement) return; // Unable to get the SVG element

        openReactApp();

        // Use the ref to get the latest curriculum.
        const foundCurriculum = curriculumMapRef.current.get(newSvgId);
        if (foundCurriculum) {
          // If curriculum exists already, update selection.
          setSelectedCurriculum(newSvgId);
          return;
        }

        // Before starting the fetch, update the curriculum with a "loading" status.
        updateCurriculum({
          svgId: newSvgId,
          status: "loading",
          topics: new Map(), // Initialize with an empty topics map.
        });
        setSelectedCurriculum(newSvgId);

        // Fetch curriculum data.
        try {
          const curriculumResponse = await sendChromeMessage({
            type: "FETCH_CURRICULUM",
            payload: { svgHTML: svgElement.outerHTML },
          });

          const fetchedTopics: Topic[] = curriculumResponse.curriculum.map(
            (topic: RawTopic) => ({
              ...topic,
              svgStatus: "idle",
              newSvg: "",
            }),
          );

          // Convert topics array into a Map keyed by topic name.
          const topicsMap = new Map(fetchedTopics.map((t) => [t.name, t]));

          const newCurriculum: Curriculum = {
            svgId: newSvgId,
            status: "success",
            topics: topicsMap,
          };

          updateCurriculum(newCurriculum);
          setSelectedCurriculum(newSvgId);
        } catch (error) {
          const newCurriculum: Curriculum = {
            svgId: newSvgId,
            status: "failure",
            topics: new Map(),
          };
          updateCurriculum(newCurriculum);
          setSelectedCurriculum(newSvgId);
        }
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.onChanged.removeListener(handleStorageChange);
  }, []);

  // Retrieve the selected curriculum using the context getter.
  const currentSelected = getSelectedCurriculum();

  const handleClose = () => {
    if (!currentSelected) return;
    // Update the context with the current selected curriculum (if needed) and close the React app.
    updateCurriculum(currentSelected);
    setSelectedCurriculum(currentSelected.svgId);
    closeReactApp();
  };

  switch (currentSelected?.status) {
    case "loading":
      return <LoadingOverlay message="loading..." onClose={handleClose} />;
    case "failure":
      return (
        <LoadingOverlay
          message="Sorry, unable to fetch data..."
          onClose={handleClose}
        />
      );
    case "success":
      return (
        <LoadingOverlay
          message={"this is working, here is the id " + currentSelected?.svgId}
          onClose={handleClose}
        />
      );
  }
};

export default CurriculumManager;
