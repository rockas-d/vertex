"use client";

import { motion } from "motion/react";
import {
  ease,
  staggerContainer,
  staggerItemBlur,
  charContainer,
  charItem,
  viewport,
} from "@/lib/animations";

function SplitText({ text, className }: { text: string; className?: string }) {
  return (
    <motion.span
      variants={charContainer}
      initial="hidden"
      whileInView="visible"
      viewport={viewport.center}
      className={className}
      aria-label={text}
    >
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          variants={charItem}
          className="inline-block"
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.span>
  );
}

function FeaturesIntro() {
  return (
    <section className="relative h-screen flex items-center">
      <div className="container-full relative z-10 flex justify-center">
        <h2 className="text-[15vw] sm:text-[12vw] lg:text-[10vw] font-black tracking-tighter leading-[0.85]">
          <SplitText text="VISUALIZE" />
        </h2>
      </div>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewport.half}
        className="sm:hidden absolute bottom-16 left-0 right-0 z-10 flex justify-center"
      >
        <motion.div
          variants={staggerItemBlur}
          className="flex items-center gap-3 text-center"
        >
          <span className="text-lg font-black tracking-tight text-[#a855f7]">
            motion
          </span>
          <span className="text-[#a855f7]/50">·</span>
          <span className="text-lg font-black tracking-tight text-foreground">
            geometry
          </span>
          <span className="text-[#a855f7]/50">·</span>
          <span className="text-lg font-black tracking-tight text-foreground">
            intuition
          </span>
        </motion.div>
      </motion.div>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewport.half}
        className="hidden sm:block absolute bottom-16 lg:bottom-20 right-[18%] lg:right-[20%] z-10 text-left"
      >
        <motion.div variants={staggerItemBlur}>
          <p className="text-base text-muted-foreground">Mathematics in</p>
          <p className="text-2xl lg:text-3xl font-black tracking-tight text-[#a855f7]">
            motion.
          </p>
        </motion.div>
        <motion.div
          variants={staggerItemBlur}
          className="mt-8 lg:mt-10 ml-12 lg:ml-16"
        >
          <p className="text-base text-muted-foreground">Equations →</p>
          <p className="text-2xl lg:text-3xl font-black tracking-tight text-foreground">
            geometry
          </p>
        </motion.div>
        <motion.div
          variants={staggerItemBlur}
          className="mt-8 lg:mt-10 ml-6 lg:ml-8"
        >
          <p className="text-base text-muted-foreground">Abstractions →</p>
          <p className="text-2xl lg:text-3xl font-black tracking-tight text-foreground">
            intuition
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
}

function ParametricSection() {
  return (
    <section className="relative h-screen flex items-end pb-20 sm:pb-32">
      <div className="container-full relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewport.half}
          className="max-w-4xl"
        >
          <motion.p
            variants={staggerItemBlur}
            className="font-mono text-[#00d4ff] text-xs sm:text-sm mb-3 sm:mb-4 tracking-widest"
          >
            01
          </motion.p>
          <motion.h2
            variants={staggerItemBlur}
            className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter leading-[0.9] mb-4 sm:mb-6"
          >
            z = f(u, v)
          </motion.h2>
          <motion.p
            variants={staggerItemBlur}
            className="text-base sm:text-xl lg:text-2xl text-muted-foreground max-w-sm sm:max-w-md"
          >
            Parametric surfaces. Two parameters, three dimensions, infinite
            forms.
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

function MatrixSection() {
  return (
    <section className="relative h-screen flex items-center justify-end">
      <div className="container-full relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewport.half}
          className="text-right"
        >
          <motion.p
            variants={staggerItemBlur}
            className="font-mono text-[#ff6b6b] text-xs sm:text-sm mb-4 sm:mb-8 tracking-widest"
          >
            02
          </motion.p>
          <motion.h2
            variants={staggerItemBlur}
            className="text-3xl sm:text-5xl lg:text-8xl font-black tracking-tight leading-[1.1]"
          >
            MATRIX
            <br />
            <span className="text-[#ff6b6b]">TRANSFORMS</span>
          </motion.h2>
          <motion.p
            variants={staggerItemBlur}
            className="font-mono text-lg sm:text-xl lg:text-2xl text-muted-foreground mt-4 sm:mt-6"
          >
            Ax = b
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

function AttractorSection() {
  const params = [
    { label: "σ=10", accent: false },
    { label: "ρ=28", accent: false },
    { label: "β=8/3", accent: true },
  ];

  return (
    <section className="relative h-screen flex items-end justify-end pb-20 sm:pb-32">
      <div className="container-full relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewport.half}
          className="text-right"
        >
          <motion.div
            variants={staggerItemBlur}
            className="flex flex-wrap items-baseline justify-end gap-3 sm:gap-6 lg:gap-8 mb-4"
          >
            {params.map((param, i) => (
              <motion.span
                key={param.label}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={viewport.half}
                transition={{
                  duration: 0.5,
                  delay: i * 0.1,
                  ease: ease.premium,
                }}
                className={`font-mono text-lg sm:text-2xl lg:text-4xl ${
                  param.accent ? "text-[#ff00d4]" : "text-muted-foreground"
                }`}
              >
                {param.label}
              </motion.span>
            ))}
          </motion.div>
          <motion.h2
            variants={staggerItemBlur}
            className="text-2xl sm:text-4xl lg:text-6xl font-black tracking-tight"
          >
            Strange Attractors
          </motion.h2>
          <motion.p
            variants={staggerItemBlur}
            className="font-mono text-xs sm:text-sm text-muted-foreground mt-3 sm:mt-4 tracking-widest"
          >
            03 — CHAOS
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

function CalculusSection() {
  return (
    <section className="relative h-screen flex items-center">
      <div className="container-full relative z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewport.half}
        >
          <div className="flex items-end gap-4 sm:gap-8 lg:gap-10">
            <motion.span
              initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={viewport.half}
              transition={{ duration: 0.8, ease: ease.expo }}
              className="text-[18vw] sm:text-[12vw] lg:text-[10vw] font-black text-[#00ff88] leading-none"
            >
              ∇
            </motion.span>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={viewport.half}
              className="pb-2 sm:pb-6 lg:pb-8"
            >
              <motion.p
                variants={staggerItemBlur}
                className="font-mono text-xs sm:text-sm text-[#00ff88] tracking-widest mb-1 sm:mb-2"
              >
                04
              </motion.p>
              <motion.h2
                variants={staggerItemBlur}
                className="text-xl sm:text-3xl lg:text-4xl font-black tracking-tight"
              >
                Calculus
              </motion.h2>
              <motion.p
                variants={staggerItemBlur}
                className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2 max-w-50 sm:max-w-xs"
              >
                Tangent planes. Gradient vectors. Derivatives alive.
              </motion.p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <>
      <FeaturesIntro />
      <ParametricSection />
      <MatrixSection />
      <AttractorSection />
      <CalculusSection />
    </>
  );
}
