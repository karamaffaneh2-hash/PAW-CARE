import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Plus, ShoppingBag, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface LayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export function Layout({ children, showNav = true }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50">
      <main className="flex-1 w-full max-w-md mx-auto bg-white min-h-screen shadow-2xl shadow-neutral-200/50 relative overflow-hidden">
        {children}
      </main>

      {showNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
          <div className="w-full max-w-md bg-white/90 backdrop-blur-md border-t border-border/40 pb-safe pt-2 px-4 pointer-events-auto shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)]">
            <div className="flex justify-around items-center h-16">

              {/* Home */}
              <Link href="/">
                <div
                  data-testid="nav-home"
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300",
                    location === "/"
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Home className={cn("w-6 h-6", location === "/" && "fill-current")} />
                  <span className="text-[10px] font-bold tracking-wide">Home</span>
                </div>
              </Link>

              {/* Social / Adopt */}
              <Link href="/social">
                <div
                  data-testid="nav-social"
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300",
                    location.startsWith("/social")
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Heart className={cn("w-6 h-6", location.startsWith("/social") && "fill-current")} />
                  <span className="text-[10px] font-bold tracking-wide">Adopt</span>
                </div>
              </Link>

              {/* Add — center FAB */}
              <Link href="/add-cat">
                <div
                  data-testid="nav-add"
                  className="flex flex-col items-center justify-center -mt-8"
                >
                  <div className="w-14 h-14 bg-gradient-to-tr from-primary to-primary/80 rounded-full shadow-lg shadow-primary/30 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform">
                    <Plus className="w-7 h-7" />
                  </div>
                  <span className="text-[10px] font-bold tracking-wide mt-1 text-muted-foreground">Add</span>
                </div>
              </Link>

              {/* Shop */}
              <Link href="/shop">
                <div
                  data-testid="nav-shop"
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300",
                    location.startsWith("/shop")
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <ShoppingBag className={cn("w-6 h-6", location.startsWith("/shop") && "fill-current")} />
                  <span className="text-[10px] font-bold tracking-wide">Shop</span>
                </div>
              </Link>

            </div>
          </div>
        </nav>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <header className="px-6 py-6 pt-12 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-sm z-40">
      <motion.h1
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-2xl font-display font-black text-foreground"
      >
        {title}
      </motion.h1>
      {action}
    </header>
  );
}
