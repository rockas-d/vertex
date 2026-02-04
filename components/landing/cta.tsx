"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="relative h-screen md:h-[75vh]">
      <div className="md:hidden flex flex-col items-start justify-center h-full px-4">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-primary font-mono text-sm tracking-widest mb-4"
        >
          [ 04 — START ]
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-black text-[14vw] leading-[0.85] tracking-tighter text-white mix-blend-difference mb-8"
        >
          START
          <br />
          PLOTTING
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-col gap-3 w-full"
        >
          <Link href="/playground" className="w-full">
            <Button size="lg" className="group text-base px-8 h-12 w-full">
              Open Playground
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Link href="/presets" className="w-full">
            <Button
              variant="outline"
              size="lg"
              className="text-base px-8 h-12 w-full border-border hover:border-primary/50 hover:bg-white/[0.02]"
            >
              Browse Presets
            </Button>
          </Link>
        </motion.div>
      </div>

      <div className="hidden md:block h-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="absolute bottom-24 lg:bottom-32 right-8 text-right font-black text-[15vw] leading-none tracking-tighter text-white mix-blend-difference"
        >
          START PLOTTING
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="absolute top-32 left-8 text-left max-w-md"
        >
          <p className="text-primary font-mono text-sm tracking-widest mb-4">
            [ 04 — START ]
          </p>

          <p className="text-lg text-foreground/90 mb-6">
            Your equations, visualized. No sign-up required.
          </p>

          <div className="flex flex-row items-start justify-start gap-4">
            <Link href="/presets">
              <Button
                variant="outline"
                size="lg"
                className="text-base px-8 h-12 border-border hover:border-primary/50 hover:bg-white/[0.02]"
              >
                Browse Presets
              </Button>
            </Link>

            <Link href="/playground">
              <Button size="lg" className="group text-base px-8 h-12">
                Open Playground
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
