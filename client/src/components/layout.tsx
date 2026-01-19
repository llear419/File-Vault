import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Image, HardDrive, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode | ((props: { triggerFart: () => void }) => React.ReactNode) }) {
  const [location] = useLocation();
  const [fartCount, setFartCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);

  const triggerFart = () => {
    const audio = new Audio('/fart.mp3');
    audio.play();
    
    setFartCount(prev => {
      const nextCount = prev + 1;
      if (nextCount >= 10) {
        setShowWarning(true);
        
        // Clear existing timer to prevent overlay/conflict
        if (warningTimerRef.current) {
          clearTimeout(warningTimerRef.current);
        }
        
        // Hide message after 5 seconds and reset count
        warningTimerRef.current = setTimeout(() => {
          setShowWarning(false);
        }, 5000);
        
        return 0; // Reset for next 10 clicks
      }
      return nextCount;
    });
  };

  const playClick = () => {
    const audio = new Audio('/click.mp3');
    audio.play().catch(e => console.error("Error playing sound:", e));
  };

  const navItems = [
    { href: "/", label: "Home", icon: Image },
    { href: "/drive-x", label: "Drive X", icon: HardDrive },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      {/* Spam Warning Message */}
      <AnimatePresence mode="wait">
        {showWarning && (
          <motion.div
            key="spam-warning"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 20 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-0 left-1/2 -translate-x-1/2 z-[100] bg-destructive text-destructive-foreground px-6 py-3 rounded-full shadow-lg font-bold border-2 border-primary/20"
          >
            You've pressed it enough! STOP!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
        <div className="p-6">
          <h1 
            className="text-2xl font-bold flex items-center gap-2 text-primary cursor-pointer active:scale-95 transition-transform"
            onClick={triggerFart}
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
            onClick={triggerFart}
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
            onClick={triggerFart}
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
          {typeof children === 'function' ? (children as any)({ triggerFart }) : children}
        </div>
      </main>
    </div>
  );
}
