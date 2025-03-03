export interface Message {
  type: string;
  payload: any;
}

export interface TopicExplanation {
  title: string;
  content: string;
}

export interface CurriculumTopic {
  name: string;
  description: string;
  explanation: TopicExplanation;
}

export interface FetchedDataState {
  status: boolean;
  updatedSvg: string;
  curriculum: CurriculumTopic[];
}

export interface RootState {
  selectedTopic: CurriculumTopic | null;
  fetchedData: FetchedDataState;
}
