"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Header, Footer } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";

interface PublicVisualization {
  id: string;
  title: string;
  equation: string | null;
  visualization_type: string;
  created_at: string;
  user_id: string;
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

const VISUALIZATION_TYPE_LABELS: Record<string, string> = {
  "parametric-surface": "Surface",
  "matrix-transform": "Matrix",
  "strange-attractor": "Attractor",
  "tangent-plane": "Tangent",
  "gradient-vector": "Gradient",
  "surface-normal": "Normal",
};

const FILTER_TYPES: { value: string; label: string }[] = [
  { value: "", label: "All Types" },
  { value: "parametric-surface", label: "Surfaces" },
  { value: "matrix-transform", label: "Matrices" },
  { value: "strange-attractor", label: "Attractors" },
  { value: "tangent-plane", label: "Tangent Planes" },
  { value: "gradient-vector", label: "Gradients" },
  { value: "surface-normal", label: "Normals" },
];

function VisualizationCard({ viz }: { viz: PublicVisualization }) {
  const typeLabel = VISUALIZATION_TYPE_LABELS[viz.visualization_type] || viz.visualization_type;
  const date = new Date(viz.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link href={`/v/${viz.id}`}>
      <div className="group relative bg-card border border-border rounded-lg overflow-hidden hover:border-primary/50 transition-colors">
        <div className="aspect-video bg-muted flex items-center justify-center">
          <div className="text-4xl text-muted-foreground/30 font-mono">
            {viz.visualization_type === "parametric-surface" && "∫∫"}
            {viz.visualization_type === "matrix-transform" && "[ ]"}
            {viz.visualization_type === "strange-attractor" && "∞"}
            {viz.visualization_type === "tangent-plane" && "∇"}
            {viz.visualization_type === "gradient-vector" && "→"}
            {viz.visualization_type === "surface-normal" && "⊥"}
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">
              {viz.title}
            </h3>
            <span className="text-xs text-primary font-mono shrink-0">{typeLabel}</span>
          </div>
          {viz.equation && (
            <p className="text-xs text-muted-foreground font-mono truncate mb-2">
              {viz.equation}
            </p>
          )}
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
      </div>
    </Link>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">∅</div>
      <h3 className="text-lg font-medium mb-2">No visualizations found</h3>
      <p className="text-muted-foreground text-sm max-w-md mx-auto">
        {hasFilters
          ? "Try adjusting your search or filters to find what you're looking for."
          : "Be the first to share a visualization! Create one in the playground and make it public."}
      </p>
      {!hasFilters && (
        <Link href="/playground">
          <Button className="mt-4">Open Playground</Button>
        </Link>
      )}
    </div>
  );
}

export default function ExplorePage() {
  const [visualizations, setVisualizations] = useState<PublicVisualization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchVisualizations = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "12");
      if (search) params.set("search", search);
      if (typeFilter) params.set("type", typeFilter);

      const res = await fetch(`/api/explore?${params}`);
      if (!res.ok) {
        throw new Error("Failed to fetch visualizations");
      }

      const data: ExploreResponse = await res.json();
      setVisualizations(data.data);
      setTotalPages(data.pagination.totalPages);
      setTotal(data.pagination.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter]);

  useEffect(() => {
    fetchVisualizations();
  }, [fetchVisualizations]);

  useEffect(() => {
    setPage(1);
  }, [search, typeFilter]);

  const hasFilters = search !== "" || typeFilter !== "";

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16">
        <div className="container-full section-padding">
          <div className="mb-8">
            <h1 className="display-large mb-4">Explore</h1>
            <p className="body-lg text-muted-foreground">
              Discover visualizations shared by the community.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search visualizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTER_TYPES.map(({ value, label }) => (
                <Button
                  key={value}
                  variant={typeFilter === value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTypeFilter(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-destructive mb-4">{error}</p>
              <Button onClick={fetchVisualizations}>Try Again</Button>
            </div>
          ) : visualizations.length === 0 ? (
            <EmptyState hasFilters={hasFilters} />
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                {total} visualization{total !== 1 ? "s" : ""} found
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                {visualizations.map((viz) => (
                  <VisualizationCard key={viz.id} viz={viz} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
