"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { useAuth, SignOutButton } from "@/components/auth";
import { cn } from "@/lib/utils";
import { Logo3D } from "@/components/ui/logo-3d";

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
  const { user, isLoading } = useAuth();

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
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-lg tracking-tight"
          >
            <Logo3D size={32} syncWithScroll />
            VERTEX
          </Link>

          <div className="flex items-center gap-3">
            {isLoading ? (
              <span className="text-xs text-muted-foreground">...</span>
            ) : user ? (
              <div className="flex items-center gap-3">
                {user.user_metadata?.avatar_url && (
                  <Image
                    src={user.user_metadata.avatar_url}
                    alt={user.user_metadata.user_name || "User"}
                    width={32}
                    height={32}
                    className="rounded-full"
                    unoptimized
                  />
                )}
                <span className="text-sm hidden sm:inline">
                  {user.user_metadata?.user_name || user.email}
                </span>
                <SignOutButton />
              </div>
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
                <Logo3D size={32} syncWithScroll />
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
