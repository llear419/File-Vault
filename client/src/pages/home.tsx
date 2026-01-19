import { Layout } from "@/components/layout";
import { PhotoGrid } from "@/components/photo-grid";
import { useFiles } from "@/hooks/use-files";
import { Skeleton } from "@/components/ui/skeleton";
import { api, buildUrl } from "@shared/routes";
import { useMemo } from "react";
import { SiDiscord } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export default function Home() {
  const { data: photos, isLoading, error } = useFiles('photo');
  const { data: user } = useQuery<any>({ queryKey: ["/api/auth/me"] });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/me"], null);
    },
  });

  const backgroundPhoto = useMemo(() => {
    if (!photos || photos.length === 0) return null;
    const latest = [...photos].sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    )[0];
    return buildUrl(api.files.download.path, { id: latest.id });
  }, [photos]);

  return (
    <Layout>
      {(layoutProps: any) => (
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

          <div className="container mx-auto max-w-7xl px-4 py-8 md:px-8 space-y-24 animate-enter relative z-10">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-32">
              <div className="text-center md:text-left w-full space-y-6">
                <h1 
                  className="text-5xl md:text-8xl font-display font-bold tracking-tight drop-shadow-lg text-gradient cursor-pointer active:scale-95 transition-transform"
                  onClick={layoutProps?.triggerFart}
                >
                  FlyingStudio22
                </h1>
                <p 
                  className="text-white/80 text-xl md:text-3xl font-light max-w-2xl mx-auto md:mx-0 cursor-pointer active:opacity-60 transition-all"
                  onClick={layoutProps?.triggerFart}
                >
                  What if the real Epstein files are the friends we made along the way.
                </p>
              </div>
            </header>

            {/* Discord Profile Card Section */}
            <section className="max-w-2xl mx-auto md:mx-0">
              <div className="bg-[#5865F2]/10 backdrop-blur-md rounded-3xl p-8 border border-[#5865F2]/30 shadow-2xl flex flex-col md:flex-row items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-[#5865F2] flex items-center justify-center text-white text-4xl shadow-lg overflow-hidden">
                  {user?.avatar ? (
                    <Avatar className="w-full h-full">
                      <AvatarImage src={`https://cdn.discordapp.com/avatars/${user.discordId}/${user.avatar}.png`} />
                      <AvatarFallback><SiDiscord /></AvatarFallback>
                    </Avatar>
                  ) : (
                    <SiDiscord />
                  )}
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-white text-2xl font-bold">
                    {user ? `Hello, ${user.username}` : "Discord Profile"}
                  </h3>
                  <p className="text-white/60 mb-4">
                    {user ? "You are connected" : "Connect to display your identity"}
                  </p>
                  {user ? (
                    <Button 
                      variant="outline" 
                      className="text-white border-white/20 hover:bg-white/10"
                      onClick={() => logoutMutation.mutate()}
                    >
                      Logout
                    </Button>
                  ) : (
                    <Button 
                      className="bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-xl px-8"
                      onClick={() => window.location.href = "/api/auth/discord"}
                    >
                      Connect Discord
                    </Button>
                  )}
                </div>
              </div>
            </section>

            {/* Gallery Section - Pushed further down */}
            <div className="max-w-5xl mx-auto pt-20 pb-32">
              <section className="min-h-[400px]">
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-10 border border-white/10 shadow-inner">
                  <h2 className="text-white text-3xl font-bold mb-10 text-center tracking-widest uppercase opacity-80">
                    Curated Gallery
                  </h2>
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                      {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="aspect-square rounded-2xl bg-white/10" />
                      ))}
                    </div>
                  ) : error ? (
                    <div className="text-red-300 bg-red-500/20 p-6 rounded-xl border border-red-500/50">
                      Failed to load gallery.
                    </div>
                  ) : photos && photos.length > 0 ? (
                    <PhotoGrid photos={photos} />
                  ) : (
                    <div className="text-center py-24 text-white/30 border border-dashed border-white/10 rounded-2xl">
                      Gallery is currently empty.
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
