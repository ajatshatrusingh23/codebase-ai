'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Search, Server, Cpu, Github, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e1e2e_1px,transparent_1px),linear-gradient(to_bottom,#1e1e2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-24 pb-32 px-6 lg:px-8 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 w-full">
        <motion.div 
          className="flex-1 max-w-2xl text-center lg:text-left"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-sm text-indigo-300 mb-8">
            <span className="flex h-2 w-2 rounded-full bg-indigo-400 mr-2"></span>
            v1.0 is now live
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-white mb-6">
            Ask Anything About <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-transparent bg-clip-text">Any Codebase.</span>
          </h1>
          <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto lg:mx-0">
            Upload your GitHub repository or ZIP file. Our advanced RAG pipeline instantly parses, embeddings, and answers your most complex questions directly from the source code.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link href="/upload">
              <Button size="lg" className="w-full sm:w-auto gap-2">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="https://github.com" target="_blank">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2">
                <Github className="w-4 h-4" /> View on GitHub
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Animated Terminal Preview Component */}
        <motion.div 
          className="flex-1 w-full max-w-lg lg:max-w-none"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="rounded-xl border border-[#1e1e2e] bg-[#111118]/80 backdrop-blur top-4 shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1e1e2e] bg-[#0a0a0f]">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="ml-4 text-xs text-slate-500 font-display">coderag-terminal</span>
            </div>
            <div className="p-6 font-display text-sm text-slate-300 space-y-4">
              <p className="text-indigo-400">❯ Uploading facebook/react...</p>
              <p className="text-emerald-400">✓ Repository cloned successfully.</p>
              <p className="text-emerald-400">✓ 47 relevant files processed & embedded.</p>
              <br />
              <p className="text-slate-100">❯ User: &quot;Where is the component lifecycle implemented?&quot;</p>
              <p className="text-cyan-400">
                Found in: src/react/ReactBaseClasses.js:20
              </p>
              <p className="text-slate-400">
                &quot;The React component lifecycle methods like ComponentDidMount are defined on the Component prototype class...&quot;
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-[#0a0a0f] relative z-10 w-full border-t border-[#1e1e2e]/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-white mb-4">Powerful Features for Developers</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">A fully integrated pipeline designed to scale with your most complex projects without missing context.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:border-indigo-500/50 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)] transition-all duration-300">
              <CardHeader>
                <Server className="w-10 h-10 text-indigo-400 mb-4" />
                <CardTitle>Semantic Code Search</CardTitle>
                <CardDescription>We chunk and embed your code intelligently to preserve function boundaries, giving you precise, token-perfect context retrieval.</CardDescription>
              </CardHeader>
            </Card>
            <Card className="hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(34,211,238,0.1)] transition-all duration-300">
              <CardHeader>
                <Cpu className="w-10 h-10 text-cyan-400 mb-4" />
                <CardTitle>RAG Pipeline</CardTitle>
                <CardDescription>Powered by the latest OpenAI models and ChromaDB, providing pinpoint accuracy along with directly cited file sources and line numbers.</CardDescription>
              </CardHeader>
            </Card>
            <Card className="hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)] transition-all duration-300">
              <CardHeader>
                <Search className="w-10 h-10 text-emerald-400 mb-4" />
                <CardTitle>AI Explanation</CardTitle>
                <CardDescription>Instantly understand undocumented files by selecting them within our tree. The AI will breakdown its purpose and key exports effortlessly.</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-[#1e1e2e] text-center text-sm text-slate-500">
        <p>Built for developers. By AI.</p>
      </footer>
    </div>
  );
}
