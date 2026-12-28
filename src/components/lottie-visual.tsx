"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import lottie from "lottie-web";
import { useTheme } from "next-themes";
import animationLight from "../../public/lottie/lost-page.json";
import animationDark from "../../public/lottie/lost-page-dark.json";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function LottieVisual({ className }: { className?: string }) {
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

    const animation = lottie.loadAnimation({
      container,
      renderer: "svg",
      loop: true,
      autoplay: !reducedMotion,
      animationData: resolvedTheme === "dark" ? animationDark : animationLight,
    });
    if (reducedMotion) animation.goToAndStop(0, true);

    let observer: IntersectionObserver | null = null;
    if (!reducedMotion && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting) animation.play();
          else animation.pause();
        },
        { threshold: 0.1 },
      );
      observer.observe(container);
    }

    return () => {
      observer?.disconnect();
      animation.destroy();
    };
  }, [reducedMotion, resolvedTheme]);

  return <div ref={containerRef} aria-hidden className={className} />;
}
