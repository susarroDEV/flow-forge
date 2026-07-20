export function estimatedOneRepMax(weightKg: number, reps: number): number {
  if (reps <= 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

export function formatOneRepMax(weightKg: number, reps: number): string {
  const e1rm = estimatedOneRepMax(weightKg, reps);
  return `${Math.round(e1rm * 10) / 10} kg`;
}
