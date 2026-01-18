import { motion } from "framer-motion";
import { Download, Trash2, Maximize2 } from "lucide-react";
import { useDeleteFile } from "@/hooks/use-files";
import { buildUrl, api } from "@shared/routes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";

interface PhotoGridProps {
  photos: any[];
}

export function PhotoGrid({ photos }: PhotoGridProps) {
  const { mutate: deleteFile } = useDeleteFile();

  if (photos.length === 0) {
    return (
      <div className="col-span-full py-20 text-center text-muted-foreground">
        <p>No photos yet. Upload your first memory!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {photos.map((photo, index) => {
        const downloadUrl = buildUrl(api.files.download.path, { id: photo.id });
        
        return (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="group relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-all duration-300"
          >
            <img 
              src={downloadUrl} 
              alt={photo.originalName}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
              <p className="text-white text-sm font-medium truncate mb-2">{photo.originalName}</p>
              <div className="flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/40 border-none text-white backdrop-blur-sm">
                      <Maximize2 className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl w-full p-0 overflow-hidden bg-black/95 border-none">
                     <img src={downloadUrl} alt={photo.originalName} className="w-full h-auto max-h-[85vh] object-contain" />
                  </DialogContent>
                </Dialog>

                <a href={downloadUrl} download>
                  <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/40 border-none text-white backdrop-blur-sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </a>
                
                <Button 
                  size="icon" 
                  variant="destructive" 
                  className="h-8 w-8 rounded-full ml-auto"
                  onClick={() => deleteFile(photo.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
