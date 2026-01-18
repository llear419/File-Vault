import { File as FileIcon, Download, Trash2, FileText, Image, Video, Music, MoreVertical } from "lucide-react";
import { format } from "date-fns";
import { useDeleteFile } from "@/hooks/use-files";
import { buildUrl, api } from "@shared/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface FileTableProps {
  files: any[];
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return <Image className="w-5 h-5 text-purple-500" />;
  if (mimeType.startsWith('video/')) return <Video className="w-5 h-5 text-red-500" />;
  if (mimeType.startsWith('audio/')) return <Music className="w-5 h-5 text-yellow-500" />;
  if (mimeType.includes('pdf')) return <FileText className="w-5 h-5 text-red-600" />;
  return <FileIcon className="w-5 h-5 text-blue-500" />;
}

function formatSize(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function FileTable({ files }: FileTableProps) {
  const { mutate: deleteFile } = useDeleteFile();

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <FileIcon className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold">No files found</h3>
        <p className="text-muted-foreground mt-2">Upload some documents to get started.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4 hidden sm:table-cell">Size</th>
            <th className="px-6 py-4 hidden md:table-cell">Date Modified</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {files.map((file) => (
            <tr key={file.id} className="group hover:bg-muted/30 transition-colors">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-background border border-border">
                    {getFileIcon(file.mimeType)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground truncate max-w-[200px] sm:max-w-xs">{file.originalName}</p>
                    <p className="text-xs text-muted-foreground sm:hidden">{formatSize(file.size)}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-muted-foreground hidden sm:table-cell font-mono text-xs">
                {formatSize(file.size)}
              </td>
              <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">
                {format(new Date(file.createdAt), 'MMM dd, yyyy')}
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  <a 
                    href={buildUrl(api.files.download.path, { id: file.id })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex"
                  >
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                      <Download className="w-4 h-4" />
                    </Button>
                  </a>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <a 
                        href={buildUrl(api.files.download.path, { id: file.id })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sm:hidden"
                      >
                        <DropdownMenuItem>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </DropdownMenuItem>
                      </a>
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => deleteFile(file.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
