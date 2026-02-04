"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ShowcaseItem {
  title: string;
  category: string;
  equation: string;
  description: string;
  position: "bottom-left" | "bottom-right" | "top-left" | "top-right" | "center-left" | "center-right";
}

const showcaseItems: ShowcaseItem[] = [
  {
    title: "Lorenz Attractor",
    category: "Chaos Theory",
    equation: "σ=10, ρ=28, β=8/3",
    description: "The butterfly that started chaos theory. Watch trajectories diverge from nearly identical starting points.",
    position: "bottom-right",
  },
  {
    title: "Möbius Strip",
    category: "Topology",
    equation: "(1+v/2·cos(u/2))·cos(u)",
    description: "A surface with only one side and one edge. Travel along it and return upside down.",
    position: "center-left",
  },
  {
    title: "Saddle Surface",
    category: "Calculus",
    equation: "z = x² - y²",
    description: "A hyperbolic paraboloid. Every point is a saddle point with positive and negative curvature.",
    position: "center-right",
  },
  {
    title: "Rotation Matrix",
    category: "Linear Algebra",
    equation: "[cos θ, -sin θ; sin θ, cos θ]",
    description: "Watch basis vectors rotate as θ changes. The determinant stays 1, preserving area.",
    position: "top-left",
  },
];

const positionClasses: Record<ShowcaseItem["position"], string> = {
  "bottom-left": "items-end justify-start pb-20 sm:pb-32",
  "bottom-right": "items-end justify-end pb-20 sm:pb-32 text-right",
  "top-left": "items-end sm:items-start justify-start pb-20 sm:pb-0 sm:pt-32",
  "top-right": "items-end sm:items-start justify-end pb-20 sm:pb-0 sm:pt-32 text-right",
  "center-left": "items-end sm:items-center justify-start pb-20 sm:pb-0",
  "center-right": "items-end sm:items-center justify-end pb-20 sm:pb-0 text-right",
};

const contentAlignClasses: Record<ShowcaseItem["position"], string> = {
  "bottom-left": "",
  "bottom-right": "ml-auto",
  "top-left": "",
  "top-right": "ml-auto",
  "center-left": "",
  "center-right": "ml-auto",
};

const flexDirection: Record<ShowcaseItem["position"], string> = {
  "bottom-left": "",
  "bottom-right": "flex-row-reverse",
  "top-left": "",
  "top-right": "flex-row-reverse",
  "center-left": "",
  "center-right": "flex-row-reverse",
};

function ShowcaseSection({ item, index }: { item: ShowcaseItem; index: number }) {
  const isRightAligned = item.position.includes("right");
  
  return (
    <section className={`relative h-screen flex overflow-hidden ${positionClasses[item.position]}`}>
      <div className="container-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`max-w-sm sm:max-w-md ${contentAlignClasses[item.position]}`}
        >
          {index === 0 && (
            <p className={`text-primary font-mono text-sm tracking-widest mb-6 ${isRightAligned ? "text-right" : ""}`}>
              [ 03 — SHOWCASE ]
            </p>
          )}
          
          <div className={`flex items-center gap-3 mb-4 ${flexDirection[item.position]}`}>
            <span className="text-sm font-mono text-foreground/60 uppercase tracking-widest">
              0{index + 1} / 04
            </span>
            <span className="text-xs font-mono text-primary/60 px-2 py-0.5 rounded border border-primary/20">
              {item.category}
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-2">
            {item.title}
          </h2>
          
          <p className="font-mono text-lg sm:text-2xl text-primary mb-3 sm:mb-4 tracking-tight">
            {item.equation}
          </p>
          
          <p className="text-foreground/70 text-base sm:text-lg leading-relaxed mb-4 sm:mb-5">
            {item.description}
          </p>

          <Link
            href="/presets"
            className={`group inline-flex items-center gap-2 text-base text-foreground/60 hover:text-primary transition-colors ${item.position.includes("right") ? "flex-row-reverse" : ""}`}
          >
            Explore
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export function Showcase() {
  return (
    <>
      {showcaseItems.map((item, index) => (
        <ShowcaseSection key={item.title} item={item} index={index} />
      ))}
    </>
  );
}
