import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// GET /api/files?category=...
export function useFiles(category?: 'photo' | 'document') {
  return useQuery({
    queryKey: [api.files.list.path, category],
    queryFn: async () => {
      // Build URL with query parameters
      let url = api.files.list.path;
      if (category) {
        url += `?category=${category}`;
      }
      
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch files');
      return api.files.list.responses[200].parse(await res.json());
    },
  });
}

// POST /api/files (Multipart Upload)
export function useUploadFile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ file, category }: { file: File, category: 'photo' | 'document' }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);

      const res = await fetch(api.files.upload.path, {
        method: 'POST',
        body: formData, // No Content-Type header needed, browser sets boundary
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.files.upload.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error('Failed to upload file');
      }
      return api.files.upload.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.files.list.path] });
      toast({
        title: "Success",
        description: "File uploaded successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}

// DELETE /api/files/:id
export function useDeleteFile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.files.delete.path, { id });
      const res = await fetch(url, { method: api.files.delete.method });
      
      if (!res.ok) {
        if (res.status === 404) throw new Error('File not found');
        throw new Error('Failed to delete file');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.files.list.path] });
      toast({
        title: "Deleted",
        description: "File has been removed",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}
