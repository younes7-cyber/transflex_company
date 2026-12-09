"use client";

import { useState, useEffect } from "react";
import Launcher from "./components/Launcher";
import Onboarding from "./components/Onboarding";

export default function Home() {
  const [showLauncher, setShowLauncher] = useState(true);
  const [launcherFading, setLauncherFading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLauncherFading(true);
      setTimeout(() => setShowLauncher(false), 600);
    }, 3200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="flex-1 flex flex-col">
      {showLauncher && <Launcher fading={launcherFading} />}
      {!showLauncher && <Onboarding />}
    </main>
  );
}
