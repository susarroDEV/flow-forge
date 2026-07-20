import { useEffect, useRef, useState } from "react";
import { useNavigation } from "../store/navigation";
import * as routinesRepo from "../db/routines";
import type { Exercise } from "../types/models";
import { Stepper } from "../components/Stepper";
import { ExercisePicker } from "../components/ExercisePicker";
import { EmptyState } from "../components/EmptyState";
import { IconClose, IconPlus } from "../components/icons";

interface Item {
  exercise: Exercise;
  targetSets: number;
  targetReps: number;
}

export function RoutineEdit() {
  const { routineId, navigate } = useNavigation();
  const [name, setName] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(routineId == null);
  const scrollRestoreRef = useRef<number | null>(null);

  useEffect(() => {
    if (picking) return;
    const y = scrollRestoreRef.current;
    if (y == null) return;
    scrollRestoreRef.current = null;
    const restore = () => window.scrollTo(0, y);
    requestAnimationFrame(() => requestAnimationFrame(restore));
    const id = setTimeout(restore, 200);
    return () => clearTimeout(id);
  }, [picking]);

  useEffect(() => {
    if (routineId == null) return;
    routinesRepo
      .getDetail(routineId)
      .then((d) => {
        if (d) {
          setName(d.name);
          setItems(d.exercises.map((e) => ({ ...e })));
        }
        setLoaded(true);
      })
      .catch(console.error);
  }, [routineId]);

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
  };

  const patch = (index: number, p: Partial<Item>) =>
    setItems(items.map((it, i) => (i === index ? { ...it, ...p } : it)));

  const save = async () => {
    if (name.trim() === "" || saving) return;
    setSaving(true);
    try {
      await routinesRepo.save({
        id: routineId ?? undefined,
        name,
        exercises: items.map((it) => ({
          exerciseId: it.exercise.id,
          targetSets: it.targetSets,
          targetReps: it.targetReps,
        })),
      });
      navigate("routines");
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  if (!loaded) return null;

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <header className="mb-4 flex items-center justify-between">
        <button
          onClick={() => navigate("routines")}
          aria-label="Cancelar"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 active:bg-zinc-800"
        >
          <IconClose className="h-4 w-4" />
        </button>
        <h1 className="font-semibold text-zinc-100">
          {routineId == null ? "Nueva rutina" : "Editar rutina"}
        </h1>
        <button
          onClick={save}
          disabled={name.trim() === "" || saving}
          className="rounded-xl bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          Guardar
        </button>
      </header>

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nombre (p. ej. Push A)"
        className="mb-4 h-12 w-full rounded-xl bg-zinc-800 px-3 text-lg text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
      />

      {items.length === 0 && (
        <EmptyState title="Añade ejercicios a la rutina" subtitle="Define series y reps objetivo para cada uno" />
      )}

      <div className="space-y-2">
        {items.map((it, i) => (
          <section key={it.exercise.id} className="rounded-2xl bg-zinc-900 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-semibold text-zinc-100">{it.exercise.name}</h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 disabled:opacity-30"
                  aria-label="subir"
                >
                  ↑
                </button>
                <button
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 disabled:opacity-30"
                  aria-label="bajar"
                >
                  ↓
                </button>
                <button
                  onClick={() => setItems(items.filter((_, j) => j !== i))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 active:text-red-400"
                  aria-label="quitar"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-6">
              <div className="flex items-center gap-2">
                <span className="w-12 text-sm text-zinc-500">Series</span>
                <Stepper value={it.targetSets} step={1} min={1} onChange={(v) => patch(i, { targetSets: v })} />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-12 text-sm text-zinc-500">Reps</span>
                <Stepper value={it.targetReps} step={1} min={1} onChange={(v) => patch(i, { targetReps: v })} />
              </div>
            </div>
          </section>
        ))}
      </div>

      <button
        onClick={() => setPicking(true)}
        aria-label="Añadir ejercicio"
        className="mt-4 flex w-full items-center justify-center rounded-2xl border border-dashed border-zinc-600 py-4 text-zinc-300 active:bg-zinc-800"
      >
        <IconPlus className="h-5 w-5" />
      </button>

      {picking && (
        <ExercisePicker
          excludeIds={items.map((it) => it.exercise.id)}
          onClose={() => setPicking(false)}
          onPick={(ex) => {
            setItems((prev) => [...prev, { exercise: ex, targetSets: 3, targetReps: 10 }]);
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}
