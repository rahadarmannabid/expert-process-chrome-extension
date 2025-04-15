// CurriculumContext.tsx

import React, {
  createContext,
  useContext,
  useReducer,
  useRef,
  useEffect,
  ReactNode,
  RefObject,
} from "react";
import { SvgId, Curriculum, TopicName, Topic } from "../types";

// ----------------------------
// Type Definitions
// ----------------------------

// Our unified curriculum state.
// We add selected IDs so that we can easily retrieve the currently selected entities.
interface CurriculumState {
  curriculumMap: Map<SvgId, Curriculum>;
  selectedCurriculumId?: SvgId;
  selectedTopicId?: TopicName;
}

// ----------------------------
// Action Types
// ----------------------------

type Action =
  | { type: "UPDATE_CURRICULUM"; payload: Curriculum }
  | { type: "SET_SELECTED_CURRICULUM"; payload: SvgId | undefined }
  | { type: "SET_SELECTED_TOPIC"; payload: TopicName | undefined }
  | {
      type: "UPDATE_TOPIC_NEWSVG";
      payload: { svgId: SvgId; topicName: TopicName; newSvg: string };
    };

// ----------------------------
// Reducer Implementation
// ----------------------------

function curriculumReducer(
  state: CurriculumState,
  action: Action,
): CurriculumState {
  switch (action.type) {
    case "UPDATE_CURRICULUM": {
      const newMap = new Map(state.curriculumMap);
      newMap.set(action.payload.svgId, action.payload);
      return { ...state, curriculumMap: newMap };
    }
    case "SET_SELECTED_CURRICULUM":
      return { ...state, selectedCurriculumId: action.payload };
    case "SET_SELECTED_TOPIC":
      return { ...state, selectedTopicId: action.payload };
    case "UPDATE_TOPIC_NEWSVG": {
      const { svgId, topicName, newSvg } = action.payload;
      const newMap = new Map(state.curriculumMap);
      const curriculum = newMap.get(svgId);
      if (curriculum) {
        // Create a new topics map and update the specific topic.
        const updatedTopics = new Map(curriculum.topics);
        const topic = updatedTopics.get(topicName);
        if (topic) {
          updatedTopics.set(topicName, {
            ...topic,
            newSvg,
            svgStatus: "success",
          });
          const updatedCurriculum = { ...curriculum, topics: updatedTopics };
          newMap.set(svgId, updatedCurriculum);
          return { ...state, curriculumMap: newMap };
        }
      }
      return state;
    }
    default:
      return state;
  }
}

// ----------------------------
// Context Type and Helpers
// ----------------------------

export interface CurriculumContextType extends CurriculumState {
  dispatch: React.Dispatch<Action>;
  // Setters:
  updateCurriculum: (curriculum: Curriculum) => void;
  setSelectedCurriculum: (svgId: SvgId | undefined) => void;
  setSelectedTopic: (topicName: TopicName | undefined) => void;
  updateTopicNewSvg: (
    svgId: SvgId,
    topicName: TopicName,
    newSvg: string,
  ) => void;
  // Getters:
  getCurriculumById: (svgId: SvgId) => Curriculum | undefined;
  getSelectedCurriculum: () => Curriculum | undefined;
  getTopicById: (svgId: SvgId, topicName: TopicName) => Topic | undefined;
  getSelectedTopic: () => Topic | undefined;
  // A stable ref for the curriculumMap.
  curriculumMapRef: RefObject<Map<SvgId, Curriculum>>;
}

// Create the context.
const CurriculumContext = createContext<CurriculumContextType | undefined>(
  undefined,
);

// Custom hook to consume the context.
export const useCurriculumContext = (): CurriculumContextType => {
  const context = useContext(CurriculumContext);
  if (!context) {
    throw new Error(
      "useCurriculumContext must be used within a CurriculumProvider",
    );
  }
  return context;
};

// ----------------------------
// Provider Component
// ----------------------------

export const CurriculumProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(curriculumReducer, {
    curriculumMap: new Map(),
    selectedCurriculumId: undefined,
    selectedTopicId: undefined,
  });

  // Create a ref to always have access to the latest curriculumMap.
  const curriculumMapRef = useRef(state.curriculumMap);
  useEffect(() => {
    curriculumMapRef.current = state.curriculumMap;
  }, [state.curriculumMap]);

  // Setter: Update or add a curriculum.
  const updateCurriculum = (curriculum: Curriculum) => {
    dispatch({ type: "UPDATE_CURRICULUM", payload: curriculum });
  };

  // Setter: Set the selected curriculum ID.
  const setSelectedCurriculum = (svgId: SvgId | undefined) => {
    dispatch({ type: "SET_SELECTED_CURRICULUM", payload: svgId });
  };

  // Setter: Set the selected topic ID.
  const setSelectedTopic = (topicName: TopicName | undefined) => {
    dispatch({ type: "SET_SELECTED_TOPIC", payload: topicName });
  };

  // Setter: Update a topic's newSvg value.
  const updateTopicNewSvg = (
    svgId: SvgId,
    topicName: TopicName,
    newSvg: string,
  ) => {
    dispatch({
      type: "UPDATE_TOPIC_NEWSVG",
      payload: { svgId, topicName, newSvg },
    });
  };

  // Getter: Retrieve a curriculum by its SVG id.
  const getCurriculumById = (svgId: SvgId): Curriculum | undefined => {
    return state.curriculumMap.get(svgId);
  };

  // Getter: Retrieve the selected curriculum, if set.
  const getSelectedCurriculum = (): Curriculum | undefined => {
    return state.selectedCurriculumId
      ? state.curriculumMap.get(state.selectedCurriculumId)
      : undefined;
  };

  // Getter: Retrieve a topic from a specific curriculum.
  const getTopicById = (
    svgId: SvgId,
    topicName: TopicName,
  ): Topic | undefined => {
    const curriculum = state.curriculumMap.get(svgId);
    return curriculum ? curriculum.topics.get(topicName) : undefined;
  };

  // Getter: Retrieve the selected topic.
  const getSelectedTopic = (): Topic | undefined => {
    if (state.selectedCurriculumId && state.selectedTopicId) {
      const curriculum = state.curriculumMap.get(state.selectedCurriculumId);
      return curriculum
        ? curriculum.topics.get(state.selectedTopicId)
        : undefined;
    }
    return undefined;
  };

  return (
    <CurriculumContext.Provider
      value={{
        curriculumMap: state.curriculumMap,
        selectedCurriculumId: state.selectedCurriculumId,
        selectedTopicId: state.selectedTopicId,
        dispatch,
        updateCurriculum,
        setSelectedCurriculum,
        setSelectedTopic,
        updateTopicNewSvg,
        getCurriculumById,
        getSelectedCurriculum,
        getTopicById,
        getSelectedTopic,
        curriculumMapRef,
      }}
    >
      {children}
    </CurriculumContext.Provider>
  );
};
