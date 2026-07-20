import { useEffect, useState } from "react";
import { useNavigation } from "../store/navigation";
import { useActiveWorkout } from "../store/activeWorkout";
import * as routinesRepo from "../db/routines";
import type { RoutineSummary } from "../db/routines";
import { ConfirmButton } from "../components/ConfirmButton";
import { EmptyState } from "../components/EmptyState";
import { IconPlus, IconTrash } from "../components/icons";

export function Routines() {
  const navigate = useNavigation((s) => s.navigate);
  const { workoutId, startFromRoutine } = useActiveWorkout();
  const [routines, setRoutines] = useState<RoutineSummary[] | null>(null);
  const [starting, setStarting] = useState(false);

  const load = () => routinesRepo.getAll().then(setRoutines).catch(console.error);
  useEffect(() => {
    load();
  }, []);

  const train = async (id: number) => {
    if (starting) return;
    setStarting(true);
    try {
      const detail = await routinesRepo.getDetail(id);
      if (detail) {
        await startFromRoutine(detail);
        navigate("workout");
      }
    } finally {
      setStarting(false);
    }
  };

  const remove = async (id: number) => {
    await routinesRepo.remove(id);
    load();
  };

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-100">Rutinas</h1>
        <button
          onClick={() => navigate("routineEdit")}
          aria-label="Nueva rutina"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white active:bg-teal-500"
        >
          <IconPlus />
        </button>
      </div>

      {routines == null ? null : routines.length === 0 ? (
        <EmptyState
          title="Todavía no hay rutinas"
          subtitle="Crea una plantilla con tus ejercicios y objetivos de series"
        />
      ) : (
        <ul className="space-y-2">
          {routines.map((r, i) => (
            <li
              key={r.id}
              className="anim-rise rounded-2xl bg-zinc-900 p-3"
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            >
              <button onClick={() => navigate("routineEdit", { routineId: r.id })} className="w-full text-left">
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-semibold text-zinc-100">{r.name}</span>
                  <span className="text-sm text-zinc-500">{r.exerciseCount} ejercicios</span>
                </div>
              </button>
              <div className="mt-2 flex items-center gap-2">
                {workoutId == null && (
                  <button
                    onClick={() => train(r.id)}
                    disabled={starting}
                    className="press flex-1 rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white active:bg-teal-500 disabled:opacity-50"
                  >
                    ▶ Entrenar
                  </button>
                )}
                <ConfirmButton
                  label={<IconTrash className="h-4 w-4" />}
                  confirmLabel="¿Seguro?"
                  onConfirm={() => remove(r.id)}
                  ariaLabel="Borrar rutina"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 active:bg-zinc-800"
                  confirmClassName="rounded-xl bg-red-950 px-3 py-2.5 text-sm font-semibold text-red-400"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
