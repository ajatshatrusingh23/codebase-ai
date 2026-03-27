'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadZone } from '@/components/UploadZone';
import { ProcessingSteps } from '@/components/ProcessingSteps';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { Github, FolderArchive, ArrowLeft, ArrowRight, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

export default function UploadPage() {
  const router = useRouter();
  const [tab, setTab] = React.useState<'github' | 'zip'>('github');
  const [githubUrl, setGithubUrl] = React.useState('');
  const { processingStatus, setProcessingStatus, setSession, setRepo } = useAppStore();

  const handleGithubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubUrl.includes('github.com')) {
      toast.error('Please enter a valid GitHub URL');
      return;
    }
    await startProcessing('github', githubUrl);
  };

  const handleZipDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    const file = e.dataTransfer?.files[0];
    if (file && file.name.endsWith('.zip')) {
      await startProcessing('zip', file);
    } else {
      toast.error('Please upload a valid ZIP file');
    }
  };

  const handleZipSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith('.zip')) {
      await startProcessing('zip', file);
    } else {
      toast.error('Please select a valid ZIP file');
    }
  };

  const startProcessing = async (type: 'github' | 'zip', data: string | File) => {
    try {
      setProcessingStatus({
        jobId: null,
        status: 'processing',
        progress: 0,
        steps: [
          { name: type === 'github' ? 'Cloning repository' : 'Extracting ZIP', status: 'running' },
          { name: 'Chunking files', status: 'pending' },
          { name: 'Generating embeddings', status: 'pending' },
          { name: 'Storing in Vector DB', status: 'pending' }
        ]
      });

      let response;
      if (type === 'github') {
        response = await fetch('http://localhost:8000/api/upload/github', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: data as string })
        });
      } else {
        const formData = new FormData();
        formData.append('file', data as File);
        response = await fetch('http://localhost:8000/api/upload/zip', {
          method: 'POST',
          body: formData
        });
      }

      if (!response.ok) throw new Error('Failed to start processing');
      
      const { session_id, job_id } = await response.json();
      setSession(session_id);
      setRepo({
        url: type === 'github' ? (data as string) : (data as File).name,
        name: type === 'github' ? (data as string).split('/').pop() || 'repo' : 'Uploaded ZIP',
        fileCount: 0
      });

      // Poll status
      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await fetch(`http://localhost:8000/api/upload/status/${job_id}`);
          if (statusRes.ok) {
            const statusData = await statusRes.json();
            
            setProcessingStatus({
              jobId: statusData.job_id,
              status: statusData.status,
              progress: statusData.progress,
              fileCount: statusData.file_count,
              chunkCount: statusData.chunk_count,
              steps: statusData.steps
            });

            // Auto-update repo filecount once known
            if (statusData.file_count > 0) {
              setRepo({
                url: type === 'github' ? (data as string) : (data as File).name,
                name: type === 'github' ? (data as string).split('/').pop() || 'repo' : 'Uploaded ZIP',
                fileCount: statusData.file_count
              });
            }

            if (statusData.status === 'completed' || statusData.status === 'error') {
              clearInterval(pollInterval);
              if (statusData.status === 'completed') {
                toast.success('Repository processed successfully!');
              } else {
                toast.error('Processing failed: ' + statusData.error);
              }
            }
          }
        } catch (err) {
          console.error("Polling error", err);
        }
      }, 1000);

    } catch (error) {
      console.error(error);
      toast.error('Failed to communicate with backend');
      setProcessingStatus({ status: 'idle', jobId: null, progress: 0, steps: [] });
    }
  };

  const isProcessing = processingStatus.status === 'processing';
  const isCompleted = processingStatus.status === 'completed';

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-[calc(100vh-64px)]">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
        
        {/* Sidebar */}
        <div className="space-y-6">
          <div>
            <Link href="/" className="inline-flex items-center text-sm text-slate-400 hover:text-white mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back Home
            </Link>
            <h1 className="text-2xl font-bold text-white mb-2">Upload Source</h1>
            <p className="text-sm text-slate-400">Provide the codebase you want to analyze with RAG.</p>
          </div>

          <Card className="bg-[#111118]/80 backdrop-blur border-[#1e1e2e]">
            <CardContent className="p-6">
               <h3 className="text-sm font-semibold text-slate-200 mb-4 uppercase tracking-wider">Status Overview</h3>
               <div className="space-y-4">
                 <div className="flex items-center justify-between">
                   <span className="text-sm text-slate-400">Files found</span>
                   <span className="text-sm font-display text-slate-200">{processingStatus.fileCount || '-'}</span>
                 </div>
                 <div className="flex items-center justify-between">
                   <span className="text-sm text-slate-400">Chunks created</span>
                   <span className="text-sm font-display text-slate-200">{processingStatus.chunkCount || '-'}</span>
                 </div>
               </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col">
          {!isProcessing && !isCompleted ? (
            <Card className="flex-1">
              <div className="flex border-b border-[#1e1e2e]">
                <button
                  onClick={() => setTab('github')}
                  className={cn(
                    "flex-1 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2",
                    tab === 'github' ? "text-indigo-400 border-b-2 border-indigo-500 bg-[#1e1e2e]/20" : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  <Github className="w-4 h-4" /> GitHub URL
                </button>
                <button
                  onClick={() => setTab('zip')}
                  className={cn(
                    "flex-1 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2",
                    tab === 'zip' ? "text-indigo-400 border-b-2 border-indigo-500 bg-[#1e1e2e]/20" : "text-slate-400 hover:text-slate-200"
                  )}
                >
                  <FolderArchive className="w-4 h-4" /> Upload ZIP
                </button>
              </div>

              <CardContent className="p-8">
                <AnimatePresence mode="wait">
                  {tab === 'github' ? (
                    <motion.form
                      key="github"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      onSubmit={handleGithubSubmit}
                      className="space-y-6"
                    >
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Repository URL</label>
                        <Input 
                          placeholder="https://github.com/user/repo" 
                          icon={<LinkIcon className="w-4 h-4" />}
                          value={githubUrl}
                          onChange={(e) => setGithubUrl(e.target.value)}
                        />
                      </div>
                      <Button type="submit" size="lg" className="w-full gap-2">
                        Clone & Analyze Repository <ArrowRight className="w-4 h-4" />
                      </Button>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="zip"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="space-y-6"
                    >
                      <UploadZone onDrop={handleZipDrop} onFileSelect={handleZipSelect} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1"
            >
              <Card className="h-full flex flex-col items-center justify-center p-12 text-center">
                 <ProcessingSteps status={processingStatus} />
                 
                 {isCompleted && (
                   <motion.div 
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     className="mt-12 w-full"
                   >
                     <Button 
                       size="lg" 
                       className="w-full gap-2"
                       onClick={() => router.push('/chat')}
                     >
                       Continue to Chat <ArrowRight className="w-4 h-4" />
                     </Button>
                   </motion.div>
                 )}
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
