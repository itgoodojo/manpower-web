"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import step1Light from "../../../public/lottie/process-step-1.json";
import step2Light from "../../../public/lottie/process-step-2.json";
import step3Light from "../../../public/lottie/process-step-3.json";
import step4Light from "../../../public/lottie/process-step-4.json";
import supervisionLight from "../../../public/lottie/process-supervision.json";
import step1Dark from "../../../public/lottie/process-step-1-dark.json";
import step2Dark from "../../../public/lottie/process-step-2-dark.json";
import step3Dark from "../../../public/lottie/process-step-3-dark.json";
import step4Dark from "../../../public/lottie/process-step-4-dark.json";
import supervisionDark from "../../../public/lottie/process-supervision-dark.json";

const LIGHT_SCENES = [step1Light, step2Light, step3Light, step4Light, supervisionLight];
const DARK_SCENES = [step1Dark, step2Dark, step3Dark, step4Dark, supervisionDark];

// Frame where every scene is fully drawn and before the loop fade-out begins.
const STATIC_FRAME = 150;

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ProcessVisual({
  scene,
  className,
}: {
  scene: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let destroyed = false;
    let observer: IntersectionObserver | null = null;
    let destroyAnimation: (() => void) | null = null;
    const data =
      (resolvedTheme === "dark" ? DARK_SCENES : LIGHT_SCENES)[scene - 1] ??
      LIGHT_SCENES[0];

    import("lottie-web")
      .then(({ default: lottie }) => {
        if (destroyed) return;
        container.innerHTML = "";
        const animation = lottie.loadAnimation({
          container,
          renderer: "svg",
          loop: true,
          autoplay: !reducedMotion,
          animationData: data,
        });
        destroyAnimation = () => animation.destroy();

        if (reducedMotion) {
          animation.goToAndStop(STATIC_FRAME, true);
          return;
        }

        if ("IntersectionObserver" in window) {
          observer = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              if (entry.isIntersecting) animation.play();
              else animation.pause();
            },
            { threshold: 0.15 },
          );
          observer.observe(container);
        }
      })
      .catch(() => {});

    return () => {
      destroyed = true;
      observer?.disconnect();
      destroyAnimation?.();
      container.innerHTML = "";
    };
  }, [scene, resolvedTheme, reducedMotion]);

  return <div ref={containerRef} aria-hidden className={className} />;
}
