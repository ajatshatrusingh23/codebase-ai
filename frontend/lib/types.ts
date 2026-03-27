export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: SourceCitation[];
};

export type SourceCitation = {
  file_path: string;
  file_name: string;
  chunk: string;
  relevance_score: number;
  start_line: number;
  end_line: number;
};

export type FileNode = {
  name: string;
  path: string;
  type: 'file' | 'directory';
  language?: string;
  children?: FileNode[];
};

export type ProcessingStep = {
  name: string;
  status: 'pending' | 'running' | 'done' | 'error';
  detail?: string;
};

export type ProcessingStatus = {
  jobId: string | null;
  status: 'idle' | 'pending' | 'processing' | 'completed' | 'failed';
  steps: ProcessingStep[];
  progress: number;
  fileCount: number;
  chunkCount: number;
  error: string | null;
};

export interface AppStore {
  sessionId: string | null;
  repoInfo: { url: string; name: string; fileCount: number } | null;
  fileTree: FileNode[];
  selectedFile: string | null;
  messages: Message[];
  isLoading: boolean;
  processingStatus: ProcessingStatus;
  
  setSession: (id: string | null) => void;
  setRepo: (repoInfo: { url: string; name: string; fileCount: number } | null) => void;
  setFileTree: (tree: FileNode[]) => void;
  selectFile: (path: string | null) => void;
  addMessage: (msg: Message) => void;
  setLoading: (loading: boolean) => void;
  setProcessingStatus: (status: Partial<ProcessingStatus>) => void;
  reset: () => void;
}
