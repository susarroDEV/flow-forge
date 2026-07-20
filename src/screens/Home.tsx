import { useEffect, useState } from "react";
import { useNavigation } from "../store/navigation";
import { useActiveWorkout } from "../store/activeWorkout";
import * as workoutsRepo from "../db/workouts";
import * as routinesRepo from "../db/routines";
import type { RoutineSummary } from "../db/routines";
import { CATEGORIES, CATEGORY_LABELS, type Category, type WorkoutSummary } from "../types/models";
import {
  dateInputToIso,
  formatDateRelative,
  formatDuration,
  formatVolume,
  toDateInputValue,
} from "../lib/dates";
import { IconClose } from "../components/icons";

export function Home() {
  const navigate = useNavigation((s) => s.navigate);
  const { workoutId, start, startFromRoutine } = useActiveWorkout();
  const [last, setLast] = useState<WorkoutSummary | null>(null);
  const [routines, setRoutines] = useState<RoutineSummary[]>([]);
  const [picking, setPicking] = useState(false);
  const [starting, setStarting] = useState(false);
  const [date, setDate] = useState(() => toDateInputValue(new Date().toISOString()));

  const openPicker = () => {
    setDate(toDateInputValue(new Date().toISOString()));
    setPicking(true);
  };

  useEffect(() => {
    workoutsRepo.getLastWorkoutSummary().then(setLast).catch(console.error);
    routinesRepo.getAll().then(setRoutines).catch(console.error);
  }, [workoutId]);

  const startFree = async (type: Category | null) => {
    setPicking(false);
    await start(type, dateInputToIso(date));
    navigate("workout");
  };

  const startRoutine = async (id: number) => {
    if (starting) return;
    setStarting(true);
    try {
      const detail = await routinesRepo.getDetail(id);
      if (detail) {
        setPicking(false);
        await startFromRoutine(detail, dateInputToIso(date));
        navigate("workout");
      }
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-zinc-100">
        Flow<span className="text-teal-400">Forge</span>
      </h1>

      {workoutId != null ? (
        <button
          onClick={() => navigate("workout")}
          className="press anim-glow mb-4 w-full rounded-2xl bg-teal-600 py-5 text-lg font-bold text-white ring-1 ring-orange-500/40 active:bg-teal-500"
        >
          Continuar entrenamiento →
        </button>
      ) : (
        <button
          onClick={openPicker}
          className="press anim-glow mb-4 w-full rounded-2xl bg-teal-600 py-5 text-lg font-bold text-white ring-1 ring-orange-500/40 active:bg-teal-500"
        >
          Empezar entrenamiento
        </button>
      )}

      <section className="rounded-2xl bg-zinc-900 p-4">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Última sesión
        </h2>
        {last == null ? (
          <p className="text-zinc-500">Aún no hay entrenamientos. ¡El primero es hoy!</p>
        ) : (
          <button
            onClick={() => navigate("workoutDetail", { workoutId: last.id })}
            className="w-full text-left"
          >
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-semibold text-zinc-100">
                {last.type ? CATEGORY_LABELS[last.type] : last.name ?? "Entrenamiento"}
              </span>
              <span className="text-sm text-zinc-400">{formatDateRelative(last.date)}</span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">
              {last.exerciseCount} ejercicios · {last.setCount} series · {formatVolume(last.totalVolumeKg)}
              {last.durationMin != null && <> · {formatDuration(last.durationMin)}</>}
            </p>
          </button>
        )}
      </section>

      {picking && (
        <div className="anim-rise fixed inset-0 z-30 flex flex-col bg-zinc-950 pt-[env(safe-area-inset-top)]">
          <header className="flex items-center justify-between border-b border-zinc-800 p-3">
            <button
              onClick={() => setPicking(false)}
              aria-label="cerrar"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 active:bg-zinc-800"
            >
              <IconClose />
            </button>
            <h2 className="font-semibold text-zinc-100">Nuevo entrenamiento</h2>
            <div className="w-10" />
          </header>

          <div className="flex-1 overflow-y-auto p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            <div className="mb-4 flex items-center justify-between rounded-2xl bg-zinc-800/60 px-4 py-2.5">
              <span className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Fecha
              </span>
              <input
                type="date"
                value={date}
                max={toDateInputValue(new Date().toISOString())}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-lg bg-transparent text-right font-semibold text-zinc-100 focus:outline-none"
              />
            </div>
            {routines.length > 0 && (
              <>
                <h3 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Desde rutina
                </h3>
                <div className="mb-4 space-y-2">
                  {routines.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => startRoutine(r.id)}
                      disabled={starting}
                      className="press flex w-full items-baseline justify-between rounded-2xl bg-teal-600/15 px-4 py-3.5 ring-1 ring-teal-700/40 active:bg-teal-600/25 disabled:opacity-50"
                    >
                      <span className="font-semibold text-teal-300">{r.name}</span>
                      <span className="text-sm text-zinc-500">{r.exerciseCount} ejercicios</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            <h3 className="mb-2 text-center text-sm font-semibold uppercase tracking-wide text-zinc-500">
              {routines.length > 0 ? "O entrenamiento libre" : "¿Qué toca hoy?"}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => startFree(c)}
                  className="press rounded-2xl bg-zinc-800 py-4 text-base font-semibold text-zinc-100 active:bg-zinc-700"
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
              <button
                onClick={() => startFree(null)}
                className="press rounded-2xl bg-zinc-800 py-4 text-base font-semibold text-zinc-400 active:bg-zinc-700"
              >
                Libre
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
