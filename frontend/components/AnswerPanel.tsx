import * as React from 'react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import toast from 'react-hot-toast';
import { FileCode, Sparkles, Pin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function AnswerPanel() {
  const { messages, selectedFile, selectFile } = useAppStore();
  const [explanation, setExplanation] = React.useState<string | null>(null);
  const [isExplaining, setIsExplaining] = React.useState(false);

  // find the latest AI message with sources
  const latestAiMessage = [...messages].reverse().find(m => m.role === 'assistant' && m.sources && m.sources.length > 0);

  React.useEffect(() => {
    setExplanation(null);
  }, [selectedFile]);

  const handleExplainFile = async () => {
    if (!selectedFile) return;
    setIsExplaining(true);
    setExplanation(null);

    try {
      const sessionId = useAppStore.getState().sessionId || 'demo-session';
      const response = await fetch('http://localhost:8000/api/query/explain-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, file_path: selectedFile })
      });
      
      if (!response.ok) throw new Error('Failed to fetch explanation');
      
      const data = await response.json();
      setExplanation(data.explanation);
    } catch (err) {
      console.error(err);
      toast.error('Error fetching file explanation');
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#111118] border-t lg:border-t-0 lg:border-l border-[#1e1e2e] overflow-y-auto w-full p-4 space-y-6">
      
      {/* File Explanation Context */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2 border-b border-[#2a2a3c] pb-2">
           <Pin className="w-4 h-4 text-indigo-400" />
           <h3 className="text-sm font-semibold text-slate-200">Current Context</h3>
        </div>
        
        {selectedFile ? (
          <Card className="bg-[#1e1e2e]/50 border-[#2a2a3c]">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-indigo-400" />
                <span className="text-sm font-display text-slate-300 truncate">{selectedFile.split('/').pop()}</span>
              </div>
              
              {!explanation && !isExplaining && (
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="w-full text-xs gap-2 border-indigo-500/20 hover:bg-indigo-500/10 hover:text-indigo-300" 
                  onClick={handleExplainFile}
                >
                  <Sparkles className="w-3 h-3 text-amber-400" /> Explain this file
                </Button>
              )}

              {isExplaining && (
                <div className="text-xs text-slate-500 flex items-center gap-2 animate-pulse">
                   <Sparkles className="w-3 h-3 text-amber-500" /> Generating explanation...
                </div>
              )}

              {explanation && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="text-xs text-slate-300 leading-relaxed bg-[#0a0a0f]/50 p-3 rounded-md border border-[#2a2a3c]/50"
                >
                  {explanation}
                </motion.div>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="text-xs text-slate-500 p-4text-center bg-[#1e1e2e]/30 rounded-lg border border-[#2a2a3c] border-dashed text-center">
            Select a file in the tree to view context.
          </div>
        )}
      </div>

      {/* Relevant Sources from LLM context */}
      <div className="space-y-3">
         <h3 className="text-sm font-semibold text-slate-200 border-b border-[#2a2a3c] pb-2">Latest Cited Sources</h3>
         
         <AnimatePresence>
            {latestAiMessage?.sources?.map((source, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card 
                  className="bg-[#111118] border-[#2a2a3c] hover:border-indigo-500/50 cursor-pointer transition-colors"
                  onClick={() => selectFile(source.file_path)}
                >
                  <CardContent className="p-3 space-y-2">
                     <div className="flex justify-between items-center w-full">
                        <span className="text-xs font-display text-indigo-300 truncate font-semibold w-[70%]" title={source.file_path}>
                          {source.file_name}
                        </span>
                        <div className="w-16 h-1.5 bg-[#1e1e2e] rounded-full overflow-hidden flex-shrink-0">
                           <div 
                             className="h-full bg-emerald-500" 
                             style={{ width: `${source.relevance_score * 100}%` }}
                           />
                        </div>
                     </div>
                     <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed bg-[#0a0a0f] p-1.5 rounded font-display">
                        {source.chunk}
                     </p>
                     <div className="flex justify-between text-[10px] text-slate-500">
                        <span>L{source.start_line}-{source.end_line}</span>
                        <span>{Math.round(source.relevance_score * 100)}% Match</span>
                     </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
         </AnimatePresence>

         {(!latestAiMessage || !latestAiMessage.sources || latestAiMessage.sources.length === 0) && (
            <p className="text-xs text-slate-500 pb-2">
              No sources cited in the latest answer.
            </p>
         )}
      </div>

    </div>
  );
}
