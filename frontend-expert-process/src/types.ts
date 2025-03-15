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

export type Curriculum = CurriculumTopic[];

export interface FetchedCurriculum {
  status: boolean;
  updatedSvg: string;
  curriculum: Curriculum;
}
