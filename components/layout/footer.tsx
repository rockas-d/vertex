"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Logo3D } from "@/components/ui/logo-3d";

const footerLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/presets", label: "Presets" },
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "Docs" },
];

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  return (
    <footer
      className={cn(
        "relative z-20 border-t border-border bg-background",
        className,
      )}
    >
      <div className="container-full py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex flex-col gap-2">
            <Link href="/" className="flex items-center gap-2">
              <Logo3D size={40} />
            </Link>
            <span className="mono text-xs text-muted-foreground">
              Mathematics, visualized
            </span>
          </div>

          <nav className="flex flex-wrap gap-6">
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

          <div className="mono text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Demetrios Rockas
          </div>
        </div>
      </div>
    </footer>
  );
}
