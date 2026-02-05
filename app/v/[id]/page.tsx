import { Suspense } from "react";
import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Header, Footer } from "@/components/layout";
import { createClient } from "@/lib/supabase/server";
import type { Visualization } from "@/lib/supabase/types";
import { VisualizationRenderer } from "@/lib/visualizations/renderer";

interface Props {
  params: Promise<{ id: string }>;
}

const getVisualization = cache(async (id: string): Promise<Visualization | null> => {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("visualizations")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Visualization;
});

export async function generateMetadata(
  { params }: Props,
  _parent: ResolvingMetadata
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
  const { id } = await params;
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  const visualization = await getVisualization(id);

  if (!visualization) {
    notFound();
  }

  const isOwner = user?.id === visualization.user_id;
  if (!visualization.is_public && !isOwner) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16">
        <div className="relative w-full h-[calc(100vh-4rem)]">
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
            <div className="container-full">
              <h1 className="heading-lg sm:heading-xl mb-2">{visualization.title}</h1>
              {visualization.equation && (
                <p className="mono text-muted-foreground text-xs sm:text-sm truncate">
                  {visualization.equation}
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
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
