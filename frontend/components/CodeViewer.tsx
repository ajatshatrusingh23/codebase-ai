import * as React from 'react';
import Editor from '@monaco-editor/react';
import { useAppStore } from '@/lib/store';
import { mockFileContents } from '@/lib/mockData';
import { Loader2 } from 'lucide-react';

export function CodeViewer() {
  const { selectedFile } = useAppStore();
  const [content, setContent] = React.useState<string | undefined>('');
  const [language, setLanguage] = React.useState('javascript');

  React.useEffect(() => {
    if (selectedFile) {
      const sessionId = useAppStore.getState().sessionId || 'demo-session';
      fetch(`http://localhost:8000/api/files/content/${sessionId}?path=${encodeURIComponent(selectedFile)}`)
        .then(res => res.json())
        .then(data => {
          setContent(data.content || '// File content not found');
          setLanguage(data.language || 'javascript');
        })
        .catch(err => {
          console.error(err);
          setContent('// Error fetching file content');
          setLanguage('javascript');
        });
    } else {
      setContent('// Select a file from the tree or ask the AI a question to view file contents');
      setLanguage('javascript');
    }
  }, [selectedFile]);

  return (
    <div className="flex-1 h-full w-full bg-[#0a0a0f] border-t lg:border-t-0 lg:border-l border-[#1e1e2e] flex flex-col pt-2">
      <div className="px-4 py-2 border-b border-[#1e1e2e] flex items-center justify-between text-xs font-display">
        <span className="text-slate-400">{selectedFile || 'No file selected'}</span>
        <span className="text-slate-600 uppercase">{language}</span>
      </div>
      <div className="flex-1 w-full relative">
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={content}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', monospace",
            lineHeight: 24,
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            formatOnPaste: true,
            renderLineHighlight: 'all',
          }}
          loading={
            <div className="flex items-center justify-center h-full w-full text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading Editor...
            </div>
          }
        />
      </div>
    </div>
  );
}
