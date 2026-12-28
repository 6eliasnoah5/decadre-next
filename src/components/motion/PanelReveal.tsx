"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMotionCapability } from "@/hooks/useMotionCapability";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Die Signalflaeche (Kontakt) oeffnet sich beim Hineinscrollen aus einem
// schmalen Ausschnitt auf die volle Breite, wie der Rahmen im Hero.
// Startzustand nur per JS, bei reduced motion nichts.

export default function PanelReveal() {
  const { reducedMotion } = useMotionCapability();

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.utils.toArray<HTMLElement>(".section--signal").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 24% 0% 24%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: true },
          },
        );
      });
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return null;
}
