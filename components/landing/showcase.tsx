"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ease,
  staggerContainer,
  charContainer,
  charItem,
  viewport,
} from "@/lib/animations";

function SplitText({
  text,
  className,
  charClassName,
}: {
  text: string;
  className?: string;
  charClassName?: (char: string, index: number) => string;
}) {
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
          className={`inline-block ${charClassName ? charClassName(char, i) : ""}`}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.span>
  );
}

function ShowcaseIntro() {
  const words = ["explore", "learn", "create"];

  return (
    <section className="relative h-screen flex items-center justify-center">
      <div className="container-full relative z-10 flex justify-center">
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-4 sm:gap-6 font-mono text-sm sm:text-base tracking-[0.2em] uppercase mb-4">
            {words.map((word, i) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, x: -20, filter: "blur(4px)" }}
                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{
                  duration: 0.35,
                  delay: 0.2 + i * 0.07,
                  ease: ease.premium,
                }}
                className="flex items-center gap-4 sm:gap-6"
              >
                {i > 0 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={viewport.half}
                    transition={{
                      duration: 0.2,
                      delay: 0.25 + i * 0.07,
                      ease: ease.snappy,
                    }}
                    className="text-[#ff00d4]/50 text-lg"
                  >
                    /
                  </motion.span>
                )}
                <span className="text-white/70">{word}</span>
              </motion.span>
            ))}
          </div>
          <h2 className="text-[15vw] sm:text-[12vw] lg:text-[10vw] font-black tracking-tighter leading-[0.85] text-white">
            <SplitText text="SHOWCASE" />
          </h2>
        </div>
      </div>
    </section>
  );
}

function LorenzSection() {
  const chaosChars = "CHAOS".split("");

  const chaosCharVariants = {
    hidden: (i: number) => ({
      opacity: 0,
      y: 80,
      filter: "blur(20px)",
      transition: {
        duration: 0.4,
        delay: (chaosChars.length - 1 - i) * 0.05,
        ease: ease.premium,
      },
    }),
    visible: (i: number) => ({
      opacity: 0.25,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.4,
        delay: i * 0.04,
        ease: ease.expo,
      },
    }),
  };
  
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
          <div className="relative inline-block">
            <div className="text-[18vw] sm:text-[14vw] lg:text-[10vw] font-black text-white/10 leading-none tracking-tighter">
              {chaosChars.map((char, i) => (
                <motion.span
                  key={i}
                  custom={i}
                  variants={chaosCharVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewport.half}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <div className="absolute bottom-1 sm:bottom-2 lg:bottom-4 right-0 text-right">
              <motion.h2
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.3, ease: ease.premium }}
                className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight"
              >
                Lorenz System
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.4, ease: ease.premium }}
                className="font-mono text-xs sm:text-sm text-[#ff6b6b] mt-1 sm:mt-2"
              >
                dx/dt = σ(y − x)
              </motion.p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function MobiusSection() {
  const twistChars = "TWIST".split("");

  const charVariants = {
    hidden: (i: number) => ({
      opacity: 0,
      y: 80,
      filter: "blur(20px)",
      transition: {
        duration: 0.4,
        delay: (twistChars.length - 1 - i) * 0.05,
        ease: ease.premium,
      },
    }),
    visible: (i: number) => ({
      opacity: 0.2,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.4,
        delay: i * 0.04,
        ease: ease.expo,
      },
    }),
  };

  return (
    <section className="relative h-screen flex items-center">
      <div className="container-full relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewport.half}
        >
          <div className="relative inline-block">
            <div className="text-[18vw] sm:text-[14vw] lg:text-[10vw] font-black text-white/10 leading-none tracking-tighter">
              {twistChars.map((char, i) => (
                <motion.span
                  key={i}
                  custom={i}
                  variants={charVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewport.half}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <div className="absolute bottom-1 sm:bottom-2 lg:bottom-4 left-0">
              <motion.h2
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.3, ease: ease.premium }}
                className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight"
              >
                Möbius Strip
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.4, ease: ease.premium }}
                className="font-mono text-xs sm:text-sm text-[#00d4ff] mt-1 sm:mt-2"
              >
                One side · One edge
              </motion.p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function SaddleSection() {
  const curveChars = "CURVE".split("");

  const charVariants = {
    hidden: (i: number) => ({
      opacity: 0,
      y: 80,
      filter: "blur(20px)",
      transition: {
        duration: 0.4,
        delay: (curveChars.length - 1 - i) * 0.05,
        ease: ease.premium,
      },
    }),
    visible: (i: number) => ({
      opacity: 0.2,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.4,
        delay: i * 0.04,
        ease: ease.expo,
      },
    }),
  };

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
          <div className="relative inline-block">
            <div className="text-[18vw] sm:text-[14vw] lg:text-[10vw] font-black text-white/10 leading-none tracking-tighter">
              {curveChars.map((char, i) => (
                <motion.span
                  key={i}
                  custom={i}
                  variants={charVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewport.half}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <div className="absolute bottom-1 sm:bottom-2 lg:bottom-4 right-0 text-right">
              <motion.h2
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.3, ease: ease.premium }}
                className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight"
              >
                Saddle Surface
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.4, ease: ease.premium }}
                className="font-mono text-xs sm:text-sm text-[#ffcc00] mt-1 sm:mt-2"
              >
                z = x² − y²
              </motion.p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function RotationSection() {
  const spinChars = "SPIN".split("");

  const charVariants = {
    hidden: (i: number) => ({
      opacity: 0,
      y: 80,
      filter: "blur(20px)",
      transition: {
        duration: 0.4,
        delay: (spinChars.length - 1 - i) * 0.05,
        ease: ease.premium,
      },
    }),
    visible: (i: number) => ({
      opacity: 0.2,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.4,
        delay: i * 0.04,
        ease: ease.expo,
      },
    }),
  };

  return (
    <section className="relative h-screen flex items-start pt-20 sm:pt-32">
      <div className="container-full relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewport.half}
        >
          <div className="relative inline-block">
            <div className="text-[20vw] sm:text-[16vw] lg:text-[12vw] font-black text-white/10 leading-none tracking-tighter">
              {spinChars.map((char, i) => (
                <motion.span
                  key={i}
                  custom={i}
                  variants={charVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewport.half}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <div className="absolute bottom-1 sm:bottom-2 lg:bottom-4 left-0">
              <motion.h2
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.3, ease: ease.premium }}
                className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight"
              >
                Rotation Matrix
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{ duration: 0.35, delay: 0.4, ease: ease.premium }}
                className="font-mono text-xs sm:text-sm text-[#ff6b6b] mt-1 sm:mt-2"
              >
                det(R) = 1 · Area preserved
              </motion.p>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport.half}
            transition={{ duration: 0.35, delay: 0.5, ease: ease.premium }}
            className="mt-8"
          >
            <Link
              href="/presets"
              className="group inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground hover:text-[#ff6b6b] transition-colors"
            >
              <span>View all presets</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export function Showcase() {
  return (
    <>
      <ShowcaseIntro />
      <LorenzSection />
      <MobiusSection />
      <SaddleSection />
      <RotationSection />
    </>
  );
}
