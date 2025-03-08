import { createContext, useReducer, useContext, ReactNode } from "react";
import { RootState, FetchedDataState, CurriculumTopic } from "./types";

// Initial State
const initialState: RootState = {
  selectedTopic: null, // No topic selected initially
  fetchedData: {
    status: false,
    updatedSvg: "", // Empty SVG string initially
    curriculum: [], // No curriculum topics fetched initially
  },
};

// Action Types
type Action =
  | { type: "setSelectedTopic"; payload: CurriculumTopic | null }
  | { type: "setFetchedDataState"; payload: FetchedDataState };

// Reducer Function
function reducer(state: RootState, action: Action): RootState {
  switch (action.type) {
    case "setSelectedTopic":
      return {
        ...state,
        selectedTopic: action.payload,
      };
    case "setFetchedDataState":
      return {
        ...state,
        fetchedData: {
          ...action.payload,
          curriculum: action.payload.curriculum.map((topic) => ({
            ...topic,
            updatedSvg: "", // Default empty SVG
            selected: false, // Default unselected
          })),
        },
      };
    default:
      throw new Error(`Unhandled action type: ${action}`);
  }
}

// Create Store Context
const StoreContext = createContext<
  { state: RootState; dispatch: React.Dispatch<Action> } | undefined
>(undefined);

// Provider Component
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

// Custom Hooks for Context Access
function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}

export function useSelector<T>(selector: (state: RootState) => T): T {
  const { state } = useStore();
  return selector(state);
}

export function useDispatch() {
  const { dispatch } = useStore();
  return dispatch;
}
