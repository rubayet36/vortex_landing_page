"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE_CONFIG } from "@/lib/business-config";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ClubTimings() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Soft scroll-in reveal matching the rest of the site
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (gridRef.current) {
        const cards = gridRef.current.querySelectorAll<HTMLElement>(".timing-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.14,
            ease: "power3.out",
            scrollTrigger: {
              trigger: gridRef.current,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  // Subtle cursor-following sheen on desktop cards (matching AboutBento)
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const glow = card.querySelector<HTMLElement>(".timing-glow");
    if (!glow) return;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    glow.style.background = `radial-gradient(circle 280px at ${x}% ${y}%, rgba(255,59,48,0.12), transparent 72%)`;
    glow.style.opacity = "1";
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const glow = e.currentTarget.querySelector<HTMLElement>(".timing-glow");
    if (glow) {
      glow.style.opacity = "0";
    }
  };

  return (
    <section
      ref={sectionRef}
      id="timings"
      className="w-full min-h-screen bg-[#050505] text-white px-6 sm:px-12 lg:px-16 xl:px-24 py-24 sm:py-28 flex flex-col justify-center"
    >
      <div className="w-full flex flex-col justify-between gap-12 lg:gap-16">
        {/* Full-Width Architectural Header */}
        <div
          ref={headerRef}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8 sm:pb-10"
        >
          <div>
            <span className="text-xs font-bold tracking-[0.28em] text-[#FF3B30] uppercase block mb-3">
              CLUB SCHEDULE
            </span>
            <h2 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.02]">
              Daily Timings
            </h2>
          </div>

          <div className="lg:text-right space-y-1">
            <p className="text-lg sm:text-2xl font-extrabold text-white tracking-tight tabular-nums">
              07:00 AM – 11:00 PM
            </p>
            <p className="text-xs sm:text-sm text-slate-400 font-medium">
              Open all 7 days · Separate male &amp; female training hours
            </p>
          </div>
        </div>

        {/* Full-Width Two-Column Timetable */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12"
        >
          {SITE_CONFIG.timings.groups.map((group) => (
            <div
              key={group.id}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="timing-card group/card relative overflow-hidden rounded-[32px] bg-[#121316] border border-white/10 hover:border-white/20 p-7 sm:p-10 lg:p-12 flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-black/60"
            >
              {/* Soft Cursor-Following Red Sheen */}
              <div
                aria-hidden="true"
                className="timing-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-out"
              />

              {/* Column Header */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-7 border-b border-white/10">
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white transition-colors duration-300">
                  {group.title}
                </h3>

                {group.badge ? (
                  <span className="bg-[#fffce1] text-slate-950 text-[11px] font-extrabold uppercase tracking-wider px-4 py-1.5 rounded-full transition-transform duration-300 group-hover/card:scale-105">
                    {group.badge}
                  </span>
                ) : (
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 transition-colors duration-300 group-hover/card:text-slate-300">
                    6 Days / Week
                  </span>
                )}
              </div>

              {/* Interactive Hairline Timetable Rows */}
              <div className="relative z-10 divide-y divide-white/10 mt-2">
                {group.slots.map((slot) => (
                  <div
                    key={`${group.id}-${slot.label}`}
                    className={`group/row relative py-6 sm:py-7 px-4 -mx-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 transition-all duration-300 ease-out cursor-default ${
                      slot.isFemaleOnly
                        ? "hover:bg-[#FF3B30]/[0.09]"
                        : "hover:bg-white/[0.04]"
                    }`}
                  >
                    {/* Animated Left Accent Bar */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-full transition-all duration-300 ease-out origin-center ${
                        slot.isFemaleOnly
                          ? "bg-[#FF3B30] scale-y-100 group-hover/row:w-[4px] group-hover/row:shadow-[0_0_12px_rgba(255,59,48,0.75)]"
                          : "bg-white/60 scale-y-0 opacity-0 group-hover/row:scale-y-100 group-hover/row:opacity-100"
                      }`}
                    />

                    <span className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-white tabular-nums transition-transform duration-300 ease-out group-hover/row:translate-x-2">
                      {slot.label}
                    </span>

                    <span
                      className={`text-xs sm:text-sm font-black tracking-[0.2em] uppercase transition-all duration-300 ease-out group-hover/row:tracking-[0.25em] ${
                        slot.isFemaleOnly
                          ? "text-[#FF3B30] group-hover/row:text-[#ff5950]"
                          : "text-slate-400 group-hover/row:text-white"
                      }`}
                    >
                      {slot.audience}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Minimal Footer Caption */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 font-medium pt-2">
          <span>
            Dedicated female-only zone with private environment every afternoon.
          </span>
          <span className="text-slate-400">
            House No 48, Block E, Road No 2 · Banasree, Rampura
          </span>
        </div>
      </div>
    </section>
  );
}
