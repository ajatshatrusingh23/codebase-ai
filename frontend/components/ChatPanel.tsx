import * as React from 'react';
import { useAppStore } from '@/lib/store';
import { Message } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Bot, User, Send, ChevronRight, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { mockMessages } from '@/lib/mockData';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import toast from 'react-hot-toast';

export function ChatPanel() {
  const { messages, addMessage, isLoading, setLoading, selectFile } = useAppStore();
  const [input, setInput] = React.useState('');
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  // Initialize with mock messages for Phase 1
  React.useEffect(() => {
    if (messages.length === 0) {
      mockMessages.forEach(addMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    addMessage(userMessage);
    const question = input;
    setInput('');
    setLoading(true);

    try {
      const sessionId = useAppStore.getState().sessionId || 'demo-session';
      const response = await fetch('http://localhost:8000/api/query/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, session_id: sessionId })
      });
      
      if (!response.ok) throw new Error('Failed to fetch answer');
      
      const data = await response.json();
      const aiMessageId = (Date.now() + 1).toString();
      
      addMessage({ 
        id: aiMessageId, 
        role: 'assistant', 
        content: data.answer, 
        timestamp: new Date(),
        sources: data.sources
      });
      scrollToBottom();
    } catch (err) {
      console.error(err);
      toast.error('Failed to get answer from AI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#111118]">
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex flex-col max-w-[90%]", msg.role === 'user' ? "ml-auto" : "mr-auto")}>
            <div className="flex items-center gap-2 mb-1">
              {msg.role === 'user' ? (
                <>
                   <span className="text-xs text-slate-500 ml-auto">You</span>
                   <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                     <User className="w-3 h-3" />
                   </div>
                </>
              ) : (
                <>
                   <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                     <Bot className="w-3 h-3" />
                   </div>
                   <span className="text-xs text-slate-500">AI</span>
                </>
              )}
            </div>
            <div className={cn(
              "p-3 rounded-2xl text-sm leading-relaxed",
              msg.role === 'user' ? "bg-indigo-600 text-white rounded-tr-sm" : "bg-[#1e1e2e] text-slate-200 rounded-tl-sm border border-[#2a2a3c]"
            )}>
              <div className="space-y-4 prose prose-invert max-w-none text-sm">
                <ReactMarkdown
                  components={{
                  code({ inline, className, children, ...props }: React.HTMLProps<HTMLElement> & { inline?: boolean }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <div className="relative group mt-2 rounded-md overflow-hidden bg-[#0a0a0f] border border-[#2a2a3c]">
                         <div className="flex justify-between items-center px-4 py-1 text-xs text-slate-500 border-b border-[#2a2a3c] bg-[#111118]">
                            <span>{match[1]}</span>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(String(children).replace(/\n$/, ''))
                                toast.success('Copied to clipboard!')
                              }}
                              className="hover:text-slate-300 transition-colors"
                            >
                               <Copy className="w-3 h-3" />
                            </button>
                         </div>
                        <SyntaxHighlighter
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          {...(props as any)}
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          style={vscDarkPlus as any}
                          language={match[1]}
                          PreTag="div"
                          className="syntax-highlighter"
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code {...props} className={cn(className, "bg-[#0a0a0f] text-cyan-400 px-1 py-0.5 rounded-md border border-[#2a2a3c] font-display text-[0.8em]")}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {msg.content}
                </ReactMarkdown>
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[#2a2a3c]/50">
                   <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider font-semibold">Sources</p>
                   <div className="space-y-2">
                     {msg.sources.map((source, idx) => (
                       <div 
                         key={idx} 
                         className="flex items-center justify-between p-2 rounded bg-[#111118] border border-[#2a2a3c] hover:border-indigo-500/50 cursor-pointer transition-colors"
                         onClick={() => selectFile(source.file_path)}
                       >
                         <div className="flex items-center gap-2 overflow-hidden text-ellipsis">
                            <ChevronRight className="w-3 h-3 text-indigo-400 flex-shrink-0" />
                            <span className="text-xs font-display text-slate-300 truncate">{source.file_path}</span>
                         </div>
                         <div className="flex items-center gap-2 ml-2">
                            <span className="text-[10px] text-slate-500 whitespace-nowrap">L{source.start_line}-{source.end_line}</span>
                            <span className="text-[10px] font-medium bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded select-none">
                              {Math.round(source.relevance_score * 100)}%
                            </span>
                         </div>
                       </div>
                     ))}
                   </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
           <div className="flex items-center gap-2 ml-4">
             <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
               <Bot className="w-3 h-3" />
             </div>
             <div className="flex gap-1 items-center bg-[#1e1e2e] py-2 px-3 rounded-2xl rounded-tl-sm border border-[#2a2a3c]">
               <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
               <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
               <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-[#0a0a0f] border-t border-[#1e1e2e]">
        <form 
          className="flex items-center gap-2" 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        >
          <Input 
            placeholder="Ask about your codebase..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-[#111118] border-[#2a2a3c] focus-visible:ring-indigo-500 rounded-full h-12 px-6 shadow-inner"
            disabled={isLoading}
          />
          <Button 
             type="submit" 
             size="icon" 
             className="rounded-full flex-shrink-0 h-12 w-12 bg-indigo-500 hover:bg-indigo-600 shadow-[0_0_15px_rgba(99,102,241,0.3)] transition-all"
             disabled={!input.trim() || isLoading}
          >
            <Send className="w-4 h-4 ml-1" />
          </Button>
        </form>
        <div className="flex justify-center gap-2 mt-3">
          <button onClick={() => setInput("Explain the auth flow")} className="text-xs bg-[#1e1e2e] text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-full transition-colors border border-[#2a2a3c]">Explain the auth flow</button>
          <button onClick={() => setInput("Where are the API routes?")} className="text-xs bg-[#1e1e2e] text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-full transition-colors border border-[#2a2a3c]">Find API routes</button>
          <button onClick={() => setInput("How does the database connect?")} className="text-xs bg-[#1e1e2e] text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-full transition-colors border border-[#2a2a3c]">Database connection?</button>
        </div>
      </div>
    </div>
  );
}
