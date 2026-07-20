import { Stepper } from "./Stepper";
import { formatWeight } from "../lib/dates";
import type { ActiveSet } from "../store/activeWorkout";

export function SetRow({
  index,
  set,
  onPatch,
  onToggle,
  onRemove,
}: {
  index: number;
  set: ActiveSet;
  onPatch: (patch: { weightKg?: number; reps?: number }) => void;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors duration-300 ${
        set.completed ? "bg-teal-950/40" : "bg-zinc-800/40"
      }`}
    >
      <span className="w-5 text-center text-sm font-semibold text-zinc-500">{index + 1}</span>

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
        onClick={onToggle}
        aria-label={set.completed ? "desmarcar serie" : "completar serie"}
        className={`press flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold transition-colors ${
          set.completed
            ? "bg-teal-500 text-zinc-950"
            : "bg-zinc-800 text-zinc-500 active:bg-zinc-700"
        }`}
      >
        <span key={String(set.completed)} className={set.completed ? "anim-pop inline-block" : "inline-block"}>
          ✓
        </span>
      </button>

      <button
        type="button"
        onClick={onRemove}
        aria-label="borrar serie"
        className="flex h-11 w-8 shrink-0 items-center justify-center text-zinc-600 active:text-red-400"
      >
        ✕
      </button>
    </div>
  );
}
