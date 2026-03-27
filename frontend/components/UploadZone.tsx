import * as React from 'react';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function UploadZone({ onDrop, onFileSelect }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    onDrop(e);
  };

  return (
    <div
      className={cn(
        "relative rounded-xl border-2 border-dashed bg-[#111118]/50 p-12 transition-all duration-200 ease-in-out cursor-pointer hover:bg-[#111118]",
        isDragActive ? "border-indigo-500 bg-indigo-500/5" : "border-[#2a2a3c]"
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        className="hidden" 
        accept=".zip" 
        ref={fileInputRef} 
        onChange={onFileSelect} 
      />
      <div className="flex flex-col items-center justify-center text-center space-y-4 pointer-events-none">
        <div className="p-4 rounded-full bg-[#1e1e2e]">
          <Upload className="w-8 h-8 text-indigo-400" />
        </div>
        <div>
          <p className="text-lg font-medium text-slate-200">
            Click to upload or drag and drop
          </p>
          <p className="text-sm text-slate-500 mt-1">
            ZIP file containing your project repository (max 200MB)
          </p>
        </div>
      </div>
    </div>
  );
}
