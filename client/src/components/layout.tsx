import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Image, HardDrive, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const playClick = () => {
    const audio = new Audio('/click.mp3');
    audio.play().catch(e => console.error("Error playing sound:", e));
  };

  const navItems = [
    { href: "/", label: "Home", icon: Image },
    { href: "/drive-x", label: "Drive X", icon: HardDrive },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
        <div className="p-6">
          <h1 
            className="text-2xl font-bold flex items-center gap-2 text-primary cursor-pointer active:scale-95 transition-transform"
            onClick={() => {
              const audio = new Audio('/fart.mp3');
              audio.play();
            }}
          >
            <LayoutGrid className="w-8 h-8" />
            <span className="text-gradient">FlyingStudio22</span>
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                onClick={playClick}
                className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200",
                isActive 
                  ? "bg-primary/10 text-primary shadow-sm" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}>
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-border flex justify-center">
          <Button 
            size="icon" 
            variant="ghost" 
            className="w-12 h-12 rounded-full hover:bg-primary/10 transition-all active:scale-90"
            onClick={() => {
              const audio = new Audio('/fart.mp3');
              audio.play();
            }}
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-[#00ced1] to-[#ff8c00] opacity-50" />
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden h-16 border-b border-border flex items-center justify-between px-4 bg-card">
          <h1 
            className="text-lg font-bold text-gradient cursor-pointer active:scale-95 transition-transform"
            onClick={() => {
              const audio = new Audio('/fart.mp3');
              audio.play();
            }}
          >
            FlyingStudio22
          </h1>
          <div className="flex gap-4">
             {navItems.map((item) => (
                <Link 
                  key={item.href} 
                  href={item.href} 
                  onClick={playClick}
                  className={cn(
                  "p-2 rounded-lg",
                  location === item.href ? "bg-primary/10 text-primary" : "text-muted-foreground"
                )}>
                  <item.icon className="w-5 h-5" />
                </Link>
             ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-background">
          {children}
        </div>
      </main>
    </div>
  );
}
