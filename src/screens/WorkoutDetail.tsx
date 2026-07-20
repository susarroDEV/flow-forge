import { useEffect, useState } from "react";
import { useNavigation } from "../store/navigation";
import * as workoutsRepo from "../db/workouts";
import { CATEGORY_LABELS, type Workout } from "../types/models";
import {
  dateInputToIso,
  formatDateLong,
  formatDuration,
  formatVolume,
  formatWeight,
  toDateInputValue,
} from "../lib/dates";
import { ConfirmButton } from "../components/ConfirmButton";
import { EmptyState } from "../components/EmptyState";
import { Stepper } from "../components/Stepper";
import { IconBack, IconClose, IconTrash } from "../components/icons";

const RPE_VALUES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];

export function WorkoutDetail() {
  const { workoutId, navigate } = useNavigation();
  const [workout, setWorkout] = useState<Workout | null | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const [rpeOpenId, setRpeOpenId] = useState<number | null>(null);

  useEffect(() => {
    if (workoutId == null) return;
    workoutsRepo.getDetail(workoutId).then(setWorkout).catch(console.error);
  }, [workoutId]);

  if (workoutId == null || workout === null) {
    return (
      <div className="mx-auto max-w-md px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <EmptyState title="Sesión no encontrada" />
      </div>
    );
  }
  if (workout === undefined) return null;

  const totalVolume = workout.exercises
    .flatMap((e) => e.sets)
    .reduce((acc, s) => acc + s.weightKg * s.reps, 0);
  const totalSets = workout.exercises.reduce((acc, e) => acc + e.sets.length, 0);

  const patchSetLocal = (setId: number, weightKg: number, reps: number) => {
    setWorkout((w) =>
      w == null
        ? w
        : {
            ...w,
            exercises: w.exercises.map((e) => ({
              ...e,
              sets: e.sets.map((s) => (s.id === setId ? { ...s, weightKg, reps } : s)),
            })),
          }
    );
    void workoutsRepo.updateSet(setId, weightKg, reps);
  };

  const patchRpeLocal = (setId: number, rpe: number | null) => {
    setWorkout((w) =>
      w == null
        ? w
        : {
            ...w,
            exercises: w.exercises.map((e) => ({
              ...e,
              sets: e.sets.map((s) => (s.id === setId ? { ...s, rpe } : s)),
            })),
          }
    );
    void workoutsRepo.updateSetRpe(setId, rpe);
  };

  const deleteSetLocal = (setId: number) => {
    setWorkout((w) =>
      w == null
        ? w
        : {
            ...w,
            exercises: w.exercises
              .map((e) => ({ ...e, sets: e.sets.filter((s) => s.id !== setId) }))
              .filter((e) => e.sets.length > 0),
          }
    );
    void workoutsRepo.deleteSet(setId);
  };

  const handleDelete = async () => {
    await workoutsRepo.deleteWorkout(workout.id);
    navigate("history");
  };

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => navigate("history")}
          aria-label="Volver al historial"
          className="press flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 active:bg-zinc-800 active:text-zinc-200"
        >
          <IconBack className="h-5 w-5" />
        </button>
        <button
          onClick={() => setEditing(!editing)}
          className={`rounded-xl px-3 py-1.5 text-sm font-semibold ${
            editing ? "bg-teal-600 text-white" : "bg-zinc-800 text-zinc-300"
          }`}
        >
          {editing ? "Hecho" : "Editar"}
        </button>
      </div>

      <header className="mb-4">
        <h1 className="text-2xl font-bold text-zinc-100">
          {workout.type ? CATEGORY_LABELS[workout.type] : workout.name ?? "Entrenamiento"}
        </h1>
        {editing ? (
          <div className="mt-2 flex items-center justify-between rounded-xl bg-zinc-800/60 px-3 py-2">
            <span className="text-sm text-zinc-500">Fecha</span>
            <input
              type="date"
              value={toDateInputValue(workout.date)}
              max={toDateInputValue(new Date().toISOString())}
              onChange={(e) => {
                if (e.target.value === "") return;
                const iso = dateInputToIso(e.target.value, workout.date);
                setWorkout({ ...workout, date: iso });
                void workoutsRepo.updateWorkoutDate(workout.id, iso);
              }}
              className="rounded-lg bg-transparent text-right font-semibold text-zinc-100 focus:outline-none"
            />
          </div>
        ) : (
          <p className="mt-1 text-sm capitalize text-zinc-400">{formatDateLong(workout.date)}</p>
        )}
        <p className="mt-2 text-sm text-zinc-400">
          {workout.exercises.length} ejercicios · {totalSets} series · {formatVolume(totalVolume)} ·{" "}
          {formatDuration(workout.durationMin)}
        </p>
      </header>

      {workout.exercises.length === 0 && <EmptyState title="Sesión sin series" />}

      <div className="space-y-3">
        {workout.exercises.map((entry, i) => (
          <section
            key={entry.exercise.id}
            className="anim-rise rounded-2xl bg-zinc-900 p-3"
            style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}
          >
            <h2 className="mb-2 font-semibold text-zinc-100">{entry.exercise.name}</h2>
            {editing ? (
              <div className="space-y-1.5">
                {entry.sets.map((s) => (
                  <div key={s.id} className="rounded-xl bg-zinc-800/40 px-2 py-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 text-center text-sm font-semibold text-zinc-500">
                        {s.setNumber}
                      </span>
                      <div className="flex flex-1 flex-col items-center gap-1 sm:flex-row sm:justify-center sm:gap-4">
                        <Stepper
                          value={s.weightKg}
                          step={2.5}
                          format={formatWeight}
                          suffix="kg"
                          onChange={(v) => patchSetLocal(s.id, v, s.reps)}
                        />
                        <Stepper
                          value={s.reps}
                          step={1}
                          min={1}
                          suffix="reps"
                          onChange={(v) => patchSetLocal(s.id, s.weightKg, v)}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setRpeOpenId(rpeOpenId === s.id ? null : s.id)}
                        className={`press shrink-0 rounded-lg px-1.5 py-1 text-[11px] font-semibold ${
                          s.rpe != null ? "text-amber-400" : "text-zinc-600"
                        }`}
                      >
                        {s.rpe != null ? `RPE ${s.rpe}` : "RPE"}
                      </button>
                      <button
                        onClick={() => deleteSetLocal(s.id)}
                        aria-label="borrar serie"
                        className="-ml-1 flex h-11 w-6 shrink-0 items-center justify-center text-zinc-600 active:text-red-400"
                      >
                        <IconClose className="h-4 w-4" />
                      </button>
                    </div>
                    {rpeOpenId === s.id && (
                      <div className="anim-fade-in mt-1.5 flex items-center gap-1 overflow-x-auto pb-0.5">
                        {RPE_VALUES.map((v) => (
                          <button
                            key={v}
                            onClick={() => {
                              patchRpeLocal(s.id, v);
                              setRpeOpenId(null);
                            }}
                            className={`press shrink-0 rounded-lg px-2 py-1 text-xs font-semibold ${
                              s.rpe === v ? "bg-amber-400 text-zinc-950" : "bg-zinc-800 text-zinc-400 active:bg-zinc-700"
                            }`}
                          >
                            {v}
                          </button>
                        ))}
                        {s.rpe != null && (
                          <button
                            onClick={() => {
                              patchRpeLocal(s.id, null);
                              setRpeOpenId(null);
                            }}
                            className="press shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 active:bg-zinc-800"
                          >
                            quitar
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <table className="w-full text-sm">
                <tbody>
                  {entry.sets.map((s) => (
                    <tr key={s.id} className="border-t border-zinc-800/60 first:border-t-0">
                      <td className="w-8 py-1.5 text-zinc-500">{s.setNumber}</td>
                      <td className="py-1.5 text-right tabular-nums text-zinc-100">
                        {formatWeight(s.weightKg)} kg
                      </td>
                      <td className="w-6 py-1.5 text-center text-zinc-600">×</td>
                      <td className="py-1.5 tabular-nums text-zinc-100">
                        {s.reps}
                        {s.rpe != null && (
                          <span className="ml-1.5 text-[10px] font-semibold text-amber-400">RPE {s.rpe}</span>
                        )}
                      </td>
                      <td className="py-1.5 text-right text-xs text-zinc-500">
                        {formatVolume(s.weightKg * s.reps)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))}
      </div>

      <ConfirmButton
        label={<IconTrash className="h-5 w-5" />}
        confirmLabel="¿Seguro? Toca otra vez para borrar"
        onConfirm={handleDelete}
        ariaLabel="Borrar sesión"
        className="mt-6 flex w-full items-center justify-center rounded-2xl border border-zinc-800 py-3 text-zinc-500 active:bg-zinc-900"
        confirmClassName="mt-6 w-full rounded-2xl bg-red-950 py-3 text-sm font-bold text-red-400"
      />
    </div>
  );
}
