import { useEffect, useRef, useState } from "react";
import { useNavigation } from "../store/navigation";
import { useActiveWorkout } from "../store/activeWorkout";
import { SetRow } from "../components/SetRow";
import { ExercisePicker } from "../components/ExercisePicker";
import { ConfirmButton } from "../components/ConfirmButton";
import { EmptyState } from "../components/EmptyState";
import { RestDurationButton, RestTimerOverlay } from "../components/RestTimer";
import { PRToast } from "../components/PRToast";
import { IconClose, IconPlus, IconTrash } from "../components/icons";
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
    setRpe,
    toggleSet,
    removeSet,
    finish,
    discard,
  } = useActiveWorkout();
  const [picking, setPicking] = useState(false);
  const scrollRestoreRef = useRef<number | null>(null);

  useWakeLock(workoutId != null);
  useScrollRestore(picking, scrollRestoreRef);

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
    <div className="mx-auto max-w-md px-4 pb-56 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <PRToast />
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
            label={<IconTrash className="h-5 w-5" />}
            confirmLabel="¿Seguro?"
            onConfirm={handleDiscard}
            ariaLabel="Descartar entrenamiento"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 active:bg-zinc-800"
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
                    className="press anim-fade-in mt-1.5 inline-flex items-center gap-1 rounded-full bg-orange-600/15 px-2.5 py-1 text-xs font-semibold text-amber-400 ring-1 ring-orange-600/40 active:bg-orange-600/30"
                  >
                    ✦ Sugerencia: {formatWeight(entry.suggestion.weightKg)} kg × {entry.suggestion.reps}
                  </button>
                )}
              </div>
              <ConfirmButton
                label={<IconClose className="h-4 w-4" />}
                confirmLabel="Quitar"
                onConfirm={() => removeExercise(entry.exercise.id)}
                ariaLabel="Quitar ejercicio"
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
                  onRpeChange={(rpe) => setRpe(entry.exercise.id, s.key, rpe)}
                />
              ))}
            </div>

            <button
              onClick={() => addSet(entry.exercise.id)}
              aria-label="Añadir serie"
              className="press mt-2 flex w-full items-center justify-center rounded-xl border border-dashed border-zinc-700 py-2.5 text-zinc-400 active:bg-zinc-800"
            >
              <IconPlus className="h-4 w-4" />
            </button>
          </section>
        ))}
      </div>

      <button
        onClick={() => setPicking(true)}
        aria-label="Añadir ejercicio"
        className="press mt-4 flex w-full items-center justify-center rounded-2xl border border-dashed border-zinc-600 py-4 text-zinc-300 active:bg-zinc-800"
      >
        <IconPlus className="h-5 w-5" />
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
            scrollRestoreRef.current = window.scrollY;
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

function useScrollRestore(picking: boolean, ref: { current: number | null }) {
  useEffect(() => {
    if (picking) return;
    const y = ref.current;
    if (y == null) return;
    ref.current = null;

    const restore = () => window.scrollTo(0, y);
    restore();

    const vv = window.visualViewport;
    vv?.addEventListener("resize", restore);

    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(restore);
    });
    const timers = [50, 150, 300, 450, 650, 900].map((ms) => setTimeout(restore, ms));

    return () => {
      vv?.removeEventListener("resize", restore);
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
      timers.forEach(clearTimeout);
    };
  }, [picking, ref]);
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
