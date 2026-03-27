import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });

export const metadata: Metadata = {
  title: 'Codebase RAG Assistant',
  description: 'Ask natural language questions about your codebase.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="antialiased min-h-screen flex flex-col relative w-full overflow-x-hidden pt-16">
        <header className="fixed top-0 w-full h-16 bg-[#0a0a0f]/80 backdrop-blur-md border-b border-[#1e1e2e] z-50 flex items-center px-6">
          <div className="flex-1 flex items-center">
            <span className="text-xl font-bold font-display tracking-tight text-white flex items-center gap-2">
              <span className="text-indigo-500">&lt;/&gt;</span> CodeRAG
            </span>
          </div>
        </header>
        <main className="flex-1 flex flex-col w-full">
          {children}
        </main>
        <Toaster position="bottom-right" toastOptions={{
          style: { background: '#111118', color: '#f1f5f9', border: '1px solid #1e1e2e' }
        }} />
      </body>
    </html>
  );
}
