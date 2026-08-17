"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Header } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/animations";
import { useLogoColor } from "@/lib/providers/logo-color";

interface PublicVisualization {
  id: string;
  title: string;
  equation: string | null;
  visualization_type: string;
  created_at: string;
  user_id: string;
  profiles: { username: string | null } | null;
}

interface ExploreResponse {
  data: PublicVisualization[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const TYPE_COLORS: Record<string, string> = {
  "parametric-surface": "#00d4ff",
  "matrix-transform": "#ff6b6b",
  "strange-attractor": "#ff00d4",
  "tangent-plane": "#00ff88",
  "gradient-vector": "#ffa500",
  "surface-normal": "#a855f7",
};

const TYPE_LABELS: Record<string, string> = {
  "parametric-surface": "Surface",
  "matrix-transform": "Matrix",
  "strange-attractor": "Attractor",
  "tangent-plane": "Tangent",
  "gradient-vector": "Gradient",
  "surface-normal": "Normal",
};

const TYPE_SYMBOLS: Record<string, string> = {
  "parametric-surface": "∫∫",
  "matrix-transform": "[ ]",
  "strange-attractor": "∞",
  "tangent-plane": "∇",
  "gradient-vector": "→",
  "surface-normal": "⊥",
};

const FILTER_TYPES: { value: string; label: string }[] = [
  { value: "", label: "All" },
  { value: "parametric-surface", label: "Surfaces" },
  { value: "matrix-transform", label: "Matrices" },
  { value: "strange-attractor", label: "Attractors" },
  { value: "tangent-plane", label: "Tangent" },
  { value: "gradient-vector", label: "Gradients" },
  { value: "surface-normal", label: "Normals" },
];

function VisualizationCard({ viz, index }: { viz: PublicVisualization; index: number }) {
  const typeLabel = TYPE_LABELS[viz.visualization_type] || viz.visualization_type;
  const typeColor = TYPE_COLORS[viz.visualization_type] || "#d4ff00";
  const typeSymbol = TYPE_SYMBOLS[viz.visualization_type] || "∑";
  const date = new Date(viz.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.03, ease: ease.premium }}
    >
      <Link href={`/u/${viz.profiles?.username}/v/${viz.id}`}>
        <div className="group relative flex flex-col items-start gap-3 p-5 text-left transition-all border border-white/10 rounded-lg hover:bg-white/[0.02] hover:border-white/20 h-full">
          <div className="flex items-center justify-between w-full mb-1">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: typeColor }}
              />
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
                {typeLabel}
              </span>
            </div>
            <span className="font-mono text-lg text-muted-foreground/30">
              {typeSymbol}
            </span>
          </div>

          <h3 className="text-lg font-bold tracking-tight group-hover:text-primary transition-colors line-clamp-1">
            {viz.title}
          </h3>

          {viz.equation && (
            <p className="text-sm text-muted-foreground font-mono truncate w-full flex-1">
              {viz.equation}
            </p>
          )}

          <div className="flex items-center justify-between w-full mt-auto pt-3 border-t border-border/50">
            <span className="font-mono text-xs text-muted-foreground/60">
              {date}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: ease.premium }}
      className="text-center py-16"
    >
      <div className="text-6xl mb-4 text-muted-foreground/30">∅</div>
      <h3 className="text-lg font-bold mb-2">No visualizations found</h3>
      <p className="text-muted-foreground text-sm max-w-md mx-auto">
        {hasFilters
          ? "Try adjusting your filters."
          : "Be the first to share! Create one in the playground."}
      </p>
      {!hasFilters && (
        <Link href="/playground">
          <Button className="mt-6">Open Playground</Button>
        </Link>
      )}
    </motion.div>
  );
}

type ExploreResult =
  | {
      key: string;
      visualizations: PublicVisualization[];
      total: number;
      totalPages: number;
    }
  | { key: string; error: string };

