"use client";

import { motion } from "motion/react";

const steps = [
  {
    number: "01",
    title: "Write",
    description: "Type mathematical expressions using familiar notation",
    example: "sin(u) * cos(v)",
  },
  {
    number: "02",
    title: "Explore",
    description: "Rotate, zoom, and adjust parameters in real-time",
    example: "a = 1.0 → 3.0",
  },
  {
    number: "03",
    title: "Share",
    description: "Save your work and share with a unique link",
    example: "/v/abc123",
  },
];

export function HowItWorks() {
  return (
    <section className="relative h-screen flex items-end justify-start pb-24 sm:pb-32">
      <div className="container-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="max-w-lg"
        >
          <p className="text-primary font-mono text-sm tracking-widest mb-4">
            [ 02 — PROCESS ]
          </p>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-8">
            Equation to
            <br />
            <span className="text-primary">visualization</span>
          </h2>

          <div className="space-y-6">
            {steps.map((step) => (
              <div key={step.number} className="group">
                <h3 className="text-xl font-bold mb-1">
                  {step.title}
                </h3>
                <p className="text-base text-foreground/70">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
