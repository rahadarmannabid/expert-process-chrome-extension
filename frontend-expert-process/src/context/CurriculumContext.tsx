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

// ----------------------------
// Type Definitions
// ----------------------------

import { Curriculum, SvgId, TopicName, Topic, CurriculumState } from "../types";

// ----------------------------
// Action Types
// ----------------------------

type Action =
  | { type: "UPDATE_CURRICULUM"; payload: Curriculum }
  | { type: "SET_SELECTED_CURRICULUM"; payload: SvgId | undefined }
  | { type: "SET_SELECTED_TOPIC"; payload: TopicName | undefined }
  | {
      type: "UPDATE_TOPIC";
      payload: { svgId: SvgId; topic: Topic };
    }
  | {
      type: "MARK_TOPIC_VISITED";
      payload: { svgId: SvgId; topicName: TopicName };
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
    case "UPDATE_TOPIC": {
      const { svgId, topic } = action.payload;
      const newMap = new Map(state.curriculumMap);
      const curriculum = newMap.get(svgId);
      if (curriculum) {
        // Merge in the updated topic for the matching topic name.
        const updatedTopics = curriculum.topics.map((t) =>
          t.name === topic.name ? { ...t, ...topic } : t,
        );
        const updatedCurriculum = {
          ...curriculum,
          topics: updatedTopics,
        };
        newMap.set(svgId, updatedCurriculum);
        return { ...state, curriculumMap: newMap };
      }
      return state;
    }
    case "MARK_TOPIC_VISITED": {
      const { svgId, topicName } = action.payload;
      const newMap = new Map(state.curriculumMap);
      const curriculum = newMap.get(svgId);
      if (curriculum) {
        const visited = new Set(curriculum.visitedTopics);
        visited.add(topicName);
        const updatedCurriculum = { ...curriculum, visitedTopics: visited };
        newMap.set(svgId, updatedCurriculum);
        return { ...state, curriculumMap: newMap };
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
  updateTopic: (svgId: SvgId, topic: Topic) => void;
  markTopicVisited: (svgId: SvgId, topicName: TopicName) => void;
  // Getters:
  getCurriculumById: (svgId: SvgId) => Curriculum | undefined;
  getSelectedCurriculum: () => Curriculum | undefined;
  getTopicByName: (svgId: SvgId, topicName: TopicName) => Topic | undefined;
  getSelectedTopic: () => Topic | undefined;
  isTopicVisited: (svgId: SvgId, topicName: TopicName) => boolean;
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
    // Ensure that visitedTopics is present.
    if (!curriculum.visitedTopics) {
      curriculum.visitedTopics = new Set();
    }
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

  // Setter: Update a topic.
  const updateTopic = (svgId: SvgId, topic: Topic) => {
    dispatch({
      type: "UPDATE_TOPIC",
      payload: { svgId, topic },
    });
  };

  // Setter: Mark a topic as visited.
  const markTopicVisited = (svgId: SvgId, topicName: TopicName) => {
    dispatch({
      type: "MARK_TOPIC_VISITED",
      payload: { svgId, topicName },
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

  // Getter: Retrieve a topic (by name) from a specific curriculum.
  const getTopicByName = (
    svgId: SvgId,
    topicName: TopicName,
  ): Topic | undefined => {
    const curriculum = state.curriculumMap.get(svgId);
    return curriculum
      ? curriculum.topics.find((t) => t.name === topicName)
      : undefined;
  };

  // Getter: Retrieve the selected topic.
  const getSelectedTopic = (): Topic | undefined => {
    if (state.selectedCurriculumId && state.selectedTopicId) {
      const curriculum = state.curriculumMap.get(state.selectedCurriculumId);
      return curriculum
        ? curriculum.topics.find((t) => t.name === state.selectedTopicId)
        : undefined;
    }
    return undefined;
  };

  // Getter: Determine if a topic has been visited.
  const isTopicVisited = (svgId: SvgId, topicName: TopicName): boolean => {
    const curriculum = state.curriculumMap.get(svgId);
    return curriculum ? curriculum.visitedTopics.has(topicName) : false;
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
        updateTopic,
        markTopicVisited,
        getCurriculumById,
        getSelectedCurriculum,
        getTopicByName,
        getSelectedTopic,
        isTopicVisited,
        curriculumMapRef,
      }}
    >
      {children}
    </CurriculumContext.Provider>
  );
};
