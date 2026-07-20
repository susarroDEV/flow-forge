import { useState } from "react";
import { Stepper } from "./Stepper";
import { formatWeight } from "../lib/dates";
import type { ActiveSet } from "../store/activeWorkout";

const RPE_VALUES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];

export function SetRow({
  index,
  set,
  onPatch,
  onToggle,
  onRemove,
  onRpeChange,
}: {
  index: number;
  set: ActiveSet;
  onPatch: (patch: { weightKg?: number; reps?: number }) => void;
  onToggle: () => void;
  onRemove: () => void;
  onRpeChange: (rpe: number | null) => void;
}) {
  const [rpeOpen, setRpeOpen] = useState(false);

  return (
    <div
      className={`rounded-xl px-2 py-1.5 transition-colors duration-300 ${
        set.completed ? "bg-teal-950/40" : "bg-zinc-800/40"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="relative w-5 text-center text-sm font-semibold text-zinc-500">
          {index + 1}
          {set.isPR && (
            <span className="absolute -right-1 -top-2 text-[10px] leading-none" title="Récord personal">
              🔥
            </span>
          )}
        </span>

        <div className="flex flex-1 flex-col items-center gap-1 sm:flex-row sm:justify-center sm:gap-4">
          <Stepper
            value={set.weightKg}
            step={2.5}
            format={formatWeight}
            suffix="kg"
            onChange={(v) => onPatch({ weightKg: v })}
          />
          <Stepper value={set.reps} step={1} min={1} suffix="reps" onChange={(v) => onPatch({ reps: v })} />
        </div>

        <button
          type="button"
          onClick={() => setRpeOpen((o) => !o)}
          className={`press shrink-0 rounded-lg px-1.5 py-1 text-[11px] font-semibold ${
            set.rpe != null ? "text-amber-400" : "text-zinc-600"
          }`}
        >
          {set.rpe != null ? `RPE ${set.rpe}` : "RPE"}
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            key={String(set.completed)}
            type="button"
            onClick={onToggle}
            aria-label={set.completed ? "desmarcar serie" : "completar serie"}
            className={`press flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold transition-colors ${
              set.completed
                ? "anim-spark bg-teal-500 text-zinc-950"
                : "bg-zinc-800 text-zinc-500 active:bg-zinc-700"
            }`}
          >
            <span className={set.completed ? "anim-pop inline-block" : "inline-block"}>✓</span>
          </button>

          <button
            type="button"
            onClick={onRemove}
            aria-label="borrar serie"
            className="flex h-11 w-6 shrink-0 items-center justify-center text-zinc-600 active:text-red-400"
          >
            ✕
          </button>
        </div>
      </div>

      {rpeOpen && (
        <div className="anim-fade-in mt-1.5 flex items-center gap-1 overflow-x-auto pb-0.5">
          {RPE_VALUES.map((v) => (
            <button
              key={v}
              onClick={() => {
                onRpeChange(v);
                setRpeOpen(false);
              }}
              className={`press shrink-0 rounded-lg px-2 py-1 text-xs font-semibold ${
                set.rpe === v ? "bg-amber-400 text-zinc-950" : "bg-zinc-800 text-zinc-400 active:bg-zinc-700"
              }`}
            >
              {v}
            </button>
          ))}
          {set.rpe != null && (
            <button
              onClick={() => {
                onRpeChange(null);
                setRpeOpen(false);
              }}
              className="press shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 active:bg-zinc-800"
            >
              quitar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
