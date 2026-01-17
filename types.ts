export type ModelType = 
  | 'GPT-4' 
  | 'GPT-3.5' 
  | 'Claude-3.5' 
  | 'Claude-3' 
  | 'Gemini-1.5-Pro' 
  | 'Gemini-Flash' 
  | 'Midjourney' 
  | 'Nanobanana'
  | 'Custom';

export interface Version {
  versionNumber: number;
  content: string;
  timestamp: string; // Storing as ISO string for easier serialization
  note?: string;
}

export interface Prompt {
  id: string;
  title: string;
  currentVersionContent: string;
  model: ModelType | string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  history: Version[];
}

export type Theme = 'light' | 'dark';

export interface PromptFormData {
  title: string;
  content: string;
  model: string;
  tags: string[];
  note?: string; // For version update
}