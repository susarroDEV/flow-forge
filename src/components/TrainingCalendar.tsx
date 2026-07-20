import { useMemo, useState } from "react";

const WEEKDAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];

export function TrainingCalendar({
  workoutDates,
  prDates,
  onSelectDate,
}: {
  workoutDates: Set<string>;
  prDates: Set<string>;
  onSelectDate?: (date: string) => void;
}) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const days = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
    return cells;
  }, [cursor]);

  const monthLabel = cursor.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
  const todayKey = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  return (
    <div className="rounded-2xl bg-zinc-900 p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="press flex h-8 w-8 items-center justify-center rounded-lg text-lg text-zinc-400 active:bg-zinc-800"
          aria-label="Mes anterior"
        >
          ‹
        </button>
        <span className="text-sm font-semibold capitalize text-zinc-200">{monthLabel}</span>
        <button
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="press flex h-8 w-8 items-center justify-center rounded-lg text-lg text-zinc-400 active:bg-zinc-800"
          aria-label="Mes siguiente"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-zinc-600">
        {WEEKDAY_LABELS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((key, i) => {
          if (key == null) return <div key={`empty-${i}`} />;
          const trained = workoutDates.has(key);
          const isPR = prDates.has(key);
          const isToday = key === todayKey;
          const dayNum = Number(key.slice(8, 10));
          return (
            <button
              key={key}
              onClick={() => trained && onSelectDate?.(key)}
              disabled={!trained}
              className={`press flex aspect-square flex-col items-center justify-center rounded-lg text-xs ${
                isPR
                  ? "bg-orange-600/25 font-bold text-amber-300"
                  : trained
                    ? "bg-teal-600/20 font-semibold text-teal-300"
                    : "text-zinc-600"
              } ${isToday ? "ring-1 ring-zinc-500" : ""}`}
            >
              {dayNum}
              {isPR && <span className="text-[8px] leading-none">🔥</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
