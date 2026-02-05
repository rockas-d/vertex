"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo3D } from "@/components/ui/logo-3d";

const footerLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/presets", label: "Presets" },
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "Docs" },
];

const HIDDEN_ON_PATHS = ["/playground", "/login"];

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  const pathname = usePathname();
  const isHidden = HIDDEN_ON_PATHS.some((path) => pathname?.startsWith(path));

  if (isHidden) return null;

  return (
    <footer
      className={cn("relative border-t border-border bg-background", className)}
    >
      <div className="container-full py-8">
        <div className="md:hidden flex justify-between">
          <div className="flex flex-col justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Logo3D size={40} />
            </Link>
            <span className="mono text-xs text-muted-foreground">
              Mathematics, visualized
            </span>
            <span className="mono text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} rockas.dev
            </span>
          </div>

          <nav className="flex flex-col items-end gap-3">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="mono text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden md:flex justify-between items-center">
          <div className="flex items-center gap-6">
            <Link href="/">
              <Logo3D size={100} />
            </Link>
            <div className="flex flex-col justify-center h-25 relative">
              <span className="mono text-xs text-muted-foreground">
                Mathematics, visualized
              </span>
              <span className="mono text-xs text-muted-foreground absolute bottom-0 whitespace-nowrap">
                &copy; {new Date().getFullYear()} rockas.dev
              </span>
            </div>
          </div>

          <nav className="flex flex-col items-end gap-3">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="mono text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
