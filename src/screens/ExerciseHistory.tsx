import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useNavigation } from "../store/navigation";
import * as exercisesRepo from "../db/exercises";
import * as recordsRepo from "../db/records";
import type { ExerciseHistoryPoint, ExerciseSetEntry } from "../db/records";
import type { Exercise } from "../types/models";
import { formatDateRelative, formatWeight } from "../lib/dates";
import { EmptyState } from "../components/EmptyState";
import { IconBack } from "../components/icons";

export function ExerciseHistory() {
  const { exerciseId, navigate } = useNavigation();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [points, setPoints] = useState<ExerciseHistoryPoint[] | null>(null);
  const [sets, setSets] = useState<ExerciseSetEntry[] | null>(null);
  const [best, setBest] = useState<{ weightKg: number; reps: number; e1rm: number } | null>(null);

  useEffect(() => {
    if (exerciseId == null) return;
    exercisesRepo.getAll().then((all) => setExercise(all.find((e) => e.id === exerciseId) ?? null));
    recordsRepo.getWeightHistoryForExercise(exerciseId).then(setPoints).catch(console.error);
    recordsRepo.getAllSetsForExercise(exerciseId).then(setSets).catch(console.error);
    recordsRepo.getBestForExercise(exerciseId).then(setBest).catch(console.error);
  }, [exerciseId]);

  if (exerciseId == null) {
    return (
      <div className="mx-auto max-w-md px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <EmptyState title="Ejercicio no encontrado" />
      </div>
    );
  }

  const chartData = (points ?? []).map((p) => ({
    label: formatDateRelative(p.date),
    peso: p.maxWeightKg,
  }));

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <button
        onClick={() => navigate("history")}
        aria-label="Volver al historial"
        className="press mb-3 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 active:bg-zinc-800 active:text-zinc-200"
      >
        <IconBack className="h-5 w-5" />
      </button>

      <h1 className="text-2xl font-bold text-zinc-100">{exercise?.name ?? "…"}</h1>

      {best != null && (
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-orange-600/10 px-4 py-3 ring-1 ring-orange-600/30">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-400">Récord</p>
            <p className="text-sm text-zinc-100">
              {formatWeight(best.weightKg)} kg × {best.reps}
              <span className="ml-1.5 text-zinc-500">· 1RM est. {Math.round(best.e1rm * 10) / 10} kg</span>
            </p>
          </div>
        </div>
      )}

      {chartData.length >= 2 && (
        <div className="mt-4 h-48 rounded-2xl bg-zinc-900 p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#27272a" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
              <Tooltip
                contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 12 }}
                labelStyle={{ color: "#a1a1aa" }}
                formatter={(value: number) => [`${value} kg`, "Peso"]}
              />
              <Line type="monotone" dataKey="peso" stroke="#2dd4bf" strokeWidth={2.5} dot={{ r: 3, fill: "#2dd4bf" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <h2 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-zinc-500">Todas las series</h2>
      {sets == null ? null : sets.length === 0 ? (
        <EmptyState title="Sin series registradas todavía" />
      ) : (
        <ul className="space-y-1">
          {sets.map((s, i) => (
            <li
              key={`${s.workoutId}-${s.setNumber}-${i}`}
              className="flex items-center justify-between rounded-xl bg-zinc-900 px-3 py-2 text-sm"
            >
              <span className="text-zinc-500">{formatDateRelative(s.date)}</span>
              <span className="tabular-nums text-zinc-100">
                {formatWeight(s.weightKg)} kg × {s.reps}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
