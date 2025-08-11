export interface Highlight {
  id: string;
  text: string;
  url: string;
  title: string;
  tags: string[];
  timestamp: number;
  color?: string;
}

export interface StorageData {
  highlights: Highlight[];
}

export interface HighlightSaveRequest {
  text: string;
  url: string;
  title: string;
  tags?: string[];
  color?: string;
}
