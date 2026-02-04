import Link from "next/link";
import { Header, Footer } from "@/components/layout";
import { Button } from "@/components/ui/button";

export default function VisualizationNotFound() {
  return (
    <>
      <Header />
      <main className="min-h-screen pt-16 flex items-center justify-center">
        <div className="container-full max-w-lg text-center">
          <h1 className="display-large mb-4">Visualization not found</h1>
          <p className="body-lg text-muted-foreground mb-8">
            This visualization may have been deleted or the link is incorrect.
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild variant="outline" size="lg">
              <Link href="/explore">Browse Visualizations</Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/playground">Create Your Own</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
