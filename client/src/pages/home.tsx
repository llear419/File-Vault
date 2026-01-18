import { Layout } from "@/components/layout";
import { FileUploadZone } from "@/components/file-upload-zone";
import { PhotoGrid } from "@/components/photo-grid";
import { useFiles } from "@/hooks/use-files";
import { Skeleton } from "@/components/ui/skeleton";
import { api, buildUrl } from "@shared/routes";
import { useMemo } from "react";

export default function Home() {
  const { data: photos, isLoading, error } = useFiles('photo');

  const backgroundPhoto = useMemo(() => {
    if (!photos || photos.length === 0) return null;
    // Pick the most recent photo
    const latest = [...photos].sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    )[0];
    return buildUrl(api.files.download.path, { id: latest.id });
  }, [photos]);

  return (
    <Layout>
      <div className="relative min-h-screen">
        {/* Background Layer */}
        <div 
          className="fixed inset-0 z-[-1] transition-all duration-1000"
          style={{
            backgroundImage: backgroundPhoto ? `url(${backgroundPhoto})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: !backgroundPhoto ? 'hsl(var(--background))' : 'transparent'
          }}
        >
          {/* Dark Wash Over Background */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        </div>

        <div className="container mx-auto max-w-7xl px-4 py-8 md:px-8 space-y-12 animate-enter relative z-10">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-20">
            <div className="text-center md:text-left">
              <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-white drop-shadow-lg">
                flyingstudio22
              </h1>
              <p className="text-white/80 mt-4 text-xl md:text-2xl font-light">
                Elevating your digital creative studio experience.
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sidebar-like controls on Home */}
            <div className="lg:col-span-4 space-y-6">
              <section className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-xl">
                <h2 className="text-white font-bold mb-4 flex items-center gap-2">
                  Add New Photo
                </h2>
                <FileUploadZone category="photo" />
              </section>
            </div>

            {/* Gallery Grid */}
            <section className="lg:col-span-8 min-h-[400px]">
              <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10">
                <h2 className="text-white text-2xl font-bold mb-8">Recent Gallery</h2>
                {isLoading ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                      <Skeleton key={i} className="aspect-square rounded-2xl bg-white/10" />
                    ))}
                  </div>
                ) : error ? (
                  <div className="text-red-300 bg-red-500/20 p-4 rounded-xl border border-red-500/50">
                    Failed to load photos. Please try again later.
                  </div>
                ) : (
                  <PhotoGrid photos={photos || []} />
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}
