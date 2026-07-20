import { useEffect, useMemo, useState } from "react";
import { useNavigation } from "../store/navigation";
import * as workoutsRepo from "../db/workouts";
import * as recordsRepo from "../db/records";
import type { ExerciseWithHistory } from "../db/records";
import { CATEGORY_LABELS, type WorkoutSummary } from "../types/models";
import { formatDateRelative, formatDuration, formatVolume } from "../lib/dates";
import { EmptyState } from "../components/EmptyState";

type Tab = "sessions" | "exercises";

export function History() {
  const navigate = useNavigation((s) => s.navigate);
  const [tab, setTab] = useState<Tab>("sessions");
  const [workouts, setWorkouts] = useState<WorkoutSummary[] | null>(null);
  const [exercises, setExercises] = useState<ExerciseWithHistory[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    workoutsRepo.getHistory().then(setWorkouts).catch(console.error);
    recordsRepo.getExercisesWithHistory().then(setExercises).catch(console.error);
  }, []);

  const filteredExercises = useMemo(() => {
    if (exercises == null) return null;
    const q = query.trim().toLowerCase();
    return q === "" ? exercises : exercises.filter((e) => e.name.toLowerCase().includes(q));
  }, [exercises, query]);

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <h1 className="mb-4 text-2xl font-bold text-zinc-100">Historial</h1>

      <div className="mb-4 flex gap-1 rounded-xl bg-zinc-900 p-1">
        <button
          onClick={() => setTab("sessions")}
          className={`press flex-1 rounded-lg py-2 text-sm font-semibold ${
            tab === "sessions" ? "bg-teal-600 text-white" : "text-zinc-400"
          }`}
        >
          Sesiones
        </button>
        <button
          onClick={() => setTab("exercises")}
          className={`press flex-1 rounded-lg py-2 text-sm font-semibold ${
            tab === "exercises" ? "bg-teal-600 text-white" : "text-zinc-400"
          }`}
        >
          Ejercicios
        </button>
      </div>

      {tab === "sessions" ? (
        workouts == null ? null : workouts.length === 0 ? (
          <EmptyState title="Todavía no hay sesiones guardadas" subtitle="Cuando termines un entrenamiento aparecerá aquí" />
        ) : (
          <ul className="space-y-2">
            {workouts.map((w, i) => (
              <li key={w.id} className="anim-rise" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                <button
                  onClick={() => navigate("workoutDetail", { workoutId: w.id })}
                  className="press w-full rounded-2xl bg-zinc-900 px-4 py-3 text-left active:bg-zinc-800"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-semibold text-zinc-100">
                      {w.type ? CATEGORY_LABELS[w.type] : w.name ?? "Entrenamiento"}
                    </span>
                    <span className="text-sm text-zinc-400">{formatDateRelative(w.date)}</span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">
                    {w.exerciseCount} ejercicios · {w.setCount} series · {formatVolume(w.totalVolumeKg)}
                    {w.durationMin != null && <> · {formatDuration(w.durationMin)}</>}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )
      ) : (
        <>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar ejercicio…"
            className="mb-3 h-11 w-full rounded-xl bg-zinc-800 px-3 text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          {filteredExercises == null ? null : filteredExercises.length === 0 ? (
            <EmptyState title="Sin ejercicios registrados" subtitle="Aparecerán aquí en cuanto completes alguna serie" />
          ) : (
            <ul className="space-y-1.5">
              {filteredExercises.map((e, i) => (
                <li key={e.exerciseId} className="anim-rise" style={{ animationDelay: `${Math.min(i, 10) * 25}ms` }}>
                  <button
                    onClick={() => navigate("exerciseHistory", { exerciseId: e.exerciseId })}
                    className="press w-full rounded-xl bg-zinc-900 px-3 py-2.5 text-left active:bg-zinc-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-zinc-100">{e.name}</span>
                      <span className="text-xs uppercase text-zinc-500">{CATEGORY_LABELS[e.category]}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {e.setCount} series · última vez {formatDateRelative(e.lastDate)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
