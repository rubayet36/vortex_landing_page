"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface JourneyMaskProps {
  id?: string;
  eyebrow?: string;
  titlePrefix?: string;
  titleHighlight?: string;
  titleSuffix?: string;
  direction?: "ltr" | "rtl";
  beforeImage?: string;
  beforeAlt?: string;
  beforeBg?: string;
  beforeLabel?: string;
  afterImage?: string;
  afterAlt?: string;
  afterBg?: string;
  afterLabel?: string;
  fallbackDescription?: string;
}

export default function JourneyMask({
  id = "journey",
  eyebrow = "The Transformation",
  titlePrefix = "Fat",
  titleHighlight = "To Fit",
  titleSuffix = "Journey",
  direction = "ltr",
  beforeImage = "/assets/journey-before.png",
  beforeAlt = "Before fitness transformation - starting workout routine",
  beforeBg = "#7FCFAC",
  beforeLabel = "Starting out, building consistency",
  afterImage = "/assets/journey-after.png",
  afterAlt = "After fitness transformation - conditioned physique",
  afterBg = "#FBEDD0",
  afterLabel = "Strong, conditioned & empowered",
  fallbackDescription = "Real commitment leads to sustainable health, improved endurance, and strength.",
}: JourneyMaskProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const beforeTagRef = useRef<HTMLDivElement>(null);
  const afterTagRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const isRtl = direction === "rtl";
  const initialClipPath = isRtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  const finalClipPath = isRtl ? "inset(0 0 0 0%)" : "inset(0 0% 0 0)";
  const initialDividerLeft = isRtl ? "100%" : "0%";
  const finalDividerLeft = isRtl ? "0%" : "100%";

  const [isInteractiveWipe, setIsInteractiveWipe] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Enable interactive transformation wipe on all devices unless user prefers reduced motion
    setIsInteractiveWipe(!prefersReducedMotion);

    const handleResize = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setIsInteractiveWipe(!reduced);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isInteractiveWipe) return;
    const track = trackRef.current;
    const mask = maskRef.current;
    const divider = dividerRef.current;
    if (!track || !mask || !divider) return;

    const ctx = gsap.context(() => {
      // Single synchronized timeline locked to the exact sticky wipe travel
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      // 0% -> 100%: Wipe AFTER layer & move divider line
      tl.fromTo(
        mask,
        { clipPath: initialClipPath },
        { clipPath: finalClipPath, ease: "none", duration: 1 },
        0
      );

      tl.fromTo(
        divider,
        { left: initialDividerLeft },
        { left: finalDividerLeft, ease: "none", duration: 1 },
        0
      );

      // 4% -> 22%: Fade out scroll hint once user starts wiping
      if (scrollHintRef.current) {
        tl.fromTo(
          scrollHintRef.current,
          { autoAlpha: 1, y: 0 },
          { autoAlpha: 0, y: 10, ease: "power2.in", duration: 0.18 },
          0.04
        );
      }

      // 18% -> 44%: Fade out BEFORE tag before wipe crosses center
      if (beforeTagRef.current) {
        tl.fromTo(
          beforeTagRef.current,
          { autoAlpha: 1, scale: 1 },
          { autoAlpha: 0, scale: 0.92, ease: "power2.in", duration: 0.26 },
          0.18
        );
      }

      // 46% -> 72%: Fade in AFTER tag once wipe crosses center, staying visible to 100%
      if (afterTagRef.current) {
        tl.fromTo(
          afterTagRef.current,
          { autoAlpha: 0, scale: 0.92 },
          { autoAlpha: 1, scale: 1, ease: "power2.out", duration: 0.26 },
          0.46
        );
      }

      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: track,
              start: "top 85%",
              end: "top 45%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, track);

    const refreshTriggers = () => ScrollTrigger.refresh();
    const rafId = requestAnimationFrame(refreshTriggers);
    const timerId = window.setTimeout(refreshTriggers, 350);
    window.addEventListener("load", refreshTriggers, { once: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener("load", refreshTriggers);
      ctx.revert();
    };
  }, [
    isInteractiveWipe,
    initialClipPath,
    finalClipPath,
    initialDividerLeft,
    finalDividerLeft,
  ]);

  return (
    <div
      ref={trackRef}
      id={id}
      className="relative"
      style={{ height: isInteractiveWipe ? "200vh" : "auto" }}
    >
      {isInteractiveWipe ? (
        /* ── INTERACTIVE SCROLL WIPE VIEW ── */
        <div className="sticky top-0 h-screen h-[100dvh] overflow-hidden">
          {/* BEFORE layer */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: beforeBg }}
          >
            <div className="relative h-full w-full pt-44 pb-14 sm:pt-52 sm:pb-16 lg:pt-32 lg:pb-10 px-2 flex items-center justify-center">
              <Image
                src={beforeImage}
                alt={beforeAlt}
                width={600}
                height={600}
                priority={false}
                className="max-h-full max-w-full h-auto w-auto object-contain"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0%, #000 3%, #000 97%, transparent 100%), linear-gradient(to right, transparent 0%, #000 3%, #000 97%, transparent 100%)",
                  WebkitMaskComposite: "source-in",
                  maskImage:
                    "linear-gradient(to bottom, transparent 0%, #000 3%, #000 97%, transparent 100%), linear-gradient(to right, transparent 0%, #000 3%, #000 97%, transparent 100%)",
                  maskComposite: "intersect",
                }}
              />
            </div>
            {/* Vignette layered ABOVE image so background and illustration blend seamlessly */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 75% 75% at 50% 55%, transparent 45%, rgba(0,0,0,0.18) 100%)",
              }}
            />
          </div>

          {/* AFTER layer */}
          <div
            ref={maskRef}
            className="absolute inset-0 flex items-center justify-center"
            style={{
              clipPath: initialClipPath,
              willChange: "clip-path",
              background: afterBg,
            }}
          >
            <div className="relative h-full w-full pt-44 pb-14 sm:pt-52 sm:pb-16 lg:pt-32 lg:pb-10 px-2 flex items-center justify-center">
              <Image
                src={afterImage}
                alt={afterAlt}
                width={600}
                height={600}
                priority={false}
                className="max-h-full max-w-full h-auto w-auto object-contain"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(to bottom, transparent 0%, #000 3%, #000 97%, transparent 100%), linear-gradient(to right, transparent 0%, #000 3%, #000 97%, transparent 100%)",
                  WebkitMaskComposite: "source-in",
                  maskImage:
                    "linear-gradient(to bottom, transparent 0%, #000 3%, #000 97%, transparent 100%), linear-gradient(to right, transparent 0%, #000 3%, #000 97%, transparent 100%)",
                  maskComposite: "intersect",
                }}
              />
            </div>
            {/* Vignette layered ABOVE image so background and illustration blend seamlessly */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 75% 75% at 50% 55%, transparent 45%, rgba(0,0,0,0.14) 100%)",
              }}
            />
          </div>

          {/* Moving divider line */}
          <div
            ref={dividerRef}
            className="absolute top-0 bottom-0 z-30 pointer-events-none"
            style={{
              left: initialDividerLeft,
              transform: "translateX(-50%)",
              willChange: "left",
            }}
          >
            <div
              className="h-full"
              style={{
                width: "3px",
                background:
                  "linear-gradient(to bottom, transparent 0%, #FF3B30 15%, #FF3B30 85%, transparent 100%)",
                boxShadow: "0 0 20px 5px rgba(255,59,48,0.6)",
              }}
            />
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center gap-1 h-9 min-w-9 sm:h-10 sm:min-w-10 px-2.5 sm:px-3"
              style={{
                background: "#FF3B30",
                boxShadow: "0 4px 28px rgba(255,59,48,0.55)",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M6 4L2 9l4 5"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 4l4 5-4 5"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Heading - Placed cleanly below fixed navbar */}
          <div className="absolute top-0 inset-x-0 z-20 pointer-events-none flex flex-col items-center pt-20 sm:pt-24 lg:pt-24 px-4">
            <div ref={headingRef} className="flex flex-col items-center text-center max-w-full">
              <span className="block text-[10px] sm:text-xs font-black tracking-[0.22em] sm:tracking-[0.3em] uppercase text-center mb-1 sm:mb-2 text-[#FF3B30]">
                {eyebrow}
              </span>
              <h2 className="text-center font-black uppercase tracking-tight text-[24px] sm:text-5xl lg:text-6xl text-slate-950 leading-[1.08] drop-shadow-sm text-balance">
                {titlePrefix} <span className="text-[#FF3B30]">{titleHighlight}</span> {titleSuffix}
              </h2>
            </div>
          </div>

          {/* BEFORE Stage Tag: Centered below heading on mobile, vertically centered on left margin on desktop (lg+) */}
          <div className="absolute z-20 pointer-events-none top-[146px] sm:top-[184px] left-0 right-0 flex justify-center px-4 lg:top-1/2 lg:-translate-y-1/2 lg:left-8 xl:left-16 lg:right-auto lg:px-0">
            <div
              ref={beforeTagRef}
              className="inline-flex flex-row lg:flex-col items-center lg:items-start gap-2 lg:gap-1.5 max-w-full px-3.5 py-1.5 lg:p-4 rounded-full lg:rounded-2xl bg-black/45 backdrop-blur-md border border-white/25 text-white shadow-xl"
            >
              <span className="text-[10px] font-black tracking-widest uppercase bg-white/20 px-2.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                BEFORE
              </span>
              <p className="text-[11px] sm:text-sm font-semibold text-white/95 leading-snug drop-shadow-md text-pretty">
                {beforeLabel}
              </p>
            </div>
          </div>

          {/* AFTER Stage Tag: Centered below heading on mobile, vertically centered on right margin on desktop (lg+) */}
          <div className="absolute z-20 pointer-events-none top-[146px] sm:top-[184px] left-0 right-0 flex justify-center px-4 lg:top-1/2 lg:-translate-y-1/2 lg:right-8 xl:right-16 lg:left-auto lg:px-0">
            <div
              ref={afterTagRef}
              className="inline-flex flex-row lg:flex-col items-center lg:items-end gap-2 lg:gap-1.5 max-w-full px-3.5 py-1.5 lg:p-4 rounded-full lg:rounded-2xl bg-[#FF3B30] text-white shadow-2xl shadow-red-500/40 border border-white/25 opacity-0"
            >
              <span className="text-[10px] font-black tracking-widest uppercase bg-black/25 px-2.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                AFTER
              </span>
              <p className="text-[11px] sm:text-sm font-black text-white leading-snug drop-shadow-sm lg:text-right text-pretty">
                {afterLabel}
              </p>
            </div>
          </div>

          {/* Subtle Scroll-to-Transform Hint (centered via full-width flex so GSAP y-tween never shifts x) */}
          <div className="absolute inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] z-20 pointer-events-none flex justify-center px-4">
            <div
              ref={scrollHintRef}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold tracking-wider uppercase shadow-lg"
            >
              <span>Scroll to transform</span>
              <span aria-hidden="true" className="scroll-hint-arrow inline-block">↓</span>
            </div>
          </div>
        </div>
      ) : (
        /* ── REDUCED-MOTION RESPONSIVE COMPARISON ── */
        <div className="py-16 sm:py-20 px-6 sm:px-12 bg-slate-900 text-white">
          <div className="max-w-4xl mx-auto text-center mb-10">
            <span className="text-xs font-bold tracking-[0.25em] text-[#FF3B30] uppercase block mb-3">
              {eyebrow}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mb-4">
              {titlePrefix} {titleHighlight} {titleSuffix}
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md mx-auto">
              {fallbackDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Before Card */}
            <div
              className="rounded-3xl p-6 flex flex-col items-center text-center text-slate-900 shadow-xl"
              style={{ background: beforeBg }}
            >
              <span className="text-[11px] font-black tracking-widest uppercase bg-black/20 text-white px-3.5 py-1 rounded-full mb-4">
                BEFORE
              </span>
              <div className="relative h-64 w-full flex items-center justify-center">
                <Image
                  src={beforeImage}
                  alt={beforeAlt}
                  width={300}
                  height={400}
                  className="h-full w-auto object-contain object-bottom"
                />
              </div>
              <p className="font-semibold text-sm mt-4 text-slate-800">
                {beforeLabel}.
              </p>
            </div>

            {/* After Card */}
            <div
              className="rounded-3xl p-6 flex flex-col items-center text-center text-slate-900 shadow-xl"
              style={{ background: afterBg }}
            >
              <span className="text-[11px] font-black tracking-widest uppercase bg-[#FF3B30] text-white px-3.5 py-1 rounded-full mb-4">
                AFTER
              </span>
              <div className="relative h-64 w-full flex items-center justify-center">
                <Image
                  src={afterImage}
                  alt={afterAlt}
                  width={300}
                  height={400}
                  className="h-full w-auto object-contain object-bottom"
                />
              </div>
              <p className="font-semibold text-sm mt-4 text-slate-800">
                {afterLabel}.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
