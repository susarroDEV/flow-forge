import { useEffect } from "react";
import { useActiveWorkout } from "../store/activeWorkout";

export function PRToast() {
  const { prToast, clearPrToast } = useActiveWorkout();

  useEffect(() => {
    if (prToast == null) return;
    const id = setTimeout(clearPrToast, 2800);
    return () => clearTimeout(id);
  }, [prToast, clearPrToast]);

  if (prToast == null) return null;

  return (
    <div className="anim-slide-up fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-40 mx-auto max-w-md px-4">
      <div className="flex items-center gap-3 rounded-2xl bg-orange-600/95 px-4 py-3 shadow-lg shadow-black/40 ring-1 ring-orange-400/60">
        <span className="text-2xl">🔥</span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-white">¡Nuevo récord!</p>
          <p className="truncate text-xs text-orange-100">
            {prToast.exerciseName} · {prToast.message}
          </p>
        </div>
      </div>
    </div>
  );
}
