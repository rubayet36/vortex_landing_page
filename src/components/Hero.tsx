"use client";

import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import Navbar from "./Navbar";
import { SITE_CONFIG } from "@/lib/business-config";

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Check if user prefers reduced motion and react to OS preference changes
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncReducedMotion = (matches: boolean) => {
      setPrefersReducedMotion(matches);
      if (matches && videoRef.current) {
        videoRef.current.muted = true;
        videoRef.current.pause();
      }
    };

    syncReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      syncReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const AUDIO_VISIBLE_THRESHOLD = 0.2;
    let isAudioZone = false;
    let isIntersecting = false;
    let needsUserGesture = false;
    let fadeRafId: number | null = null;
    let playbackAttemptId = 0;
    let gestureListenersAttached = false;

    const cancelFade = () => {
      if (fadeRafId !== null) {
        cancelAnimationFrame(fadeRafId);
        fadeRafId = null;
      }
    };

    const setSafeVolume = (value: number) => {
      try {
        video.volume = Math.max(0, Math.min(1, value));
      } catch {
        // Ignore on platforms where HTMLMediaElement.volume is read-only (e.g. iOS Safari)
      }
    };

    const fadeVolume = (
      targetVolume: number,
      durationMs: number,
      onComplete?: () => void
    ) => {
      cancelFade();

      if (durationMs <= 0) {
        setSafeVolume(targetVolume);
        onComplete?.();
        return;
      }

      const startVolume = video.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min((now - startTime) / durationMs, 1);
        setSafeVolume(startVolume + (targetVolume - startVolume) * progress);

        if (progress < 1) {
          fadeRafId = requestAnimationFrame(step);
        } else {
          fadeRafId = null;
          onComplete?.();
        }
      };

      fadeRafId = requestAnimationFrame(step);
    };

    const removeGestureListeners = () => {
      if (!gestureListenersAttached) return;
      gestureListenersAttached = false;
      window.removeEventListener("pointerdown", handleUserGesture);
      window.removeEventListener("click", handleUserGesture);
      window.removeEventListener("touchend", handleUserGesture);
      window.removeEventListener("keydown", handleUserGesture);
    };

    const attachGestureListeners = () => {
      if (gestureListenersAttached) return;
      gestureListenersAttached = true;
      window.addEventListener("pointerdown", handleUserGesture, { passive: true });
      window.addEventListener("click", handleUserGesture, { passive: true });
      window.addEventListener("touchend", handleUserGesture, { passive: true });
      window.addEventListener("keydown", handleUserGesture);
    };

    const playMutedVisual = () => {
      cancelFade();
      video.muted = true;
      setSafeVolume(1);
      video.play().catch(() => {
        // Autoplay blocked silently
      });
    };

    const stopSound = (immediate: boolean, shouldPause: boolean) => {
      playbackAttemptId += 1;

      if (immediate) {
        cancelFade();
        video.muted = true;
        setSafeVolume(1);
        if (shouldPause) {
          video.pause();
        }
        return;
      }

      if (video.muted) {
        if (shouldPause) {
          video.pause();
        }
        return;
      }

      fadeVolume(0, 180, () => {
        video.muted = true;
        setSafeVolume(1);
        if (shouldPause) {
          video.pause();
        }
      });
    };

    const attemptUnmutedPlay = (fadeIn: boolean) => {
      if (!isAudioZone || document.hidden) return;

      // Avoid interrupting muted playback when browser still has no user activation
      const userActivation = (
        navigator as Navigator & {
          userActivation?: { hasBeenActive: boolean };
        }
      ).userActivation;

      if (needsUserGesture && userActivation && !userActivation.hasBeenActive) {
        playMutedVisual();
        attachGestureListeners();
        return;
      }

      const currentAttempt = ++playbackAttemptId;
      cancelFade();
      video.muted = false;
      setSafeVolume(fadeIn ? 0 : 1);

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (currentAttempt !== playbackAttemptId || !isAudioZone || document.hidden) {
              video.muted = true;
              setSafeVolume(1);
              return;
            }
            needsUserGesture = false;
            removeGestureListeners();
            if (fadeIn) {
              fadeVolume(1, 200);
            } else {
              setSafeVolume(1);
            }
          })
          .catch(() => {
            if (currentAttempt !== playbackAttemptId) return;
            // Browser autoplay policy blocked unmuted audio; play muted visually until first interaction
            needsUserGesture = true;
            if (isIntersecting && !document.hidden) {
              playMutedVisual();
            } else {
              video.muted = true;
              video.pause();
            }
            attachGestureListeners();
          });
      } else {
        needsUserGesture = false;
        removeGestureListeners();
        if (fadeIn) {
          fadeVolume(1, 200);
        }
      }
    };

    function handleUserGesture() {
      const currentVideo = videoRef.current;
      // Only unmute when the hero video is actively on screen
      if (!currentVideo || !isAudioZone || document.hidden) return;

      const currentAttempt = ++playbackAttemptId;
      cancelFade();
      currentVideo.muted = false;
      setSafeVolume(1);

      const playPromise = currentVideo.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (currentAttempt !== playbackAttemptId || !isAudioZone || document.hidden) {
              currentVideo.muted = true;
              return;
            }
            needsUserGesture = false;
            removeGestureListeners();
          })
          .catch(() => {
            if (currentAttempt !== playbackAttemptId) return;
            currentVideo.muted = true;
            if (isIntersecting && !document.hidden) {
              currentVideo.play().catch(() => {});
            }
          });
      } else {
        needsUserGesture = false;
        removeGestureListeners();
      }
    }

    const syncVisibilityState = (ratio: number, intersecting: boolean, isInitial: boolean) => {
      const nextAudioZone = intersecting && ratio >= AUDIO_VISIBLE_THRESHOLD;
      const wasAudioZone = isAudioZone;

      isIntersecting = intersecting;
      isAudioZone = nextAudioZone;

      if (document.hidden) {
        stopSound(true, true);
        return;
      }

      if (nextAudioZone) {
        if (isInitial || !wasAudioZone || video.paused || (video.muted && !needsUserGesture)) {
          attemptUnmutedPlay(!isInitial);
        }
      } else if (intersecting) {
        // Hero is barely visible (< 20%): fade out sound while keeping visual video running
        stopSound(false, false);
        if (video.paused) {
          playMutedVisual();
        }
      } else {
        // Hero is completely off-screen: mute and pause immediately
        stopSound(true, true);
      }
    };

    const getInitialRatio = () => {
      const rect = section.getBoundingClientRect();
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      if (rect.height <= 0 || viewportHeight <= 0) return 0;
      const visibleTop = Math.max(rect.top, 0);
      const visibleBottom = Math.min(rect.bottom, viewportHeight);
      const visibleHeight = Math.max(0, visibleBottom - visibleTop);
      return visibleHeight / rect.height;
    };

    const initialRatio = getInitialRatio();
    syncVisibilityState(initialRatio, initialRatio > 0, true);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        syncVisibilityState(entry.intersectionRatio, entry.isIntersecting, false);
      },
      {
        threshold: [0, AUDIO_VISIBLE_THRESHOLD],
      }
    );

    observer.observe(section);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopSound(true, true);
      } else if (isAudioZone) {
        attemptUnmutedPlay(true);
      } else if (isIntersecting) {
        playMutedVisual();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      playbackAttemptId += 1;
      cancelFade();
      observer.disconnect();
      removeGestureListeners();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      video.muted = true;
      video.pause();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#0A0D14] rounded-b-[40px] sm:rounded-b-[56px] lg:rounded-b-[64px] overflow-hidden min-h-[640px] sm:min-h-[720px] lg:min-h-[840px] flex flex-col justify-between shadow-2xl"
    >
      {/* Background Media with Lightweight Poster Fallback */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#0A0D14]">
        {/* Clean poster image displayed immediately without any text */}
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: "url('/assets/hero-poster.webp')",
          }}
        />

        {/* Video playback & audio gated by viewport visibility */}
        {!prefersReducedMotion && (
          <video
            ref={videoRef}
            poster="/assets/hero-poster.webp"
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center"
          >
            <source
              src="https://pub-b81698486cb3441aaac2d6789999813d.r2.dev/Hero-Video.webm"
              type="video/webm"
            />
            <source src="/assets/hero-video.mp4" type="video/mp4" />
          </video>
        )}

        {/* Subtle Vignette & Gradient Overlays for contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] via-[#0A0D14]/40 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0D14]/70 via-transparent to-[#0A0D14]/80 pointer-events-none" />
        <div className="absolute inset-0 bg-black/25 pointer-events-none" />
      </div>

      {/* Sticky Top Notch Navbar */}
      <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
        <Navbar activePage="home" />
      </div>

      {/* Hero Content: Pushed to the Outer Sides */}
      <div className="relative z-20 w-full px-6 sm:px-12 md:px-16 lg:px-20 xl:px-24 pt-24 sm:pt-28 pb-12 sm:pb-16 flex-1 flex flex-col justify-between">
        {/* Top Left: Verified Community Focus */}
        <div className="flex items-center space-x-2.5 max-w-md">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF3B30] animate-pulse inline-block flex-shrink-0" />
          <p className="text-xs sm:text-sm text-slate-200 font-medium leading-snug drop-shadow-md">
            Dedicated training atmosphere &amp; modern facilities
            <br />
            in Banasree, Rampura
          </p>
        </div>

        {/* Bottom Section: Left Title + Right Community CTA */}
        <div className="pt-28 sm:pt-36 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          {/* Far Left: Headline */}
          <div className="max-w-xl xl:max-w-2xl">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-[80px] font-black tracking-tight text-white leading-[1.04] drop-shadow-xl">
              Stronger Move,
              <br />
              Healthier Living
            </h1>
          </div>

          {/* Far Right: Description & JOIN NOW CTA */}
          <div className="max-w-md lg:ml-auto flex flex-col items-start space-y-5">
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed drop-shadow-md">
              Join a results-driven fitness club in Banasree that empowers you to grow through expert guidance, dedicated women&apos;s hours, and premium recovery amenities.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-1">
              <Link
                href="/join"
                className="inline-flex items-center justify-center bg-[#FF3B30] hover:bg-[#E02E24] text-white font-black px-10 py-3.5 rounded-full text-xs sm:text-sm tracking-wider uppercase transition-all duration-200 shadow-xl hover:shadow-red-500/40 active:scale-95 cursor-pointer"
              >
                JOIN NOW
              </Link>

              <a
                href={SITE_CONFIG.googleBusinessProfile.shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white/90 hover:text-white hover:bg-black/60 hover:border-white/35 transition-all text-xs font-medium group cursor-pointer shadow-sm"
                title="View Vortex Fitness Club reviews on Google Maps"
              >
                <span className="text-amber-400 font-bold text-sm leading-none">★</span>
                <span>
                  Rated <strong className="text-white font-bold">{SITE_CONFIG.googleBusinessProfile.rating}/5</strong> from {SITE_CONFIG.googleBusinessProfile.reviewCount} Google reviews
                </span>
                <span className="text-white/60 group-hover:translate-x-0.5 transition-transform text-[11px] leading-none">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
