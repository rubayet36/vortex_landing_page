"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type FitnessGoal = "fat-to-fit" | "skinny-to-fit" | "stay-fit";
type HeightUnit = "ft" | "cm";

const GOAL_CONTENT: Record<
  FitnessGoal,
  {
    label: string;
    shortTitle: string;
    guidance: string;
  }
> = {
  "fat-to-fit": {
    label: "Fat to Fit",
    shortTitle: "Fat Loss & Conditioning",
    guidance:
      "Combine 4 weekly strength sessions with conditioning in our Boxing Zone and post-workout Sauna recovery for steady, lasting fat loss.",
  },
  "skinny-to-fit": {
    label: "Skinny to Fit",
    shortTitle: "Lean Muscle & Strength",
    guidance:
      "Focus on progressive overload across our strength floor 4–5 days a week and refuel immediately after sessions at our Supplement Cafe.",
  },
  "stay-fit": {
    label: "Stay Fit",
    shortTitle: "Balanced Fitness & Energy",
    guidance:
      "Mix 3–4 weekly workouts with group Aerobics & Zumba classes or dedicated female-only hours to stay strong and energized year-round.",
  },
};

interface BmiTier {
  id: string;
  category: string;
  funTitle: string;
  emoji: string;
  range: string;
  recommendedGoal: FitnessGoal;
  zoneColor: string;
  badgeClass: string;
  markerShadow: string;
  jokes: string[];
}

