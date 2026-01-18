import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Image, HardDrive, LayoutGrid } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Home", icon: Image },
    { href: "/drive-x", label: "Drive X", icon: HardDrive },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2 text-primary">
            <LayoutGrid className="w-8 h-8" />
            <span className="text-gradient">FlyingStudio22</span>
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={cn(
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

        <div className="p-6 border-t border-border">
          <div className="bg-muted/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Storage</p>
            <div className="h-2 w-full bg-border rounded-full overflow-hidden">
              <div className="h-full bg-primary w-[45%]" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">45 GB of 100 GB used</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden h-16 border-b border-border flex items-center justify-between px-4 bg-card">
          <h1 className="text-lg font-bold text-gradient">FlyingStudio22</h1>
          <div className="flex gap-4">
             {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={cn(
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
