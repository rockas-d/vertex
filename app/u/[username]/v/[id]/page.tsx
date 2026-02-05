import { Suspense } from "react";
import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout";
import { createClient } from "@/lib/supabase/server";
import type { Visualization } from "@/lib/supabase/types";
import { VisualizationRenderer } from "@/lib/visualizations/renderer";

interface Props {
  params: Promise<{ username: string; id: string }>;
}

interface CreatorProfile {
  username: string | null;
  avatar_url: string | null;
}

const getVisualization = cache(
  async (id: string): Promise<(Visualization & { profiles: CreatorProfile | null }) | null> => {
    const supabase = await createClient();

    const { data: vizData, error: vizError } = await supabase
      .from("visualizations")
      .select("*")
      .eq("id", id)
      .single();

    if (vizError || !vizData) {
      return null;
    }

    const viz = vizData as Visualization;

    const { data: profileData } = await supabase
      .from("profiles")
      .select("username, avatar_url")
      .eq("id", viz.user_id)
      .single();

    return {
      ...viz,
      profiles: profileData || null,
    } as Visualization & { profiles: CreatorProfile | null };
  },
);

export async function generateMetadata(
  { params }: Props,
  _parent: ResolvingMetadata,
): Promise<Metadata> {
  const { id } = await params;
  const visualization = await getVisualization(id);

  if (!visualization) {
    return {
      title: "Visualization Not Found | Vertex",
      description: "The requested visualization could not be found.",
    };
  }

  const title = `${visualization.title} | Vertex`;
  const description = `Explore this ${visualization.visualization_type.replace("-", " ")} visualization on Vertex - Interactive mathematics visualization sandbox`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Vertex",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SharedVisualizationPage({ params }: Props) {
  const { username, id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const visualization = await getVisualization(id);

  if (!visualization) {
    notFound();
  }

  const vizUsername = visualization.profiles?.username?.toLowerCase();
  if (vizUsername !== username.toLowerCase()) {
    notFound();
  }

  const isOwner = user?.id === visualization.user_id;
  if (!visualization.is_public && !isOwner) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="h-screen overflow-hidden">
        <div className="relative w-full h-full pt-16">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-full bg-background">
                <div className="animate-spin h-12 w-12 border-4 border-accent border-t-transparent rounded-full" />
              </div>
            }
          >
            <VisualizationRenderer visualization={visualization} />
          </Suspense>

          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background to-transparent p-4 sm:p-8">
            <div className="container-full flex items-end justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h1 className="heading-lg sm:heading-xl mb-2">
                  {visualization.title}
                </h1>
                {(visualization.equations?.length > 0 || visualization.equation) && (
                  <p className="mono text-muted-foreground text-xs sm:text-sm truncate">
                    {visualization.equations?.length > 0
                      ? visualization.equations.join(" · ")
                      : visualization.equation}
                  </p>
                )}
                <div className="mt-2 sm:mt-4 flex items-center gap-2 sm:gap-4 text-xs text-muted-foreground">
                  <span className="uppercase tracking-wider">
                    {visualization.visualization_type.replace("-", " ")}
                  </span>
                  {visualization.is_public && (
                    <span className="px-2 py-0.5 bg-accent/20 text-accent rounded">
                      Public
                    </span>
                  )}
                </div>
              </div>

              <Link 
                href={`/u/${visualization.profiles?.username}`}
                className="flex items-center gap-3 flex-shrink-0 group"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium group-hover:text-accent transition-colors">
                    {visualization.profiles?.username}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(visualization.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-muted ring-2 ring-transparent group-hover:ring-accent transition-all">
                  {visualization.profiles?.avatar_url ? (
                    <Image
                      src={visualization.profiles.avatar_url}
                      alt={visualization.profiles.username || "Creator"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-lg font-medium">
                      {visualization.profiles?.username?.[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                </div>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