function getBmiResult(bmi: number): BmiTier {
  if (bmi < 16.5) {
    return {
      id: "featherweight",
      category: "Underweight",
      funTitle: "Featherweight Legend",
      emoji: "🪶",
      range: "Below 18.5",
      recommendedGoal: "skinny-to-fit",
      zoneColor: "text-yellow-400",
      badgeClass: "bg-yellow-400 text-slate-950",
      markerShadow: "0 0 0 4px rgba(250, 204, 21, 0.35)",
      jokes: [
        "Bro, even a ceiling fan on speed 3 is your biggest rival. Let's put some muscle on that frame before the next Dhaka storm!",
        "Auntyder favorite dialogue for you: 'Tumi ki bhat khao na?!' Let's silence the whole moholla with a Skinny to Fit glow-up.",
        "Careful on windy days near Rampura Bridge — one strong gust and you might arrive in Aftabnagar early. Let's load up the barbell and build real strength!",
        "You turn sideways and literally disappear from CCTV. Time to build shoulders wide enough to block the doorway!",
        "Your phone probably feels like a heavy dumbbell right now. Good news: our Skinny to Fit coaches love turning underdogs into absolute tanks.",
        "Built like a Formula 1 car — zero extra weight, maximum speed. Time to upgrade that engine with some serious lean muscle!",
        "Carrying two shopping bags home counts as a full farmer's walk right now. Let's get you lifting real iron!",
        "Gravity barely even notices you. Two months of heavy lifting + Supplement Cafe shakes and you'll shake the whole floor!",
        "Bus-er conductor bole 'mama, ekta seat e duijon boshen' and you're the one he means. Time to claim your own seat!",
      ],
    };
  }
  if (bmi < 18.5) {
    return {
      id: "aerodynamic",
      category: "Underweight",
      funTitle: "Aero-Dynamic Build",
      emoji: "⚡",
      range: "Below 18.5",
      recommendedGoal: "skinny-to-fit",
      zoneColor: "text-yellow-400",
      badgeClass: "bg-yellow-400 text-slate-950",
      markerShadow: "0 0 0 4px rgba(250, 204, 21, 0.35)",
      jokes: [
        "You can eat 3 plates of Kacchi and still stay skinny — honestly, half of Dhaka is jealous. Let's channel that superpower into lean gains!",
        "Even the rickshaw mama charges you half fare because he didn't feel anyone sit down. Time to pack on serious muscle!",
        "Built for speed, ready for muscle. Time to turn that turbo metabolism into a Skinny to Fit masterpiece — Supplement Cafe shakes are waiting.",
        "Shirt size: Small, confidence: XXL. Let's make those sleeves fit tight around real biceps!",
        "Wi-Fi signal passes right through you? Let's add broad shoulders and a strong back so shirts actually fit the way they should.",
        "Your metabolism works harder than Dhaka traffic police at 5 PM. Feed it protein, hit progressive overload, and watch yourself transform.",
        "No more hiding under oversized hoodies in 38°C Dhaka summer — let's build a physique you actually want to flex!",
        "You're one consistent bulk away from making your whole friend group ask 'Bhai, ki protein khaccho?!'",
        "Bus-er conductor bole 'mama, ekta seat e duijon boshen' and you're the one he means. Time to claim your own seat!",
      ],
    };
  }
  if (bmi < 22.0) {
    return {
      id: "main-character",
      category: "Healthy Weight",
      funTitle: "Main Character Build",
      emoji: "🎯",
      range: "18.5 – 24.9",
      recommendedGoal: "stay-fit",
      zoneColor: "text-emerald-400",
      badgeClass: "bg-emerald-500 text-slate-950",
      markerShadow: "0 0 0 4px rgba(16, 185, 129, 0.35)",
      jokes: [
        "Looking sharp already — even the stairs are nervous around you. Let's sculpt clean definition and chase new personal records.",
        "Officially dodging both 'shukaye gecho' AND 'mota hoye gecho' at family dawats. Legendary balance — now let's unlock superhero shoulders!",
        "Doctors high-five when they see this number. Now let's turn 'healthy' into 'wait, do you live at the gym?'",
        "Zero excuses left — you've got the ideal canvas. A few months on the iron floor and mirror selfies are officially mandatory.",
        "You look like someone who actually checks protein grams on the back of a biscuit packet. Respect. Let's add serious athletic pop!",
        "Warning: side effects of training from this baseline include accidentally flexing every time you pass a tinted car window.",
        "Clean, lean, and mean — step into the strength floor and turn this great baseline into an unforgettable physique.",
        "You already won the warm-up round of life. Now let's unlock full 6-pack and heavy bench-press mode!",
      ],
    };
  }
  if (bmi < 25.0) {
    return {
      id: "gym-material",
      category: "Healthy Weight",
      funTitle: "Certified Gym Material",
      emoji: "🔥",
      range: "18.5 – 24.9",
      recommendedGoal: "stay-fit",
      zoneColor: "text-emerald-400",
      badgeClass: "bg-emerald-500 text-slate-950",
      markerShadow: "0 0 0 4px rgba(16, 185, 129, 0.35)",
      jokes: [
        "Chicken leg khawa ar chicken leg build kora ek jinis na, bhai!",
        "Textbook balance! One more consistent month here and people will start asking you for workout and diet advice.",
        "Right in the sweet spot — strong enough to carry all the bazaar bags in one trip without breaking a sweat.",
        "Green zone unlocked! Keep the momentum rolling with strength sessions, boxing drills, and a well-earned sauna chill.",
        "Your BMI is so balanced even Thanos would nod in approval. Just don't skip leg day, bhai!",
        "You can enjoy Friday Tehari guilt-free AND still crush Monday chest day. Come keep that streak alive at Vortex.",
        "Certified VIP of the green bar. You're literally one solid training block away from flexing every time you pass a car window.",
        "Peak 'bhai, gym koro naki?' territory — show up 4 days a week and make it undeniable!",
      ],
    };
  }
  if (bmi < 28.0) {
    return {
      id: "kacchi-powered",
      category: "Overweight",
      funTitle: "Kacchi-Powered",
      emoji: "🍛",
      range: "25.0 – 29.9",
      recommendedGoal: "fat-to-fit",
      zoneColor: "text-orange-400",
      badgeClass: "bg-orange-500 text-white",
      markerShadow: "0 0 0 4px rgba(249, 115, 22, 0.35)",
      jokes: [
        "Looks like a few extra Friday Kacchi Biriyani sessions snuck in — zero regrets, completely understandable. Now let's convert that fuel into pure muscle!",
        "Cha, singara, and 'kaal theke diet start korbo' brought us here — and honestly, it was delicious. Ready for the Fat to Fit glow-up?",
        "Your abs aren't missing, bhai — they're just safely stored under VIP protection. Give us 90 days and we'll bring them out!",
        "Not overweight, just 'pre-bulked for winter.' Good news: turning this into a shredded physique is faster than you think.",
        "Late-night shawarma and cold coffee had a great run. Now it's time to introduce yourself to the squat rack and Boxing Zone!",
        "That 'ekta plate e kichu hoy na' energy really added up — zero panic, you're just steps away from the green zone!",
        "Your shirts are currently testing the maximum tensile strength of cotton buttons. Let's give them a well-earned break!",
        "Good news: a few weeks of lifting + Boxing + Sauna and that orange bar turns emerald green fast.",
        "Kacchi-r sathe borhani, tarpor 'ar ekta jali kebab dao' ... bhai, tomar stomach-er nijossho Haji Biriyani branch ache!",
        "Tomar pet-e Aftabnagar-er shob restaurant-er menu ache. Ekhon oi energy-ke gym-e kaje lagai!",
        "Chai, singara, jhalmuri, ar 'ekta shawarma khai' ... sob mile tomar body ekhon Foodpanda-r Employee of the Month!",
        "'Kal theke diet' bolte bolte tomar diet-er shob date ekhon 2030 porjonto booked. Aj theke shuru kori!",
        "Boxing bag-er upor tomar ekta punch, ar tomar pet-er sob 'extra kacchi' pore jabe!",
      ],
    };
  }
  if (bmi < 30.0) {
    return {
      id: "bulk-champion",
      category: "Overweight",
      funTitle: "Bulk Season Champion",
      emoji: "🏋️",
      range: "25.0 – 29.9",
      recommendedGoal: "fat-to-fit",
      zoneColor: "text-orange-400",
      badgeClass: "bg-orange-500 text-white",
      markerShadow: "0 0 0 4px rgba(249, 115, 22, 0.35)",
      jokes: [
        "You have officially mastered the bulk phase. Time to switch gears into the Fat to Fit cut — the weights and sauna are ready when you are.",
        "The 'Next Saturday theke 100% gym start korbo' streak ends right here. Step into Banasree's cleanest floor and watch the numbers drop.",
        "Biyer dawat season really did its damage, didn't it? No stress — Vortex trainers specialize in legendary post-dawat comebacks.",
        "Plot twist: there is already serious strength hiding underneath. Let's reveal it with 4 focused sessions a week!",
        "Your favorite cardio right now is running late — let's upgrade that to real stamina, crisp boxing rounds, and zero breathlessness on stairs!",
        "Think of yourself as a marble statue before the final polish. All the raw power is there — now let's carve out the sharp lines.",
        "One solid 3-to-6 month run and your old jeans are going to look like borrowed tents. Let's make it happen!",
        "Treadmill is warming up and the dumbbells are calling your name — time to turn bulk season into shred season!",
        "Pant-er button bole 'bhai, aar parchi na!' Gym-e ese button-ke shanti dao.",
        "'Kal theke diet' bolte bolte tomar diet-er shob date ekhon 2030 porjonto booked. Aj theke shuru kori!",
      ],
    };
  }
  if (bmi < 35.0) {
    return {
      id: "heavyweight",
      category: "High BMI",
      funTitle: "Heavyweight Contender",
      emoji: "🥊",
      range: "30.0 & above",
      recommendedGoal: "fat-to-fit",
      zoneColor: "text-[#FF3B30]",
      badgeClass: "bg-[#FF3B30] text-white",
      markerShadow: "0 0 0 4px rgba(255, 59, 48, 0.38)",
      jokes: [
        "Natural strength advantage unlocked. Every unforgettable transformation starts on Day 1 — lace up and turn that power into unstoppable stamina.",
        "Foodpanda's #1 VIP customer? Time to become Vortex Fitness Club's #1 transformation story instead!",
        "Your calves have been secretly training on expert mode all along. Wait till you see how fast you level up once we dial in cardio and lifting.",
        "Everyone loves a plot twist — imagine walking into next Eid so fit that your cousins don't even recognize you.",
        "Elevator broken? Right now it's a horror movie — 90 days from now you'll take the stairs two at a time!",
        "Heavyweight power + Vortex training = the comeback story your friends won't stop talking about.",
        "No crash diets, no weird detox teas — just real iron, smart cardio, sauna recovery, and steady weekly wins.",
        "The hardest rep in the entire gym is walking through the front door. Everything after that, our trainers handle with you.",
        "Bhai, tumi to ekta 'walking bulldozer.' Ekhon shudhu direction ta thik kori!",
        "Tomar presence-e Rampura-r traffic signal-o 'sir' bole saluting dey. Ekhon stamina-r upor kaj kori!",
        "Foodpanda delivery-wala tomake chine, tomar naam-o jane, even tomar dog-er naam-o! Ekhon gym-er staff-ke chinte dao.",
      ],
    };
  }
  return {
    id: "final-boss",
    category: "High BMI",
    funTitle: "Final Boss Energy",
    emoji: "👑",
    range: "30.0 & above",
    recommendedGoal: "fat-to-fit",
    zoneColor: "text-[#FF3B30]",
    badgeClass: "bg-[#FF3B30] text-white",
    markerShadow: "0 0 0 4px rgba(255, 59, 48, 0.38)",
    jokes: [
      "Walking in with maximum power stats. Your future before-and-after photo is going to break the Banasree internet — let's take step one together!",
      "When you walk in next Eid down 20+ kg, even the neighborhood tea stall is going to pause in respect.",
      "Big presence, even bigger comeback loading. Start light, stay steady, and watch your energy skyrocket week by week.",
      "Every legendary gym movie starts right here. No judgment, just real coaches, modern gear, and Day 1 energy.",
      "You've got the ultimate before-photo ready. Now let's build the jaw-dropping after-photo that inspires everyone around you!",
      "Zero crash diets, zero weird gimmicks — just smart lifting, consistent movement, sauna recovery, and massive confidence gains.",
      "Heavy doors open easier when you've got boss-level determination. Show up this week — your future self will thank you forever.",
      "From Day 1 to unstoppable — our trainers will guide every single step safely at your own pace.",
    ],
  };
}

