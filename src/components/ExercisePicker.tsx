import { useEffect, useMemo, useState } from "react";
import * as exercisesRepo from "../db/exercises";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  MUSCLES,
  MUSCLE_LABELS,
  type Category,
  type Exercise,
  type Muscle,
} from "../types/models";
import { EmptyState } from "./EmptyState";
import { IconClose, IconPlus } from "./icons";

export function ExercisePicker({
  onPick,
  onClose,
  excludeIds = [],
}: {
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
  excludeIds?: string[];
}) {
  const [all, setAll] = useState<Exercise[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    exercisesRepo.getAll().then(setAll).catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (e) =>
        !excludeIds.includes(e.id) &&
        (category == null || e.category === category) &&
        (q === "" || e.name.toLowerCase().includes(q))
    );
  }, [all, query, category, excludeIds]);

  const dismissKeyboard = () => (document.activeElement as HTMLElement | null)?.blur();

  const closePicker = () => {
    dismissKeyboard();
    onClose();
  };

  const pickExercise = (exercise: Exercise) => {
    dismissKeyboard();
    onPick(exercise);
  };

  return (
    <div className="anim-rise fixed inset-0 z-30 flex flex-col bg-zinc-950 pt-[env(safe-area-inset-top)]">
      <header className="flex items-center gap-2 border-b border-zinc-800 p-3">
        <button onClick={closePicker} className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 active:bg-zinc-800" aria-label="cerrar">
          <IconClose />
        </button>
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar ejercicio…"
          className="h-10 flex-1 rounded-xl bg-zinc-800 px-3 text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          onClick={() => setCreating(true)}
          aria-label="Crear ejercicio"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white active:bg-teal-500"
        >
          <IconPlus />
        </button>
      </header>

      <div className="flex gap-2 overflow-x-auto p-3">
        <CategoryChip label="Todos" active={category == null} onClick={() => setCategory(null)} />
        {CATEGORIES.map((c) => (
          <CategoryChip key={c} label={CATEGORY_LABELS[c]} active={category === c} onClick={() => setCategory(category === c ? null : c)} />
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-6">
        {filtered.length === 0 ? (
          <EmptyState title="Sin resultados" subtitle="Prueba otro filtro o crea un ejercicio nuevo" />
        ) : (
          <ul className="space-y-1.5">
            {filtered.map((e) => (
              <li key={e.id}>
                <button
                  onClick={() => pickExercise(e)}
                  className="w-full rounded-xl bg-zinc-900 px-3 py-2.5 text-left active:bg-zinc-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-zinc-100">{e.name}</span>
                    <span className="text-xs uppercase text-zinc-500">{CATEGORY_LABELS[e.category]}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {e.muscles.map((m) => MUSCLE_LABELS[m]).join(" · ")}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {creating && (
        <CreateExerciseForm
          onCancel={() => setCreating(false)}
          onCreated={(ex) => {
            setAll((prev) => [...prev, ex]);
            setCreating(false);
            pickExercise(ex);
          }}
        />
      )}
    </div>
  );
}

function CategoryChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        active ? "bg-teal-600 text-white" : "bg-zinc-800 text-zinc-400 active:bg-zinc-700"
      }`}
    >
      {label}
    </button>
  );
}

export function CreateExerciseForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (exercise: Exercise) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("push");
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleMuscle = (m: Muscle) =>
    setMuscles((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  const save = async () => {
    if (name.trim() === "" || saving) return;
    setSaving(true);
    try {
      const ex = await exercisesRepo.create({ name, category, muscles });
      onCreated(ex);
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  return (
    <div className="anim-rise fixed inset-0 z-40 flex flex-col bg-zinc-950 pt-[env(safe-area-inset-top)]">
      <header className="flex items-center justify-between border-b border-zinc-800 p-3">
        <button onClick={onCancel} aria-label="Cancelar" className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 active:bg-zinc-800">
          <IconClose className="h-4 w-4" />
        </button>
        <h2 className="font-semibold text-zinc-100">Nuevo ejercicio</h2>
        <button
          onClick={save}
          disabled={name.trim() === "" || saving}
          className="rounded-xl bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          Guardar
        </button>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <label className="block">
          <span className="mb-1 block text-sm text-zinc-400">Nombre</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="p. ej. Remo en máquina"
            className="h-11 w-full rounded-xl bg-zinc-800 px-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
          />
        </label>

        <div>
          <span className="mb-1.5 block text-sm text-zinc-400">Categoría</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <CategoryChip key={c} label={CATEGORY_LABELS[c]} active={category === c} onClick={() => setCategory(c)} />
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm text-zinc-400">Músculos (opcional)</span>
          <div className="flex flex-wrap gap-2">
            {MUSCLES.map((m) => (
              <button
                key={m}
                onClick={() => toggleMuscle(m)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  muscles.includes(m) ? "bg-teal-600 text-white" : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {MUSCLE_LABELS[m]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
