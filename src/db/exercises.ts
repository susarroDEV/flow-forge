import { getDb } from "./client";
import type { Exercise, Muscle } from "../types/models";

type ExerciseRow = Omit<Exercise, "muscles">;

export async function getAll(): Promise<Exercise[]> {
  const db = await getDb();
  const rows = await db.select<ExerciseRow[]>(
    "SELECT * FROM exercises ORDER BY category, name"
  );
  const muscles = await db.select<{ exercise_id: string; muscle: Muscle }[]>(
    "SELECT exercise_id, muscle FROM exercise_muscles"
  );
  const byExercise = new Map<string, Muscle[]>();
  for (const m of muscles) {
    const list = byExercise.get(m.exercise_id) ?? [];
    list.push(m.muscle);
    byExercise.set(m.exercise_id, list);
  }
  return rows.map((row) => ({ ...row, muscles: byExercise.get(row.id) ?? [] }));
}
