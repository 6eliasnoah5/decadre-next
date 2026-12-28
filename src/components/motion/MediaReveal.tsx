"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMotionCapability } from "@/hooks/useMotionCapability";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Bilder und Video mit [data-frame-in] oeffnen sich beim Hineinscrollen aus
// einem schmalen Ausschnitt, das Motiv selbst bleibt dabei stehen (kein
// Zoom). Startzustand nur per JS, bei reduced motion nichts.

export default function MediaReveal() {
  const { reducedMotion } = useMotionCapability();

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.utils.toArray<HTMLElement>("[data-frame-in]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(38% 12% 38% 12%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 60%", scrub: true },
          },
        );
      });
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return null;
}
