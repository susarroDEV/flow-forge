import { useEffect, useState } from "react";
import { useNavigation } from "../store/navigation";
import * as workoutsRepo from "../db/workouts";
import { CATEGORY_LABELS, type WorkoutSummary } from "../types/models";
import { formatDateRelative, formatDuration, formatVolume } from "../lib/dates";
import { EmptyState } from "../components/EmptyState";

export function History() {
  const navigate = useNavigation((s) => s.navigate);
  const [workouts, setWorkouts] = useState<WorkoutSummary[] | null>(null);

  useEffect(() => {
    workoutsRepo.getHistory().then(setWorkouts).catch(console.error);
  }, []);

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <h1 className="mb-4 text-2xl font-bold text-zinc-100">Historial</h1>

      {workouts == null ? null : workouts.length === 0 ? (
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
      )}
    </div>
  );
}
