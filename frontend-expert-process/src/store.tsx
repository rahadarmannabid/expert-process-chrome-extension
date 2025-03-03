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
        fetchedData: action.payload,
      };
    default:
      throw new Error(`Unhandled action type: ${action}`);
  }
}

// Create Contexts
const StateContext = createContext<RootState | undefined>(undefined);
const DispatchContext = createContext<React.Dispatch<Action> | undefined>(
  undefined,
);

// Provider Component
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

// Custom Hooks for Context Access
export function useSelector<T>(selector: (state: RootState) => T): T {
  const state = useContext(StateContext);
  if (!state) {
    throw new Error("useAppSelector must be used within a StoreProvider");
  }
  return selector(state);
}

export function useDispatch() {
  const dispatch = useContext(DispatchContext);
  if (!dispatch) {
    throw new Error("useAppDispatch must be used within a StoreProvider");
  }
  return dispatch;
}
