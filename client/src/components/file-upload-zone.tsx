import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUploadFile } from '@/hooks/use-files';

interface FileUploadZoneProps {
  category: 'document';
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
    accept: undefined 
  });

  // Always return null to hide upload UI
  return null;
}
