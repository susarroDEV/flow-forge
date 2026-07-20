export interface Suggestion {
  weightKg: number;
  reps: number;
}

const WEIGHT_INCREMENT = 2.5;
const REPS_LOW = 8;
const REPS_HIGH = 12;

export function suggestNext(recent: { weightKg: number; reps: number }[]): Suggestion | null {
  if (recent.length === 0) return null;

  const weight = recent[0].weightKg;
  const atWeight = recent.filter((r) => r.weightKg === weight);
  const minReps = Math.min(...atWeight.map((r) => r.reps));

  if (recent.length >= 3 && atWeight.length === recent.length && minReps >= REPS_HIGH) {
    return { weightKg: weight + WEIGHT_INCREMENT, reps: REPS_LOW };
  }

  if (minReps >= REPS_HIGH) {
    return { weightKg: weight, reps: REPS_HIGH };
  }

  return { weightKg: weight, reps: Math.min(minReps + 1, REPS_HIGH) };
}
