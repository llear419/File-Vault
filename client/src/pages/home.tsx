import { Layout } from "@/components/layout";
import { FileUploadZone } from "@/components/file-upload-zone";
import { PhotoGrid } from "@/components/photo-grid";
import { useFiles } from "@/hooks/use-files";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: photos, isLoading, error } = useFiles('photo');

  return (
    <Layout>
      <div className="container mx-auto max-w-7xl px-4 py-8 md:px-8 space-y-8 animate-enter">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground">
              Photos
            </h1>
            <p className="text-muted-foreground mt-2">
              Your captured memories, beautifully organized.
            </p>
          </div>
        </header>

        {/* Upload Area */}
        <section className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-1 border border-border shadow-sm">
          <FileUploadZone category="photo" />
        </section>

        {/* Gallery Grid */}
        <section className="min-h-[400px]">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-2xl bg-muted" />
              ))}
            </div>
          ) : error ? (
            <div className="text-red-500 bg-red-500/10 p-4 rounded-xl">
              Failed to load photos. Please try again later.
            </div>
          ) : (
            <PhotoGrid photos={photos || []} />
          )}
        </section>
      </div>
    </Layout>
  );
}
