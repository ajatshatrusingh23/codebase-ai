'use client';

import * as React from 'react';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { FileTree } from '@/components/FileTree';
import { ChatPanel } from '@/components/ChatPanel';
import { CodeViewer } from '@/components/CodeViewer';
import { AnswerPanel } from '@/components/AnswerPanel';
import { mockFileTree } from '@/lib/mockData';
import { Settings, LogOut, Code2, PanelLeftClose, PanelLeft, PanelRightClose, PanelRight } from 'lucide-react';

export default function ChatPage() {
  const router = useRouter();
  const { sessionId, repoInfo, setFileTree, fileTree, reset } = useAppStore();
  
  const [leftSidebarOpen, setLeftSidebarOpen] = React.useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = React.useState(true);

  React.useEffect(() => {
    // If no session is active, maybe redirect or just use mock for phase 1
    if (!sessionId) {
      // In a real app we might redirect to /upload, but for testing we can stay
    }
    
    // Initialize mock file tree if empty
    if (fileTree.length === 0) {
      setFileTree(mockFileTree);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, fileTree]);

  const handleNewSession = () => {
    reset();
    router.push('/upload');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-[#0a0a0f] overflow-hidden">
      
      {/* Top Toolbar */}
      <div className="h-12 border-b border-[#1e1e2e] bg-[#111118]/80 backdrop-blur flex items-center justify-between px-4 flex-shrink-0 z-10 w-full shadow-sm">
        <div className="flex items-center gap-4">
           <button 
             onClick={() => setLeftSidebarOpen(!leftSidebarOpen)} 
             className="text-slate-400 hover:text-white transition-colors"
           >
             {leftSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
           </button>
           <div className="flex items-center gap-2 text-sm bg-[#1e1e2e]/50 px-2 py-1 rounded-md border border-[#2a2a3c]">
             <Code2 className="w-4 h-4 text-indigo-400" />
             <span className="text-slate-300 font-display truncate max-w-[200px]">
               {repoInfo?.name || 'mock-repo'}
             </span>
           </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
             onClick={handleNewSession}
             className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            <LogOut className="w-3 h-3" /> New Session
          </button>
          <button className="text-slate-400 hover:text-white transition-colors ml-2">
            <Settings className="w-4 h-4" />
          </button>
          <button 
             onClick={() => setRightSidebarOpen(!rightSidebarOpen)} 
             className="text-slate-400 hover:text-white transition-colors ml-2 hidden lg:block"
           >
             {rightSidebarOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRight className="w-4 h-4" />}
           </button>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden absolute top-[112px] bottom-0 left-0 right-0"> {/* Adjusted for header+toolbar */}
        
        {/* Left Sidebar: File Tree & Chat */}
        <div 
          className={`flex flex-col transition-all duration-300 ease-in-out border-r border-[#1e1e2e] bg-[#0a0a0f] ${
            leftSidebarOpen ? 'w-full lg:w-[320px] 2xl:w-[400px]' : 'w-0 hidden lg:invisible'
          }`}
        >
          {/* File Tree Section (Top Half) */}
          <div className="h-1/3 min-h-[200px] border-b border-[#1e1e2e] flex flex-col bg-[#111118]">
            <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-[#1e1e2e]/50 border-b border-[#2a2a3c]">
               Explorer
            </div>
            <div className="flex-1 overflow-auto p-2 scrollbar-hide">
               <FileTree tree={fileTree} />
            </div>
          </div>
          
          {/* Chat Section (Bottom Half) */}
          <div className="flex-1 flex flex-col h-2/3 min-h-[300px]">
             <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-[#1e1e2e]/50 border-b border-[#2a2a3c]">
               CodeRAG Copilot
             </div>
             <div className="flex-1 overflow-hidden relative">
               <ChatPanel />
             </div>
          </div>
        </div>

        {/* Center: Code Viewer */}
        <div className="flex-1 min-w-0 bg-[#0a0a0f] relative overflow-hidden hidden lg:block">
           <CodeViewer />
        </div>

        {/* Right Sidebar: Context & Answers */}
        <div 
          className={`transition-all duration-300 ease-in-out border-l border-[#1e1e2e] bg-[#111118] hidden lg:block ${
            rightSidebarOpen ? 'w-[300px] 2xl:w-[350px]' : 'w-0 invisible border-none'
          }`}
        >
          <AnswerPanel />
        </div>

      </div>
    </div>
  );
}
