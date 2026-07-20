import { useEffect, useState } from "react";
import { useRestTimer } from "../store/restTimer";
import { notify } from "../lib/notify";
import { formatElapsed } from "../lib/dates";

export function RestDurationButton() {
  const { endsAt, durationSec, cycleDuration } = useRestTimer();
  if (endsAt != null) return null;
  return (
    <button
      onClick={cycleDuration}
      className="rounded-xl bg-zinc-800 px-3 py-2 text-sm font-medium tabular-nums text-zinc-300 active:bg-zinc-700"
    >
      ⏱ {durationSec}s
    </button>
  );
}

export function RestTimerOverlay() {
  const { endsAt, stop, addSeconds } = useRestTimer();
  const [, force] = useState(0);

  useEffect(() => {
    if (endsAt == null) return;
    const id = setInterval(() => {
      if (Date.now() >= endsAt) {
        void notify("Descanso terminado", "A por la siguiente serie");
        stop();
      } else {
        force((n) => n + 1);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, stop]);

  if (endsAt == null) return null;
  const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
  const ending = remaining <= 5;

  return (
    <div className="anim-slide-up fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+7.6rem)] z-10 mx-auto max-w-md px-4">
      <div
        className={`flex items-center justify-between rounded-2xl px-4 py-2.5 shadow-lg shadow-black/40 ring-1 transition-colors duration-500 ${
          ending ? "bg-orange-600/20 ring-orange-500/60" : "bg-teal-950/95 ring-teal-800/60"
        }`}
      >
        <div className="flex items-baseline gap-2">
          <span
            className={`text-xs font-semibold uppercase tracking-wide ${
              ending ? "text-amber-400" : "text-teal-500"
            }`}
          >
            Descanso
          </span>
          <span
            className={`text-xl font-bold tabular-nums transition-colors ${
              ending ? "animate-pulse text-amber-400" : "text-teal-300"
            }`}
          >
            {formatElapsed(remaining)}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => addSeconds(30)}
            className="press rounded-xl bg-teal-900 px-3 py-2 text-sm font-semibold text-teal-200 active:bg-teal-800"
          >
            +30s
          </button>
          <button
            onClick={stop}
            className="press rounded-xl px-3 py-2 text-sm font-medium text-teal-500 active:bg-teal-900"
          >
            Saltar
          </button>
        </div>
      </div>
    </div>
  );
}
