"use client";

import { motion } from "motion/react";
import {
  Waves,
  Grid3x3,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  equation: string;
  description: string;
  position: "bottom-left" | "bottom-right" | "top-left" | "top-right" | "center-left" | "center-right";
}

const features: Feature[] = [
  {
    icon: Waves,
    title: "Parametric Surfaces",
    subtitle: "z = f(u, v)",
    equation: "sin(u) * cos(v)",
    description: "From simple paraboloids to Klein bottles. Define surfaces with two parameters and watch them unfold in three dimensions.",
    position: "bottom-left",
  },
  {
    icon: Grid3x3,
    title: "Matrix Transforms",
    subtitle: "Ax = b",
    equation: "[a b; c d] · v",
    description: "Watch space stretch, rotate, and shear. See eigenvectors hold their ground while everything else transforms.",
    position: "center-right",
  },
  {
    icon: Sparkles,
    title: "Strange Attractors",
    subtitle: "dx/dt = σ(y-x)",
    equation: "σ=10, ρ=28, β=8/3",
    description: "Lorenz butterflies and Rössler spirals. Chaos that somehow finds order in the infinite.",
    position: "bottom-right",
  },
  {
    icon: TrendingUp,
    title: "Calculus",
    subtitle: "∇f · n",
    equation: "∂f/∂x, ∂f/∂y",
    description: "Tangent planes kiss surfaces at a single point. Gradient vectors point uphill. See derivatives come alive.",
    position: "center-left",
  },
];

const positionClasses: Record<Feature["position"], string> = {
  "bottom-left": "items-end justify-start pb-20 sm:pb-32",
  "bottom-right": "items-end justify-end pb-20 sm:pb-32 text-right",
  "top-left": "items-end sm:items-start justify-start pb-20 sm:pb-0 sm:pt-32",
  "top-right": "items-end sm:items-start justify-end pb-20 sm:pb-0 sm:pt-32 text-right",
  "center-left": "items-end sm:items-center justify-start pb-20 sm:pb-0",
  "center-right": "items-end sm:items-center justify-end pb-20 sm:pb-0 text-right",
};

const contentAlignClasses: Record<Feature["position"], string> = {
  "bottom-left": "",
  "bottom-right": "ml-auto",
  "top-left": "",
  "top-right": "ml-auto",
  "center-left": "",
  "center-right": "ml-auto",
};

const flexDirection: Record<Feature["position"], string> = {
  "bottom-left": "",
  "bottom-right": "flex-row-reverse",
  "top-left": "",
  "top-right": "flex-row-reverse",
  "center-left": "",
  "center-right": "flex-row-reverse",
};

function FeatureSection({ feature, index }: { feature: Feature; index: number }) {
  const isRightAligned = feature.position.includes("right");
  
  return (
    <section className={`relative h-screen flex overflow-hidden ${positionClasses[feature.position]}`}>
      <div className="container-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`max-w-sm sm:max-w-md ${contentAlignClasses[feature.position]}`}
        >
          {index === 0 && (
            <p className={`text-primary font-mono text-sm tracking-widest mb-6 ${isRightAligned ? "text-right" : ""}`}>
              [ 01 — VISUALIZE ]
            </p>
          )}
          
          <div className={`flex items-center gap-4 mb-4 ${flexDirection[feature.position]}`}>
            <div className="p-2.5 rounded-lg border border-border bg-background/80 backdrop-blur-sm">
              <feature.icon className="h-5 w-5 text-primary" />
            </div>
            <p className="text-sm font-mono text-foreground/60 uppercase tracking-widest">
              0{index + 1} / 04
            </p>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-2 sm:mb-3">
            {feature.title}
          </h2>
          
          <p className="font-mono text-xl sm:text-3xl text-primary mb-3 sm:mb-4 tracking-tight">
            {feature.subtitle}
          </p>
          
          <p className="text-foreground/70 text-base sm:text-lg leading-relaxed">
            {feature.description}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <>
      {features.map((feature, index) => (
        <FeatureSection key={feature.title} feature={feature} index={index} />
      ))}
    </>
  );
}
