"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useMotionCapability } from "@/hooks/useMotionCapability";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// Drei Effekte, die am Scrollen haengen, alle zur Leitidee "Ausschnitt
// verschieben":
// 1. Hero: die drei Woerter ziehen gegeneinander zur Seite.
// 2. [data-focus]: der Text wird Wort fuer Wort scharf gestellt.
// 3. .window: ein kleiner Ausschnitt wandert ueber den stehenden Film und
//    oeffnet sich dann auf die volle Flaeche.
// Startzustaende nur per JS, bei reduced motion nichts. Die Buehne in 3 klebt
// per CSS (sticky), ohne pin von ScrollTrigger: der wuerde das DOM
// umbauen, das React gehoert.

// Verschiebung am Ende des Heros in Prozent der Fensterbreite
const WORD_SHIFT = [24, -14, 12];

// Lage des Ausschnitts als Rand in Prozent der Buehne: oben, rechts, unten, links
type Crop = { t: number; r: number; b: number; l: number };
const CROPS: { wide: [Crop, Crop]; narrow: [Crop, Crop] } = {
  wide: [{ t: 50, r: 68, b: 12, l: 6 }, { t: 18, r: 8, b: 40, l: 58 }],
  narrow: [{ t: 58, r: 42, b: 14, l: 6 }, { t: 20, r: 6, b: 52, l: 42 }],
};

export default function ScrollShift() {
  const { reducedMotion } = useMotionCapability();

  useGSAP(
    () => {
      if (reducedMotion) return;

      const stages = gsap.utils.toArray<HTMLElement>(".window");
      stages.forEach((stage) => {
        const video = stage.querySelector<HTMLElement>("video");
        const corners = stage.querySelector<HTMLElement>(".window__corners");
        if (!video || !corners) return;
        stage.dataset.live = "";
        const [from, to] = CROPS[window.innerWidth > window.innerHeight ? "wide" : "narrow"];
        const crop = { ...from };
        const draw = () => {
          const inset = `${crop.t}% ${crop.r}% ${crop.b}% ${crop.l}%`;
          video.style.clipPath = `inset(${inset})`;
          corners.style.inset = inset;
        };
        draw();
        gsap
          .timeline({
            onUpdate: draw,
            scrollTrigger: { trigger: stage, start: "top 60%", end: "bottom bottom", scrub: 0.4 },
          })
          .to(crop, { ...to, duration: 1, ease: "sine.inOut" })
          .to(crop, { t: 0, r: 0, b: 0, l: 0, duration: 0.8, ease: "power2.inOut" })
          .to(corners, { autoAlpha: 0, duration: 0.15 }, "-=0.15")
          // kurz ganz offen stehen lassen
          .to({}, { duration: 0.2 });
      });

      const hero = document.querySelector(".hero");
      gsap.utils.toArray<HTMLElement>(".hero__word").forEach((word, i) => {
        gsap.to(word, {
          x: () => (window.innerWidth * WORD_SHIFT[i]) / 100,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        });
      });

      const splits = gsap.utils.toArray<HTMLElement>("[data-focus]").map((el) => {
        // Woerter bleiben ganz, Screenreader lesen den Text also normal
        const split = SplitText.create(el, { type: "words", aria: "none" });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.5,
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: true },
          },
        );
        return split;
      });

      return () => {
        splits.forEach((s) => s.revert());
        stages.forEach((stage) => {
          delete stage.dataset.live;
          stage.querySelector("video")?.style.removeProperty("clip-path");
          stage.querySelector<HTMLElement>(".window__corners")?.style.removeProperty("inset");
        });
      };
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return null;
}
