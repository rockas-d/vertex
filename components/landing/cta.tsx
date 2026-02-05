"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ease,
  staggerContainer,
  staggerItemBlur,
  charContainer,
  charItem,
  viewport,
  spring,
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

export function CTA() {
  return (
    <section className="relative h-screen md:h-[75vh]">
      <div className="md:hidden h-full">
        <div className="absolute bottom-8 right-4 left-4">
          <h2 className="font-black text-[14vw] leading-[0.85] tracking-tighter text-white mix-blend-difference text-right">
            <motion.div
              initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={viewport.half}
              transition={{ duration: 1, ease: ease.expo }}
            >
              <SplitText text="START" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={viewport.half}
              transition={{ duration: 1, delay: 0.1, ease: ease.expo }}
            >
              <SplitText text="PLOTTING" />
            </motion.div>
          </h2>
        </div>

        <div className="absolute top-1/2 -translate-y-1/2 left-4 flex flex-col gap-4">
          <motion.p
            initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={viewport.half}
            transition={{ duration: 0.5, ease: ease.premium }}
            className="text-xs text-[#6366f1] mb-2"
          >
            Your equations, visualized.
          </motion.p>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewport.half}
            className="flex flex-col gap-4"
          >
            <motion.div variants={staggerItemBlur}>
              <Link href="/playground">
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={spring.snappy}
                  className="group flex items-center gap-3 text-lg font-mono text-foreground hover:text-primary transition-colors"
                >
                  <span>Open Playground</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </motion.div>
              </Link>
            </motion.div>
            <motion.div variants={staggerItemBlur}>
              <Link href="/presets">
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={spring.snappy}
                  className="group flex items-center gap-3 text-lg font-mono text-muted-foreground hover:text-primary transition-colors"
                >
                  <span>Browse Presets</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="hidden md:block h-full">
        <div className="absolute bottom-16 lg:bottom-20 right-8 text-right">
          <div className="font-black text-[15vw] leading-[0.85] tracking-tighter text-white mix-blend-difference">
            <motion.div
              initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={viewport.half}
              transition={{ duration: 1, ease: ease.expo }}
            >
              <SplitText text="START" />
            </motion.div>
          </div>
          <div className="font-black text-[15vw] leading-[0.85] tracking-tighter text-white mix-blend-difference">
            <motion.div
              initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={viewport.half}
              transition={{ duration: 1, delay: 0.1, ease: ease.expo }}
            >
              <SplitText text="PLOTTING" />
            </motion.div>
          </div>
        </div>

        <div className="absolute top-24 lg:top-32 left-16 flex flex-col gap-5">
          <motion.p
            initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={viewport.half}
            transition={{ duration: 0.5, ease: ease.premium }}
            className="text-sm text-[#6366f1] mb-2"
          >
            Your equations, visualized.
          </motion.p>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewport.half}
            className="flex flex-col gap-5"
          >
            <motion.div variants={staggerItemBlur}>
              <Link href="/playground">
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={spring.snappy}
                  className="group flex items-center gap-4 text-xl lg:text-2xl font-mono text-foreground hover:text-primary transition-colors"
                >
                  <span>Open Playground</span>
                  <ArrowRight className="h-5 w-5 lg:h-6 lg:w-6 transition-transform group-hover:translate-x-1" />
                </motion.div>
              </Link>
            </motion.div>

            <motion.div variants={staggerItemBlur}>
              <Link href="/presets">
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={spring.snappy}
                  className="group flex items-center gap-4 text-xl lg:text-2xl font-mono text-muted-foreground hover:text-primary transition-colors"
                >
                  <span>Browse Presets</span>
                  <ArrowRight className="h-5 w-5 lg:h-6 lg:w-6 transition-transform group-hover:translate-x-1" />
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
