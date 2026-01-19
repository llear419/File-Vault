import { Layout } from "@/components/layout";
import { FileUploadZone } from "@/components/file-upload-zone";
import { FileTable } from "@/components/file-table";
import { useFiles } from "@/hooks/use-files";
import { Skeleton } from "@/components/ui/skeleton";

export default function DriveX() {
  const { data: files, isLoading, error } = useFiles('document');

  return (
    <Layout>
      {(layoutProps: any) => (
        <div className="container mx-auto max-w-7xl px-4 py-8 md:px-8 space-y-8 animate-enter">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 
                className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground cursor-pointer active:scale-95 transition-transform inline-block"
                onClick={layoutProps?.triggerFart}
              >
                Drive X
              </h1>
              <p className="text-muted-foreground mt-2">
                Browse and download files directly from the FlyingStudio22 vault.
              </p>
            </div>
          </header>

          {/* File List */}
          <section className="min-h-[500px]">
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full rounded-xl bg-muted" />
                <Skeleton className="h-16 w-full rounded-xl bg-muted/50" />
                <Skeleton className="h-16 w-full rounded-xl bg-muted/50" />
                <Skeleton className="h-16 w-full rounded-xl bg-muted/50" />
              </div>
            ) : error ? (
              <div className="text-red-500 bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                Error loading files. Check your connection.
              </div>
            ) : (
              <FileTable files={files || []} />
            )}
          </section>
        </div>
      )}
    </Layout>
  );
}
