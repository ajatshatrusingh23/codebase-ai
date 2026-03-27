import { create } from 'zustand';
import { AppStore, ProcessingStatus } from './types';

const defaultProcessingStatus: ProcessingStatus = {
  jobId: null,
  status: 'idle',
  steps: [],
  progress: 0,
  fileCount: 0,
  chunkCount: 0,
  error: null,
};

export const useAppStore = create<AppStore>((set) => ({
  sessionId: null,
  repoInfo: null,
  fileTree: [],
  selectedFile: null,
  messages: [],
  isLoading: false,
  processingStatus: defaultProcessingStatus,

  setSession: (id) => set({ sessionId: id }),
  setRepo: (repoInfo) => set({ repoInfo }),
  setFileTree: (tree) => set({ fileTree: tree }),
  selectFile: (path) => set({ selectedFile: path }),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setLoading: (loading) => set({ isLoading: loading }),
  setProcessingStatus: (status) => set((state) => ({
    processingStatus: { ...state.processingStatus, ...status }
  })),
  reset: () => set({
    sessionId: null,
    repoInfo: null,
    fileTree: [],
    selectedFile: null,
    messages: [],
    isLoading: false,
    processingStatus: defaultProcessingStatus,
  }),
}));
