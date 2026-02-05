"use client";

import { Suspense } from "react";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import LandingScene from "@/components/scenes/landing-scene";
import { Header } from "@/components/layout";
import { Features, HowItWorks, Showcase, CTA } from "@/components/landing";

function HeroSection() {
  const scrollToContent = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative w-full h-screen flex flex-col items-center justify-center">
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="flex flex-col items-end">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-black text-[15vw] sm:text-[20vw] leading-none tracking-tighter text-white mix-blend-difference"
            style={{ fontFamily: "var(--font-geist-sans)" }}
          >
            VERTEX
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="-mt-[1vw] sm:-mt-[1.5vw] -mr-[1vw] text-sm sm:text-base font-mono tracking-wide text-white/60"
          >
            &lt;mathematics, visualized&gt;
          </motion.p>
        </div>
      </div>

      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        onClick={scrollToContent}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
        aria-label="Scroll to content"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-6 w-6" />
        </motion.div>
      </motion.button>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Suspense fallback={<div className="fixed inset-0 bg-background" />}>
        <LandingScene />
      </Suspense>

      <div className="relative z-10">
        <Header />
        <main>
          <HeroSection />
          <Features />
          <HowItWorks />
          <Showcase />
          <CTA />
        </main>
      </div>
    </>
  );
}
