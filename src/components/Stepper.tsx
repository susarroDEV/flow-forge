export function Stepper({
  value,
  step,
  min = 0,
  format,
  suffix,
  onChange,
}: {
  value: number;
  step: number;
  min?: number;
  format?: (v: number) => string;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const shown = format ? format(value) : String(value);
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, round1(value - step)))}
        className="press flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-800 text-xl font-bold text-zinc-300 active:bg-zinc-700"
        aria-label="menos"
      >
        −
      </button>
      <div className="min-w-[4.5rem] text-center">
        <span className="text-lg font-semibold tabular-nums text-zinc-100">{shown}</span>
        {suffix && <span className="ml-1 text-xs text-zinc-500">{suffix}</span>}
      </div>
      <button
        type="button"
        onClick={() => onChange(round1(value + step))}
        className="press flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-800 text-xl font-bold text-zinc-300 active:bg-zinc-700"
        aria-label="más"
      >
        +
      </button>
    </div>
  );
}

const round1 = (v: number) => Math.round(v * 10) / 10;
