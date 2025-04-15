export interface ChromeMessage {
  type: string;
  payload: unknown;
}

// This represents the raw topic data fetched from the backend.
export interface RawTopic {
  name: string;
  description: string;
  explanation: Explanation;
}
export type SvgId = string;
export type TopicName = string;

export type FetchStatus = "idle" | "loading" | "success" | "failure";

export interface Explanation {
  title: string;
  content: string;
}

export interface Topic {
  svgStatus: FetchStatus;
  newSvg: string;
  name: TopicName;
  description: string;
  explanation: Explanation;
}

export interface Curriculum {
  svgId: SvgId;
  status: string;
  topics: Map<TopicName, Topic>;
}

export interface RootState {
  curriculumMap: Map<SvgId, Curriculum>;
}
