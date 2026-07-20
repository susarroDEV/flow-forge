import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useNavigation } from "../store/navigation";
import * as workoutsRepo from "../db/workouts";
import * as recordsRepo from "../db/records";
import type { PersonalRecord, WeeklyVolumePoint } from "../db/records";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "../types/models";
import { formatDateRelative, formatWeight } from "../lib/dates";
import { EmptyState } from "../components/EmptyState";
import { TrainingCalendar } from "../components/TrainingCalendar";

const CATEGORY_COLORS: Record<Category, string> = {
  push: "#2dd4bf",
  pull: "#5eead4",
  legs: "#0d9488",
  core: "#fbbf24",
  full: "#f97316",
};

export function Stats() {
  const navigate = useNavigation((s) => s.navigate);
  const [workoutDates, setWorkoutDates] = useState<Set<string> | null>(null);
  const [dateToWorkout, setDateToWorkout] = useState<Map<string, number>>(new Map());
  const [prDates, setPrDates] = useState<Set<string>>(new Set());
  const [volume, setVolume] = useState<WeeklyVolumePoint[] | null>(null);
  const [records, setRecords] = useState<PersonalRecord[] | null>(null);

  useEffect(() => {
    workoutsRepo.getHistory().then((rows) => {
      const dates = new Set<string>();
      const map = new Map<string, number>();
      for (const w of rows) {
        const key = w.date.slice(0, 10);
        dates.add(key);
        if (!map.has(key)) map.set(key, w.id);
      }
      setWorkoutDates(dates);
      setDateToWorkout(map);
    });
    recordsRepo.getPRDates().then(setPrDates).catch(console.error);
    recordsRepo.getWeeklyVolumeByCategory(8).then(setVolume).catch(console.error);
    recordsRepo.getPersonalRecords().then(setRecords).catch(console.error);
  }, []);

  const chartData = useMemo(() => {
    if (volume == null) return [];
    const weeks = [...new Set(volume.map((v) => v.weekStart))].sort();
    return weeks.map((week) => {
      const row: Record<string, string | number> = {
        week: new Date(week).toLocaleDateString("es-ES", { day: "numeric", month: "short" }),
      };
      for (const c of CATEGORIES) row[c] = 0;
      for (const v of volume.filter((v) => v.weekStart === week)) {
        row[v.category] = Math.round(v.volumeKg);
      }
      return row;
    });
  }, [volume]);

  const activeCategories = useMemo(() => {
    if (volume == null) return [];
    return CATEGORIES.filter((c) => volume.some((v) => v.category === c));
  }, [volume]);

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <h1 className="mb-4 text-2xl font-bold text-zinc-100">Estadísticas</h1>

      {workoutDates != null && (
        <TrainingCalendar
          workoutDates={workoutDates}
          prDates={prDates}
          onSelectDate={(date) => {
            const id = dateToWorkout.get(date);
            if (id != null) navigate("workoutDetail", { workoutId: id });
          }}
        />
      )}

      <h2 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-zinc-500">Volumen semanal</h2>
      {chartData.length === 0 ? (
        <EmptyState title="Todavía no hay suficientes datos" subtitle="Aparecerá aquí tras un par de semanas entrenando" />
      ) : (
        <div className="rounded-2xl bg-zinc-900 p-3">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#27272a" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
                <Tooltip
                  contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 12 }}
                  labelStyle={{ color: "#a1a1aa" }}
                  formatter={(value: number, name: string) => [`${value} kg`, CATEGORY_LABELS[name as Category]]}
                />
                {CATEGORIES.map((c) => (
                  <Bar key={c} dataKey={c} stackId="v" fill={CATEGORY_COLORS[c]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {activeCategories.map((c) => (
              <span key={c} className="flex items-center gap-1 text-[11px] text-zinc-500">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[c] }} />
                {CATEGORY_LABELS[c]}
              </span>
            ))}
          </div>
        </div>
      )}

      <h2 className="mb-2 mt-5 text-sm font-semibold uppercase tracking-wide text-zinc-500">Récords personales</h2>
      {records == null ? null : records.length === 0 ? (
        <EmptyState title="Todavía no tienes récords" subtitle="Completa alguna serie para empezar" />
      ) : (
        <ul className="space-y-1.5">
          {records.map((r) => (
            <li key={r.exerciseId} className="flex items-center justify-between rounded-xl bg-zinc-900 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-medium text-zinc-100">{r.exerciseName}</p>
                <p className="text-xs text-zinc-500">{formatDateRelative(r.achievedDate)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-amber-400">
                  {formatWeight(r.bestWeightKg)} kg × {r.bestWeightReps}
                </p>
                <p className="text-xs text-zinc-500">1RM est. {Math.round(r.bestE1rm * 10) / 10} kg</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
