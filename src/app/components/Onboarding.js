"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TabletBrowserFrame from "./TabletBrowserFrame";
import Screen1Dashboard from "./screens/Screen1Dashboard";
import Screen2Vehicles from "./screens/Screen2Vehicles";
import Screen3Drivers from "./screens/Screen3Drivers";
import Screen4Assignments from "./screens/Screen4Assignments";
import Screen5Trips from "./screens/Screen5Trips";
import Screen6Revenue from "./screens/Screen6Revenue";
import Screen7Documents from "./screens/Screen7Documents";
import Screen8Intelligence from "./screens/Screen8Intelligence";

const slides = [
  {
    id: 0,
    title: "Partner Dashboard",
    description: "Get a high-level overview of your active routes, trips, live revenue, and instant alerts for documents and maintenance.",
    icon: "🏠",
    tag: "DASHBOARD",
  },
  {
    id: 1,
    title: "Vehicle Management",
    description: "Manage your fleet. Track assigned vehicles, toggle maintenance modes, and monitor GPS kilometers driven this month.",
    icon: "🚌",
    tag: "MY VEHICLES",
  },
  {
    id: 2,
    title: "Driver Directory",
    description: "Keep track of your drivers. Monitor license expirations, view assigned vehicles, and track individual trip volumes.",
    icon: "🧑‍✈️",
    tag: "MY DRIVERS",
  },
  {
    id: 3,
    title: "Route Assignments",
    description: "Receive and evaluate new route proposals from TransFlex. View schedules, distances, and payout per trip before accepting.",
    icon: "📋",
    tag: "ASSIGNMENTS",
  },
  {
    id: 4,
    title: "Trip History",
    description: "Access a detailed, color-coded trip log. Compare scheduled vs actual times, passenger counts, and generated revenue per trip.",
    icon: "🛣️",
    tag: "MY TRIPS",
  },
  {
    id: 5,
    title: "Revenue & Statements",
    description: "Track your income with live monthly counters, interactive charts, payment status history, and downloadable PDF statements.",
    icon: "💵",
    tag: "MY REVENUE",
  },
  {
    id: 6,
    title: "Compliance & Documents",
    description: "Never miss a renewal. Upload documents and get automated alerts 60, 30, and 7 days before critical expirations.",
    icon: "📁",
    tag: "MY DOCUMENTS",
  },
  {
    id: 7,
    title: "TransFlex Intelligence",
    description: "Unlock premium SaaS analytics. Access route optimization, demand forecasting, and advanced bank reports to grow your business.",
    icon: "🧠",
    tag: "INTELLIGENCE (SaaS)",
  },
];

const phoneScreens = [
  <Screen1Dashboard key="s1" />,
  <Screen2Vehicles key="s2" />,
  <Screen3Drivers key="s3" />,
  <Screen4Assignments key="s4" />,
  <Screen5Trips key="s5" />,
  <Screen6Revenue key="s6" />,
  <Screen7Documents key="s7" />,
  <Screen8Intelligence key="s8" />,
];

export default function Onboarding() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);

  const goTo = (i) => setCurrent(i);
  const next = () => setCurrent((p) => Math.min(p + 1, slides.length - 1));
  const prev = () => setCurrent((p) => Math.max(p - 1, 0));
  const isLast = current === slides.length - 1;

  const finishOnboarding = () => {
    router.push("/auth/signup");
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-white dark:bg-dark-navy animate-slideUpFadeIn">
      {/* ── Top bar ───────────────────────────────────── */}
      <div className="flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2">
          <img
            src="/assets/images/image1.png"
            alt="TransFlex Partner"
            className="h-8 w-auto"
          />
        </div>
        {!isLast && (
          <button
            onClick={finishOnboarding}
            className="text-sm font-medium text-text-secondary hover:text-foreground transition-colors px-4 py-2 rounded-full bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            Skip
          </button>
        )}
      </div>

      {/* ── Main content ──────────────────────────────── */}
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-20 px-6 lg:px-12 py-6">
        {/* Tablet mockup side */}
        <div className="relative flex items-center justify-center w-full lg:w-auto xl:w-[640px] shrink-0">
          {/* Decorative glow */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-64 h-64 rounded-full bg-gradient-to-br from-primary-red/10 to-primary-orange/10 blur-3xl" />
          </div>
          {/* Tablet Frame */}
          <div
            className={`relative z-10 ${
              current % 3 === 0
                ? "animate-float"
                : current % 3 === 1
                ? "animate-float-delay-1"
                : "animate-float-delay-2"
            }`}
            key={current}
          >
            <TabletBrowserFrame>{phoneScreens[current]}</TabletBrowserFrame>
          </div>
        </div>

        {/* Text side */}
        <div className="w-full lg:w-1/2 max-w-[500px] flex flex-col items-center lg:items-start text-center lg:text-left">
          {/* Tag */}
          <span
            className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest text-primary-red bg-primary-red/8 border border-primary-red/15 animate-slideUpFadeIn"
            key={`tag-${current}`}
            style={{ animationDelay: "0.1s", animationFillMode: "both" }}
          >
            {slides[current].tag}
          </span>

          {/* Title */}
          <h1
            className="text-3xl lg:text-4xl xl:text-5xl font-extrabold text-foreground leading-tight tracking-tight mb-4 animate-slideUpFadeIn"
            key={`title-${current}`}
            style={{ animationDelay: "0.15s", animationFillMode: "both" }}
          >
            {slides[current].title}
          </h1>

          {/* Description */}
          <p
            className="text-base lg:text-lg text-text-secondary leading-relaxed mb-8 animate-slideUpFadeIn min-h-[80px]"
            key={`desc-${current}`}
            style={{ animationDelay: "0.25s", animationFillMode: "both" }}
          >
            {slides[current].description}
          </p>

          {/* Feature pills — the 8 mini circles */}
          <div className="flex flex-wrap justify-center lg:justify-start items-center gap-3 mb-8 max-w-[360px]">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                className={`flex items-center justify-center w-10 h-10 rounded-xl text-base transition-all duration-300 cursor-pointer ${
                  i === current
                    ? "bg-gradient-to-br from-primary-red to-primary-orange text-white shadow-lg shadow-primary-red/30 scale-110"
                    : "bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-300"
                }`}
                title={s.tag}
              >
                {s.icon}
              </button>
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center gap-4 w-full lg:w-auto mt-4">
            {current > 0 && (
              <button
                onClick={prev}
                className="px-6 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 text-foreground font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                ← Back
              </button>
            )}
            <button
              onClick={isLast ? finishOnboarding : next}
              className="flex-1 lg:flex-none px-10 py-3 rounded-2xl font-bold text-white transition-all cursor-pointer"
              style={{
                background: isLast
                  ? "linear-gradient(135deg, #E3000F, #F05A28)"
                  : "#E3000F",
                boxShadow: "0 6px 20px rgba(227,0,15,0.35)",
              }}
            >
              {isLast ? "Enter Portal →" : "Next →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