export default function PlanFinder() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const bmiNumberRef = useRef<HTMLSpanElement>(null);
  const humorCardRef = useRef<HTMLDivElement>(null);
  const funBadgeRef = useRef<HTMLSpanElement>(null);
  const goalBoxRef = useRef<HTMLDivElement>(null);
  const animatedBmiVal = useRef({ value: 24.9 });

  const [goal, setGoal] = useState<FitnessGoal>("fat-to-fit");
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("ft");
  const [heightCm, setHeightCm] = useState<number>(170);
  const [weightKg, setWeightKg] = useState<number>(72);
  const [displayBmi, setDisplayBmi] = useState<string>("24.9");
  const [jokeIndex, setJokeIndex] = useState<number>(0);
  const [interactionCount, setInteractionCount] = useState<number>(0);

  const feetInchesDisplay = useMemo(() => {
    const totalInches = Math.round(heightCm / 2.54);
    const ft = Math.floor(totalInches / 12);
    const inch = totalInches % 12;
    return `${ft}' ${inch}"`;
  }, [heightCm]);

  const bmi = useMemo(() => {
    const heightM = heightCm / 100;
    const raw = weightKg / (heightM * heightM);
    return Number.isFinite(raw) ? Number(raw.toFixed(1)) : 24.0;
  }, [heightCm, weightKg]);

  const bmiResult = useMemo(() => getBmiResult(bmi), [bmi]);
  const goalInfo = GOAL_CONTENT[goal];

  const activeJoke = bmiResult.jokes[jokeIndex % bmiResult.jokes.length];

  // Funny interactive side-comment based on extreme values, goal mismatch, or slider playfulness
  const interactiveQuip = useMemo(() => {
    if (goal === "fat-to-fit" && bmi < 18.5) {
      return "Hold on — where exactly are we losing fat from? 😂 Switch to Skinny to Fit!";
    }
    if (goal === "skinny-to-fit" && bmi >= 28) {
      return "Already got the size — let's sculpt that bulk into pure armor! 💪";
    }
    if (heightCm >= 195) {
      return "Careful ducking through the gym doorway — NBA scouts might be watching 👀";
    }
    if (heightCm <= 150) {
      return "Compact frame = elite deadlift & squat leverage. Physics is on your side! ⚡";
    }
    if (weightKg >= 120) {
      return "The barbell just asked for backup. Let's put that raw power to work! 🏋️";
    }
    if (weightKg <= 45) {
      return "Emergency protein shake dispatched from the Supplement Cafe 🥤";
    }
    if (interactionCount >= 30) {
      return "Okay, you've officially done more thumb reps than actual reps today 😂";
    }
    if (interactionCount >= 18) {
      return "Relax, dragging the slider doesn't burn calories — showing up does! 😂";
    }
    if (interactionCount >= 9) {
      return "Checking your friend's BMI now too, aren't you? 👀";
    }
    return null;
  }, [goal, bmi, heightCm, weightKg, interactionCount]);

  // Map BMI 15..38 smoothly onto 0..100% across the 4 colored zones
  const markerPercent = useMemo(() => {
    const clamped = Math.max(15, Math.min(38, bmi));
    return ((clamped - 15) / (38 - 15)) * 100;
  }, [bmi]);

  // Automatically rotate funny comment each time the user slides across a whole BMI number
  const bmiWhole = Math.floor(bmi);
  const prevBmiWhole = useRef<number>(bmiWhole);
  useEffect(() => {
    if (prevBmiWhole.current !== bmiWhole) {
      prevBmiWhole.current = bmiWhole;
      setJokeIndex((i) => i + 1);
    }
  }, [bmiWhole]);

  // 1. Soft scroll-in reveal on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (leftColRef.current) {
        gsap.fromTo(
          leftColRef.current,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (rightColRef.current) {
        gsap.fromTo(
          rightColRef.current,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            delay: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  // 2. Soft rolling BMI number counter animation when sliders move
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      animatedBmiVal.current.value = bmi;
      setDisplayBmi(bmi.toFixed(1));
      return;
    }

    const tween = gsap.to(animatedBmiVal.current, {
      value: bmi,
      duration: 0.45,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: () => {
        setDisplayBmi(animatedBmiVal.current.value.toFixed(1));
      },
    });

    if (bmiNumberRef.current) {
      gsap.fromTo(
        bmiNumberRef.current,
        { scale: 1.03 },
        { scale: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" }
      );
    }

    return () => {
      tween.kill();
    };
  }, [bmi]);

  // 3. Soft cross-fade & gentle pop when crossing into a new humor tier or cycling jokes
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (humorCardRef.current) {
      gsap.fromTo(
        humorCardRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", overwrite: "auto" }
      );
    }
  }, [bmiResult.id, jokeIndex]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (funBadgeRef.current) {
      gsap.fromTo(
        funBadgeRef.current,
        { opacity: 0.4, scale: 0.9 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: "back.out(1.8)",
          overwrite: "auto",
        }
      );
    }
  }, [bmiResult.id]);

  // 4. Soft fade when switching goals
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (goalBoxRef.current) {
      gsap.fromTo(
        goalBoxRef.current,
        { opacity: 0, x: -8 },
        { opacity: 1, x: 0, duration: 0.38, ease: "power2.out", overwrite: "auto" }
      );
    }
  }, [goal]);

  const handleHeightChange = (val: number) => {
    setHeightCm(val);
    setInteractionCount((c) => c + 1);
  };

  const handleWeightChange = (val: number) => {
    setWeightKg(val);
    setInteractionCount((c) => c + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="plan-finder"
      className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white overflow-hidden"
    >
      {/* LEFT HALF: Full-Height Editorial Controls */}
      <div className="w-full bg-white px-6 sm:px-12 lg:px-16 xl:px-24 py-20 sm:py-24 lg:py-28 flex flex-col justify-center">
        <div
          ref={leftColRef}
          className="w-full max-w-xl mx-auto lg:mx-0 space-y-10 sm:space-y-12"
        >
          {/* Header */}
          <div>
            <span className="inline-block text-xs font-bold tracking-[0.22em] text-slate-900 uppercase mb-3">
              + BMI CALCULATOR
            </span>
            <h2 className="text-4xl sm:text-5xl xl:text-6xl font-black text-slate-950 tracking-tight leading-[1.06]">
              Know Your Baseline,
              <br />
              <span className="relative inline-block">
                Train Smarter
                <span
                  className="absolute left-0 -bottom-1 h-[3px] w-full rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #FF3B30, transparent)",
                  }}
                />
              </span>
            </h2>
          </div>

          {/* Goal Segmented Control */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Select Your Journey
              </span>
              {bmiResult.recommendedGoal !== goal && (
                <button
                  type="button"
                  onClick={() => setGoal(bmiResult.recommendedGoal)}
                  className="text-xs font-bold text-[#FF3B30] hover:underline cursor-pointer transition-opacity"
                >
                  Match to BMI ({GOAL_CONTENT[bmiResult.recommendedGoal].label})
                </button>
              )}
            </div>

            <div className="inline-grid grid-cols-3 w-full p-1.5 rounded-full bg-slate-100 border border-slate-200/80">
              {(Object.keys(GOAL_CONTENT) as FitnessGoal[]).map((key) => {
                const active = goal === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setGoal(key)}
                    className={`py-2.5 px-3 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${
                      active
                        ? "bg-slate-950 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {GOAL_CONTENT[key].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Height & Weight Tactile Sliders */}
          <div className="space-y-9">
            {/* Height Row */}
            <div>
              <div className="flex items-end justify-between gap-4 mb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 block mb-1">
                    Height
                  </span>
                  <div className="text-4xl sm:text-5xl font-black text-slate-950 tracking-tight tabular-nums leading-none transition-all duration-200">
                    {heightUnit === "ft" ? feetInchesDisplay : `${heightCm}`}
                    {heightUnit === "cm" && (
                      <span className="text-lg font-bold text-slate-400 ml-1">
                        cm
                      </span>
                    )}
                  </div>
                </div>

                <div className="inline-flex bg-slate-100 p-1 rounded-full border border-slate-200/80 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setHeightUnit("ft")}
                    className={`px-3.5 py-1 rounded-full transition-all duration-200 cursor-pointer ${
                      heightUnit === "ft"
                        ? "bg-slate-950 text-white"
                        : "text-slate-500 hover:text-slate-950"
                    }`}
                  >
                    ft / in
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeightUnit("cm")}
                    className={`px-3.5 py-1 rounded-full transition-all duration-200 cursor-pointer ${
                      heightUnit === "cm"
                        ? "bg-slate-950 text-white"
                        : "text-slate-500 hover:text-slate-950"
                    }`}
                  >
                    cm
                  </button>
                </div>
              </div>

              <input
                aria-label="Height"
                type="range"
                min={135}
                max={210}
                value={heightCm}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#FF3B30]"
              />
              <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-2">
                <span>{heightUnit === "ft" ? "4' 5\"" : "135 cm"}</span>
                <span>{heightUnit === "ft" ? "5' 8\"" : "173 cm"}</span>
                <span>{heightUnit === "ft" ? "6' 11\"" : "210 cm"}</span>
              </div>
            </div>

            {/* Weight Row */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-end justify-between gap-4 mb-4 pt-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400 block mb-1">
                    Weight
                  </span>
                  <div className="text-4xl sm:text-5xl font-black text-slate-950 tracking-tight tabular-nums leading-none transition-all duration-200">
                    {weightKg}
                    <span className="text-lg font-bold text-slate-400 ml-1">
                      kg
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-400 tabular-nums">
                  {Math.round(weightKg * 2.20462)} lbs
                </span>
              </div>

              <input
                aria-label="Weight in kilograms"
                type="range"
                min={38}
                max={140}
                value={weightKg}
                onChange={(e) => handleWeightChange(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#FF3B30]"
              />
              <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-2">
                <span>38 kg</span>
                <span>89 kg</span>
                <span>140 kg</span>
              </div>
            </div>
          </div>

          {/* Live Interactive Cheeky Reaction Toast (appears dynamically on fun edge cases / play) */}
          {interactiveQuip && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-xs sm:text-sm font-semibold text-slate-700 transition-all duration-300">
              {interactiveQuip}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT HALF: Full-Height Dark Editorial Readout with Multi-Color Scale & Humor */}
      <div className="relative w-full bg-[#0A0D14] text-white px-6 sm:px-12 lg:px-16 xl:px-24 py-20 sm:py-24 lg:py-28 flex flex-col justify-center overflow-hidden">
        <div
          ref={rightColRef}
          className="relative z-10 w-full max-w-xl mx-auto lg:mx-0 space-y-9"
        >
          {/* Oversized Animated BMI Display */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
                Body Mass Index ·{" "}
                <span className={bmiResult.zoneColor}>{bmiResult.category}</span>
              </span>
              <span
                ref={funBadgeRef}
                className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full shadow-md transition-colors duration-300 ${bmiResult.badgeClass}`}
              >
                <span aria-hidden="true">{bmiResult.emoji}</span>
                <span>{bmiResult.funTitle}</span>
              </span>
            </div>

            <div className="flex items-baseline gap-4">
              <span
                ref={bmiNumberRef}
                className={`inline-block origin-left text-[84px] sm:text-[112px] xl:text-[132px] font-black tracking-tighter leading-none tabular-nums will-change-transform transition-colors duration-300 ${bmiResult.zoneColor}`}
              >
                {displayBmi}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-400">
                Range {bmiResult.range}
              </span>
            </div>
          </div>

          {/* 4-Color BMI Scale Track: Yellow -> Green -> Orange -> Red */}
          <div>
            <div className="relative h-2.5 rounded-full flex overflow-visible">
              <div
                className="h-full bg-yellow-400 rounded-l-full"
                style={{ width: "15.2%" }}
                title="Underweight (< 18.5)"
              />
              <div
                className="h-full bg-emerald-500"
                style={{ width: "28.3%" }}
                title="Healthy Weight (18.5 - 24.9)"
              />
              <div
                className="h-full bg-orange-500"
                style={{ width: "21.7%" }}
                title="Overweight (25.0 - 29.9)"
              />
              <div
                className="h-full bg-[#FF3B30] rounded-r-full flex-1"
                title="High BMI (30+)"
              />

              {/* Smooth Floating Marker */}
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-[3px] border-[#0A0D14] transition-all duration-500 ease-out"
                style={{
                  left: `${markerPercent}%`,
                  boxShadow: bmiResult.markerShadow,
                }}
              />
            </div>

            <div className="flex justify-between text-[11px] font-semibold mt-3 tabular-nums">
              <span className="text-yellow-400/90">&lt;18.5</span>
              <span className="text-emerald-400/90">18.5 – 24.9</span>
              <span className="text-orange-400/90">25 – 29.9</span>
              <span className="text-[#FF3B30]">30+</span>
            </div>
          </div>

          {/* Humorous Verdict + "Another One" Interactive Button + Goal Guidance */}
          <div className="space-y-6 pt-6 border-t border-white/10">
            <div className="space-y-3">
              <div ref={humorCardRef}>
                <p className="text-base sm:text-lg font-medium text-white/95 leading-relaxed">
                  &ldquo;{activeJoke}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={() => setJokeIndex((i) => i + 1)}
                className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors cursor-pointer group"
              >
                <RefreshCw
                  size={12}
                  className="group-hover:rotate-180 transition-transform duration-300"
                />
                <span>Hit me with another line</span>
                <span className="text-slate-600 font-mono">
                  ({(jokeIndex % bmiResult.jokes.length) + 1}/{bmiResult.jokes.length})
                </span>
              </button>
            </div>

            <div
              ref={goalBoxRef}
              className="pl-4 border-l-2 border-[#FF3B30] space-y-1"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FF3B30] block">
                {goalInfo.shortTitle}
              </span>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {goalInfo.guidance}
              </p>
            </div>
          </div>

          {/* Single Clean CTA */}
          <div className="pt-2 space-y-3">
            <Link
              href="/join"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#FF3B30] hover:bg-[#E02E24] text-white font-extrabold py-4 px-8 rounded-full text-xs sm:text-sm uppercase tracking-wider transition-all duration-200 active:scale-[0.98] group"
            >
              <span>Start Your {goalInfo.label} Journey</span>
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
            <p className="text-[11px] text-slate-500">
              All jokes aside, BMI is just a starting indicator — our trainers
              personalize your real plan in person.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
