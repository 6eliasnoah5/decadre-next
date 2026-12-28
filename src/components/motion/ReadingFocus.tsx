"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMotionCapability } from "@/hooks/useMotionCapability";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Lesefokus in [ 01 ]: der Absatz auf Lesehoehe steht in voller Tinte, die
// uebrigen treten zurueck. Mit jedem Absatz verschiebt sich der Ausschnitt
// des klebenden Portraits. Beides nur mit JS und ohne reduced motion
// (html[data-reading]); sonst steht der Text ganz in Tinte und das Portrait
// unbeschnitten daneben.

// Vergroesserung und Mittelpunkt (Prozent des Bildes) je Absatz der
// Zusammenfassung. Absatz 3 ("Ich bin Elias Noah Nies") zeigt das ganze
// Portrait.
const CROPS: [scale: number, x: number, y: number][] = [
  [2, 47, 34],
  [1.8, 80, 40],
  [1, 50, 50],
  [2, 40, 88],
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function ReadingFocus() {
  const { reducedMotion } = useMotionCapability();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-read]");
      const image = document.querySelector<HTMLElement>(".about__slot-media");
      const count = document.querySelector<HTMLElement>(".about__count");
      if (!items.length || !image) return;
      const root = document.documentElement;

      const show = (index: number) => {
        items.forEach((el, i) => el.toggleAttribute("data-active", i === index));
        const [scale, x, y] = CROPS[index % CROPS.length];
        image.style.transformOrigin = `${x}% ${y}%`;
        image.style.transform = `scale(${scale})`;
        if (count) count.textContent = `${pad(index + 1)} / ${pad(items.length)}`;
      };
      show(0);
      root.dataset.reading = "";
      items.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 60%",
          onEnter: () => show(i),
          onEnterBack: () => show(i),
        });
      });
      // Aufklappen aendert die Seitenhoehe, alle Trigger neu messen
      const more = document.querySelector<HTMLDetailsElement>(".about__more");
      const refresh = () => ScrollTrigger.refresh();
      more?.addEventListener("toggle", refresh);
      return () => {
        more?.removeEventListener("toggle", refresh);
        delete root.dataset.reading;
        items.forEach((el) => el.removeAttribute("data-active"));
        if (count) count.textContent = "";
        image.style.transform = "";
        image.style.transformOrigin = "";
      };
    },
    { dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return null;
}
