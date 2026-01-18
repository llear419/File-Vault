import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUploadFile } from '@/hooks/use-files';

interface FileUploadZoneProps {
  category: 'photo' | 'document';
  compact?: boolean;
}

export function FileUploadZone({ category, compact = false }: FileUploadZoneProps) {
  const { mutate: uploadFile, isPending } = useUploadFile();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      uploadFile({ file, category });
    });
  }, [uploadFile, category]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: category === 'photo' 
      ? { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'] }
      : undefined 
  });

  if (compact) {
    return (
      <div {...getRootProps()} className={cn(
        "cursor-pointer transition-all duration-200 border border-dashed rounded-lg flex items-center justify-center gap-2 px-4 py-2",
        isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
        isPending && "opacity-50 cursor-wait pointer-events-none"
      )}>
        <input {...getInputProps()} />
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
        ) : (
          <UploadCloud className="w-4 h-4 text-primary" />
        )}
        <span className="text-sm font-medium text-foreground">Upload</span>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative group cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 ease-out",
        "flex flex-col items-center justify-center text-center p-8",
        isDragActive 
          ? "border-primary bg-primary/5 scale-[1.01] shadow-lg shadow-primary/10" 
          : "border-border bg-card/50 hover:border-primary/50 hover:bg-card",
        isPending && "opacity-50 cursor-wait pointer-events-none"
      )}
    >
      <input {...getInputProps()} />
      <div className={cn(
        "p-4 rounded-full bg-muted mb-4 transition-colors group-hover:bg-primary/10",
        isDragActive && "bg-primary/20"
      )}>
        {isPending ? (
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        ) : (
          <UploadCloud className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
        )}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">
        {isPending ? "Uploading..." : (isDragActive ? "Drop files now" : `Upload ${category === 'photo' ? 'Photos' : 'Files'}`)}
      </h3>
      <p className="text-sm text-muted-foreground max-w-xs">
        Drag & drop files here, or click to select from your computer
      </p>
    </div>
  );
}
