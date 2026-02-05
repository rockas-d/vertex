"use client";

import { motion } from "motion/react";
import {
  ease,
  staggerContainer,
  charContainer,
  charItem,
  viewport,
} from "@/lib/animations";

const steps = [
  {
    number: "01",
    title: "Write",
    description: "Type mathematical expressions using familiar notation",
  },
  {
    number: "02",
    title: "Explore",
    description: "Rotate, zoom, and adjust parameters in real-time",
  },
  {
    number: "03",
    title: "Share",
    description: "Save your work and share with a unique link",
  },
];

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

export function HowItWorks() {
  return (
    <section className="relative h-screen flex items-end pb-20 sm:pb-32">
      <div className="container-full relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewport.half}
        >
          <h2 className="text-[12vw] sm:text-[10vw] lg:text-[8vw] font-black tracking-tighter leading-[0.85] mb-12">
            <span className="block">
              <SplitText text="HOW IT" />
            </span>
            <span className="block text-[#ffa500]">
              <SplitText text="WORKS" />
            </span>
          </h2>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewport.half}
            className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl"
          >
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={viewport.half}
                transition={{
                  duration: 0.6,
                  delay: 0.3 + index * 0.15,
                  ease: ease.premium,
                }}
              >
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={viewport.half}
                  transition={{
                    duration: 0.4,
                    delay: 0.4 + index * 0.15,
                    ease: ease.snappy,
                  }}
                  className="text-[#ffa500] font-mono text-sm"
                >
                  {step.number}
                </motion.span>
                <h3 className="text-2xl font-black tracking-tight mt-2 mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
