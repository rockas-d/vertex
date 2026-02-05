"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, User, Settings, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/auth";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Logo3D } from "@/components/ui/logo-3d";
import { useLogoColor } from "@/lib/providers/logo-color";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/presets", label: "Presets" },
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "Docs" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, profile, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const isLandingPage = pathname === "/";
  const isPlaygroundPage = pathname?.startsWith("/playground");
  const { color: logoColor } = useLogoColor();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const displayName = profile?.username || user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split("@")[0];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled && !isMenuOpen
            ? "bg-background/90 backdrop-blur-sm border-b border-border"
            : "bg-transparent",
        )}
      >
        <div className="container-full flex items-center justify-between h-16">
          {!isPlaygroundPage && (
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-lg tracking-tight"
            >
              <Logo3D size={32} syncWithScroll={isLandingPage && !isMenuOpen} overrideColor={!isLandingPage ? logoColor : null} />
              VERTEX
            </Link>
          )}
          {isPlaygroundPage && <div />}

          <div className="flex items-center gap-3">
            {isLoading ? (
              <span className="text-xs text-muted-foreground">...</span>
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-accent/10 transition-colors">
                    {avatarUrl && (
                      <Image
                        src={avatarUrl}
                        alt={displayName || "User"}
                        width={28}
                        height={28}
                        className="rounded-full"
                        unoptimized
                      />
                    )}
                    <span className="text-sm hidden sm:inline">
                      {displayName}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href={`/u/${profile?.username}`} className="flex items-center gap-2 cursor-pointer">
                      <User className="h-4 w-4" />
                      View Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center gap-2 cursor-pointer">
                      <Settings className="h-4 w-4" />
                      Account Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive">
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login" className="hidden sm:block">
                <Button variant="ghost" size="sm" className="mono text-xs">
                  SIGN IN
                </Button>
              </Link>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-foreground hover:bg-secondary rounded-md transition-colors"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-100 bg-background"
          >
            <div className="container-full py-6 flex justify-between items-center">
              <Link
                href="/"
                onClick={closeMenu}
                className="flex items-center gap-2 font-bold text-lg tracking-tight"
              >
                <Logo3D size={32} syncWithScroll={isLandingPage && !isMenuOpen} overrideColor={!isLandingPage ? logoColor : null} />
                VERTEX
              </Link>

              <button
                onClick={closeMenu}
                className="p-2 text-foreground hover:bg-secondary rounded-md transition-colors"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!user && !isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="sm:hidden absolute top-20 left-0 container-full"
              >
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="mono text-sm text-primary hover:text-foreground transition-colors"
                >
                  SIGN IN
                </Link>
              </motion.div>
            )}

            <div className="absolute bottom-12 right-0 container-full flex flex-col items-end">
              <nav className="text-right">
                <ul className="space-y-2">
                  {navItems.map((item, index) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + index * 0.05, duration: 0.4 }}
                    >
                      <Link
                        href={item.href}
                        onClick={closeMenu}
                        className="block py-2 text-5xl sm:text-6xl lg:text-8xl xl:text-9xl font-black tracking-tight relative group"
                      >
                        <span className="absolute inset-0 bg-primary scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-300" />
                        <span className="relative group-hover:text-primary-foreground transition-colors">
                          {item.label}
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
