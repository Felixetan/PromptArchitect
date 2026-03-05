
export type AssetType = 'Landing Page' | 'Sales Funnel' | 'Mobile App' | 'Website' | 'Digital Product';

export interface PromptResult {
  title: string;
  summary: string;
  masterPrompt: string;
  actionSteps: {
    title: string;
    description: string;
  }[];
  recommendations: string[];
}

export interface FileData {
  name: string;
  content: string;
  type: string;
}
