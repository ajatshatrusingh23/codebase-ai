import * as React from 'react';
import { FileNode } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { ChevronRight, ChevronDown, File, FileCode, FileJson, Folder, FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const getFileIcon = (filename: string) => {
  if (filename.endsWith('.js') || filename.endsWith('.ts') || filename.endsWith('.tsx') || filename.endsWith('.jsx')) {
    return <FileCode className="w-4 h-4 text-cyan-400" />;
  }
  if (filename.endsWith('.json')) return <FileJson className="w-4 h-4 text-amber-400" />;
  if (filename.endsWith('.md')) return <File className="w-4 h-4 text-slate-300" />;
  return <File className="w-4 h-4 text-slate-400" />;
};

export function FileTreeNode({ node, depth = 0 }: { node: FileNode; depth?: number }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const { selectedFile, selectFile } = useAppStore();

  const isSelected = selectedFile === node.path;
  const isDir = node.type === 'directory';

  const handleClick = () => {
    if (isDir) {
      setIsOpen(!isOpen);
    } else {
      selectFile(node.path);
    }
  };

  return (
    <div>
      <div 
        className={cn(
          "flex items-center py-1 px-2 cursor-pointer text-sm transition-colors rounded-sm hover:bg-[#1e1e2e]",
          isSelected && !isDir && "bg-indigo-500/20 text-indigo-300"
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={handleClick}
      >
        <div className="w-4 h-4 mr-1 flex items-center justify-center">
          {isDir && (isOpen ? <ChevronDown className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />)}
        </div>
        
        <div className="flex items-center gap-2">
          {isDir ? (isOpen ? <FolderOpen className="w-4 h-4 text-indigo-400" /> : <Folder className="w-4 h-4 text-indigo-400" />) : getFileIcon(node.name)}
          <span className={cn("truncate max-w-[150px]", isSelected ? "text-indigo-200" : "text-slate-300")}>{node.name}</span>
        </div>
      </div>
      
      <AnimatePresence>
        {isDir && isOpen && node.children && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {node.children.map(child => (
              <FileTreeNode key={child.path} node={child} depth={depth + 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FileTree({ tree }: { tree: FileNode[] }) {
  return (
    <div className="py-2 text-slate-300 select-none overflow-y-auto w-full h-full font-display">
      {tree.map(node => (
        <FileTreeNode key={node.path} node={node} />
      ))}
    </div>
  );
}
