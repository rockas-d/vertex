import Link from "next/link";
import { Header, Footer } from "@/components/layout";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="min-h-screen pt-16 flex items-center justify-center">
        <div className="container-full max-w-lg text-center">
          <h1 className="display-huge mb-4 text-accent">404</h1>
          <p className="heading-lg mb-2">Page not found</p>
          <p className="body-lg text-muted-foreground mb-8">
            This page doesn&apos;t exist in our mathematical universe.
          </p>
          <Button asChild size="lg">
            <Link href="/">Return to Origin</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
