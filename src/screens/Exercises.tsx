import { useEffect, useMemo, useState } from "react";
import * as exercisesRepo from "../db/exercises";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  MUSCLE_LABELS,
  type Category,
  type Exercise,
} from "../types/models";
import { CreateExerciseForm } from "../components/ExercisePicker";
import { EmptyState } from "../components/EmptyState";
import { IconPlus } from "../components/icons";

export function Exercises() {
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
        (category == null || e.category === category) &&
        (q === "" || e.name.toLowerCase().includes(q))
    );
  }, [all, query, category]);

  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-100">Ejercicios</h1>
        <button
          onClick={() => setCreating(true)}
          aria-label="Nuevo ejercicio"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white active:bg-teal-500"
        >
          <IconPlus />
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar…"
        className="mb-3 h-11 w-full rounded-xl bg-zinc-800 px-3 text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
      />

      <div className="mb-3 flex gap-2 overflow-x-auto">
        <Chip label="Todos" active={category == null} onClick={() => setCategory(null)} />
        {CATEGORIES.map((c) => (
          <Chip key={c} label={CATEGORY_LABELS[c]} active={category === c} onClick={() => setCategory(category === c ? null : c)} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Sin resultados" />
      ) : (
        <ul className="space-y-1.5">
          {filtered.map((e, i) => (
            <li
              key={e.id}
              className="anim-rise rounded-xl bg-zinc-900 px-3 py-2.5"
              style={{ animationDelay: `${Math.min(i, 10) * 25}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-zinc-100">
                  {e.name}
                  {e.is_custom === 1 && (
                    <span className="ml-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-teal-400">
                      propio
                    </span>
                  )}
                </span>
                <span className="text-xs uppercase text-zinc-500">{CATEGORY_LABELS[e.category]}</span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">
                {e.muscles.map((m) => MUSCLE_LABELS[m]).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}

      {creating && (
        <CreateExerciseForm
          onCancel={() => setCreating(false)}
          onCreated={(ex) => {
            setAll((prev) => [...prev, ex]);
            setCreating(false);
          }}
        />
      )}
    </div>
  );
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
        active ? "bg-teal-600 text-white" : "bg-zinc-800 text-zinc-400 active:bg-zinc-700"
      }`}
    >
      {label}
    </button>
  );
}
