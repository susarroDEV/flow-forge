import type { JSX } from "react";
import { useNavigation, type Screen } from "../store/navigation";
import { useActiveWorkout } from "../store/activeWorkout";

const TABS: { screen: Screen; label: string; icon: JSX.Element }[] = [
  {
    screen: "history",
    label: "Historial",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    ),
  },
  {
    screen: "routines",
    label: "Rutinas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
      </svg>
    ),
  },
  {
    screen: "home",
    label: "Inicio",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1v-10.5Z" />
      </svg>
    ),
  },
  {
    screen: "exercises",
    label: "Ejercicios",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" />
      </svg>
    ),
  },
  {
    screen: "stats",
    label: "Stats",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 20V10M11 20V4M18 20v-7" />
      </svg>
    ),
  },
];

export function TabBar() {
  const { screen, navigate } = useNavigation();
  const active = useActiveWorkout((s) => s.workoutId != null);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-800 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-md">
        {TABS.map((tab) => {
          const current = screen === tab.screen || (tab.screen === "history" && screen === "workoutDetail");
          return (
            <button
              key={tab.screen}
              onClick={() => navigate(tab.screen)}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                current ? "text-teal-400" : "text-zinc-500 active:text-zinc-300"
              }`}
            >
              <span
                className={`transition-transform duration-200 ${current ? "scale-110" : "scale-100"}`}
              >
                {tab.icon}
              </span>
              {tab.label}
            </button>
          );
        })}
        {active && (
          <button
            onClick={() => navigate("workout")}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
              screen === "workout" ? "text-teal-400" : "text-teal-500/70"
            }`}
          >
            <span className="relative">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
                <path strokeLinecap="round" d="M5 3v18l7-5 7 5V3" />
              </svg>
              <span className="absolute -right-1 -top-1 h-2 w-2 animate-pulse rounded-full bg-teal-400" />
            </span>
            En curso
          </button>
        )}
      </div>
    </nav>
  );
}
