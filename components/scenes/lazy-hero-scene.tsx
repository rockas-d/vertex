"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-background" />,
});

export default function LazyHeroScene() {
  return <HeroScene />;
}
