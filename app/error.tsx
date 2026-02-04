"use client";

import { useEffect } from "react";
import { Header, Footer } from "@/components/layout";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16 flex items-center justify-center">
        <div className="container-full max-w-lg text-center">
          <h1 className="display-medium mb-4">Something went wrong</h1>
          <p className="body-lg text-muted-foreground mb-8">
            An unexpected error occurred. Please try again.
          </p>
          <Button onClick={reset} size="lg">
            Try again
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