export default function ExplorePage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<ExploreResult | null>(null);
  const { setColor } = useLogoColor();

  // The result carries the query it answers, so loading and data both derive
  // from render state instead of being synced through the effect.
  const queryKey = `${page}|${search}|${typeFilter}|${retryCount}`;
  const isCurrent = result?.key === queryKey;
  const loading = !isCurrent;
  const error = isCurrent && "error" in result ? result.error : null;
  const visualizations = isCurrent && !("error" in result) ? result.visualizations : [];
  const total = isCurrent && !("error" in result) ? result.total : 0;
  const totalPages = isCurrent && !("error" in result) ? result.totalPages : 1;

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "12");
      if (search) params.set("search", search);
      if (typeFilter) params.set("type", typeFilter);

      try {
        const res = await fetch(`/api/explore?${params}`);
        if (!res.ok) {
          throw new Error("Failed to fetch visualizations");
        }

        const data: ExploreResponse = await res.json();
        if (cancelled) return;
        setResult({
          key: queryKey,
          visualizations: data.data,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages,
        });
      } catch (err) {
        if (cancelled) return;
        setResult({
          key: queryKey,
          error: err instanceof Error ? err.message : "Something went wrong",
        });
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [queryKey, page, search, typeFilter]);

  useEffect(() => {
    const color = typeFilter ? TYPE_COLORS[typeFilter] : null;
    setColor(color);
    return () => setColor(null);
  }, [typeFilter, setColor]);

  return (
    <>
      <Header />
      <main>
        <section className="h-[60vh] flex items-end pb-16">
          <div className="container-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.premium }}
            >
              <h1 className="text-[15vw] sm:text-[10vw] font-black tracking-tighter leading-[0.9] mb-2">
                EXPLORE
              </h1>
              <p className="text-base text-muted-foreground whitespace-nowrap">
                Community visualizations. Click to view.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="min-h-screen pb-20">
          <div className="container-full">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: ease.premium }}
              className="flex flex-wrap items-center justify-between gap-6 mb-6"
            >
              <div className="flex flex-wrap gap-6">
                {FILTER_TYPES.map(({ value, label }) => {
                  const isSelected = typeFilter === value;
                  const color = value ? TYPE_COLORS[value] : "var(--primary)";

                  return (
                    <button
                      key={value}
                      onClick={() => {
                        setTypeFilter(value);
                        setPage(1);
                      }}
                      className={cn(
                        "font-mono text-sm tracking-wider transition-all",
                        isSelected
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        {isSelected && (
                          <motion.span
                            layoutId="type-indicator"
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        )}
                      {label}
                    </span>
                  </button>
                );
              })}
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9 pr-4 py-2 bg-transparent border border-white/10 rounded-lg font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-white/20 transition-colors w-40 sm:w-48"
                />
              </div>
            </motion.div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : error ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={() => setRetryCount((n) => n + 1)}>Try Again</Button>
              </motion.div>
            ) : visualizations.length === 0 ? (
              <EmptyState hasFilters={typeFilter !== "" || search !== ""} />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visualizations.map((viz, index) => (
                    <VisualizationCard key={viz.id} viz={viz} index={index} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: ease.premium }}
                    className="flex items-center justify-center gap-4 mt-12"
                  >
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className={cn(
                        "font-mono text-sm transition-all",
                        page === 1
                          ? "text-muted-foreground/30 cursor-not-allowed"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      ← Prev
                    </button>
                    <span className="font-mono text-xs text-muted-foreground">
                      {page} / {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className={cn(
                        "font-mono text-sm transition-all",
                        page === totalPages
                          ? "text-muted-foreground/30 cursor-not-allowed"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Next →
                    </button>
                  </motion.div>
                )}

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.4, ease: ease.premium }}
                  className="font-mono text-xs text-muted-foreground mt-8"
                >
                  {total} visualization{total !== 1 ? "s" : ""}
                  {typeFilter && ` · ${TYPE_LABELS[typeFilter] || typeFilter}`}
                </motion.p>
              </>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
