"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProcessVisual } from "./process-visual";

const AUTO_ADVANCE_MS = 6500;
const DEFAULT_VISUALS = [1, 2, 3, 4];

const controlClass =
  "grid size-10 cursor-pointer place-items-center border-2 border-foreground/90 bg-card text-foreground transition-colors hover:bg-flame-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:border-foreground/20 disabled:text-muted-foreground/50 disabled:hover:bg-card";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function ProcessTimeline({
  steps,
  labels,
  visuals = DEFAULT_VISUALS,
}: {
  steps: { title: string; body: string }[];
  labels: {
    tablist: string;
    previous: string;
    next: string;
    pause: string;
    play: string;
  };
  visuals?: number[];
}) {
  const [active, setActive] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );
  const step = steps[active] ?? steps[0];

  const select = useCallback((index: number) => {
    setActive(index);
    setAutoPlay(false);
  }, []);

  useEffect(() => {
    const element = rootRef.current;
    if (!element || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.25 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      !autoPlay ||
      paused ||
      !inView ||
      reducedMotion ||
      steps.length < 2
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % steps.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, paused, inView, reducedMotion, steps.length]);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      next = (index + 1) % steps.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      next = (index - 1 + steps.length) % steps.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = steps.length - 1;
    }
    if (next === null) return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  if (!step) return null;

  return (
    <div
      ref={rootRef}
      className="@container"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="border-2 border-foreground/90 bg-card">
        <div className="@4xl:grid @4xl:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
          <div className="flex flex-col @4xl:border-r-2 @4xl:border-foreground/90">
            <div
              role="tablist"
              aria-label={labels.tablist}
              aria-orientation="vertical"
              className="flex flex-1 flex-col"
            >
              {steps.map((item, index) => {
                const selected = index === active;
                return (
                  <button
                    key={item.title}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={tabId(index)}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={panelId}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(index)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                    className={cn(
                      "group relative flex w-full flex-1 cursor-pointer items-center gap-4 border-b border-border px-4 py-4 text-left outline-none transition-colors last:border-b-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5",
                      selected ? "bg-flame-soft" : "bg-card hover:bg-background",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-y-0 left-0 w-1 transition-colors",
                        selected ? "bg-flame" : "bg-transparent",
                      )}
                    />
                    {index > 0 ? (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute left-[35px] top-0 h-1/2 w-[2px] sm:left-[39px]",
                          index <= active ? "bg-accent" : "bg-foreground/20",
                        )}
                      />
                    ) : null}
                    {index < steps.length - 1 ? (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute bottom-0 left-[35px] h-1/2 w-[2px] sm:left-[39px]",
                          index < active ? "bg-accent" : "bg-foreground/20",
                        )}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10 grid size-10 shrink-0 place-items-center border-2 font-mono text-sm font-semibold transition-colors",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : index < active
                            ? "border-accent/40 bg-flame-soft text-[color-mix(in_srgb,var(--accent)_74%,var(--foreground)_26%)]"
                            : "border-foreground/30 bg-card text-muted-foreground",
                      )}
                    >
                      {pad(index + 1)}
                    </span>
                    <span className="flex-1 font-heading text-[15px] font-semibold leading-6 sm:text-base">
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId(active)}
            className="border-t-2 border-foreground/90 @4xl:border-t-0"
          >
            <div className="border-b-2 border-foreground/90 bg-background">
              <div className="hero-grid-light flex w-full justify-center px-4 py-3 sm:px-6 sm:py-4">
                <div className="aspect-[2/1] w-full max-w-[560px]">
                  <ProcessVisual
                    scene={visuals[active] ?? active + 1}
                    className="h-full w-full [&_svg]:h-full [&_svg]:w-full"
                  />
                </div>
              </div>
            </div>
            <div className="grid px-5 py-6 sm:px-7 sm:py-7">
              {steps.map((item, index) => (
                <div
                  key={item.title}
                  aria-hidden={index !== active}
                  className={cn(
                    "col-start-1 row-start-1",
                    index === active ? "visible" : "invisible",
                  )}
                >
                  <h3 className="text-balance font-heading text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-[54ch] text-base leading-7 text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t-2 border-foreground/90 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              <span className="font-semibold text-accent">{pad(active + 1)}</span>{" "}
              / {pad(steps.length)}
            </span>
            <span aria-hidden className="hidden items-center gap-1 sm:flex">
              {steps.map((item, index) => (
                <span
                  key={item.title}
                  className={cn(
                    "h-1 w-6 transition-colors",
                    index <= active ? "bg-flame" : "bg-border",
                  )}
                />
              ))}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={
                autoPlay && !reducedMotion ? labels.pause : labels.play
              }
              onClick={() => setAutoPlay((playing) => !playing)}
              disabled={reducedMotion}
              className={controlClass}
            >
              {autoPlay && !reducedMotion ? (
                <Pause className="size-4" aria-hidden />
              ) : (
                <Play className="size-4" aria-hidden />
              )}
            </button>
            <button
              type="button"
              aria-label={labels.previous}
              onClick={() => select(active - 1)}
              disabled={active === 0}
              className={controlClass}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={labels.next}
              onClick={() => select(active + 1)}
              disabled={active === steps.length - 1}
              className={controlClass}
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
