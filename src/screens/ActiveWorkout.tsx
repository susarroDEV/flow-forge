import { useEffect, useState } from "react";
import { useNavigation } from "../store/navigation";
import { useActiveWorkout } from "../store/activeWorkout";
import { SetRow } from "../components/SetRow";
import { ExercisePicker } from "../components/ExercisePicker";
import { ConfirmButton } from "../components/ConfirmButton";
import { EmptyState } from "../components/EmptyState";
import { RestDurationButton, RestTimerOverlay } from "../components/RestTimer";
import { CATEGORY_LABELS, MUSCLE_LABELS } from "../types/models";
import { formatElapsed, formatWeight } from "../lib/dates";

export function ActiveWorkout() {
  const navigate = useNavigation((s) => s.navigate);
  const {
    workoutId,
    startedAt,
    type,
    name,
    exercises,
    addExercise,
    removeExercise,
    addSet,
    applySuggestion,
    updateSet,
    toggleSet,
    removeSet,
    finish,
    discard,
  } = useActiveWorkout();
  const [picking, setPicking] = useState(false);

  useWakeLock(workoutId != null);

  if (workoutId == null) {
    return (
      <div className="mx-auto max-w-md px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <EmptyState title="No hay ningún entrenamiento en curso" subtitle="Empieza uno desde Inicio" />
      </div>
    );
  }

  const handleFinish = async () => {
    const saved = await finish();
    if (saved != null) navigate("workoutDetail", { workoutId: saved });
    else navigate("home");
  };

  const handleDiscard = async () => {
    await discard();
    navigate("home");
  };

  return (
    <div className="mx-auto max-w-md px-4 pb-44 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <header className="mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-zinc-100">
            {name ?? (type ? CATEGORY_LABELS[type] : "Entrenamiento libre")}
          </h1>
          {startedAt && <SessionClock startedAt={startedAt} />}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <RestDurationButton />
          <ConfirmButton
            label="Descartar"
            confirmLabel="¿Seguro?"
            onConfirm={handleDiscard}
            className="rounded-xl px-3 py-2 text-sm text-zinc-500 active:bg-zinc-800"
            confirmClassName="rounded-xl bg-red-950 px-3 py-2 text-sm font-semibold text-red-400"
          />
        </div>
      </header>

      {exercises.length === 0 && (
        <EmptyState title="Añade tu primer ejercicio" subtitle="Se registrará serie a serie según las completes" />
      )}

      <div className="space-y-4">
        {exercises.map((entry, i) => (
          <section
            key={entry.exercise.id}
            className="anim-rise rounded-2xl bg-zinc-900 p-3"
            style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-semibold text-zinc-100">{entry.exercise.name}</h2>
                {entry.lastSession.length > 0 ? (
                  <p className="mt-0.5 text-xs text-teal-500/80">
                    Última vez:{" "}
                    {entry.lastSession
                      .map((s) => `${formatWeight(s.weightKg)}×${s.reps}`)
                      .join("  ·  ")}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-zinc-600">
                    {entry.exercise.muscles.map((m) => MUSCLE_LABELS[m]).join(" · ") || "Primera vez"}
                  </p>
                )}
                {entry.suggestion != null && (
                  <button
                    onClick={() => applySuggestion(entry.exercise.id)}
                    className="press anim-fade-in mt-1.5 inline-flex items-center gap-1 rounded-full bg-teal-600/15 px-2.5 py-1 text-xs font-semibold text-teal-300 ring-1 ring-teal-700/40 active:bg-teal-600/30"
                  >
                    ✦ Sugerencia: {formatWeight(entry.suggestion.weightKg)} kg × {entry.suggestion.reps}
                  </button>
                )}
              </div>
              <ConfirmButton
                label="✕"
                confirmLabel="Quitar"
                onConfirm={() => removeExercise(entry.exercise.id)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 active:bg-zinc-800"
                confirmClassName="rounded-lg bg-red-950 px-2 py-1 text-xs font-semibold text-red-400"
              />
            </div>

            <div className="space-y-1.5">
              {entry.sets.map((s, i) => (
                <SetRow
                  key={s.key}
                  index={i}
                  set={s}
                  onPatch={(patch) => updateSet(entry.exercise.id, s.key, patch)}
                  onToggle={() => toggleSet(entry.exercise.id, s.key)}
                  onRemove={() => removeSet(entry.exercise.id, s.key)}
                />
              ))}
            </div>

            <button
              onClick={() => addSet(entry.exercise.id)}
              className="press mt-2 w-full rounded-xl border border-dashed border-zinc-700 py-2.5 text-sm font-medium text-zinc-400 active:bg-zinc-800"
            >
              + Serie
            </button>
          </section>
        ))}
      </div>

      <button
        onClick={() => setPicking(true)}
        className="press mt-4 w-full rounded-2xl border border-dashed border-zinc-600 py-4 font-semibold text-zinc-300 active:bg-zinc-800"
      >
        + Añadir ejercicio
      </button>

      <RestTimerOverlay />

      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+3.6rem)] z-10 mx-auto max-w-md px-4">
        <ConfirmButton
          label="Finalizar entrenamiento"
          confirmLabel="Toca otra vez para guardar ✓"
          onConfirm={handleFinish}
          className="w-full rounded-2xl bg-teal-600 py-4 text-base font-bold text-white shadow-lg shadow-black/40 active:bg-teal-500"
          confirmClassName="w-full rounded-2xl bg-teal-400 py-4 text-base font-bold text-zinc-950 shadow-lg shadow-black/40"
        />
      </div>

      {picking && (
        <ExercisePicker
          excludeIds={exercises.map((e) => e.exercise.id)}
          onClose={() => setPicking(false)}
          onPick={(ex) => {
            addExercise(ex);
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}

function SessionClock({ startedAt }: { startedAt: string }) {
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000));
  return <p className="text-sm tabular-nums text-teal-400">{formatElapsed(seconds)}</p>;
}

function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    let released = false;

    const acquire = async () => {
      try {
        sentinel = await navigator.wakeLock.request("screen");
      } catch {
        sentinel = null;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible" && !released) void acquire();
    };

    void acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      released = true;
      document.removeEventListener("visibilitychange", onVisibility);
      sentinel?.release().catch(() => undefined);
    };
  }, [active]);
}
