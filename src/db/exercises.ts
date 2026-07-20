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

export async function create(input: {
  name: string;
  category: Exercise["category"];
  muscles: Muscle[];
  description?: string;
}): Promise<Exercise> {
  const db = await getDb();
  const id = `custom-${crypto.randomUUID()}`;
  await db.execute(
    "INSERT INTO exercises (id, name, description, category, is_custom) VALUES ($1, $2, $3, $4, 1)",
    [id, input.name.trim(), input.description?.trim() || null, input.category]
  );
  for (const muscle of input.muscles) {
    await db.execute(
      "INSERT INTO exercise_muscles (exercise_id, muscle) VALUES ($1, $2)",
      [id, muscle]
    );
  }
  return {
    id,
    name: input.name.trim(),
    description: input.description?.trim() || null,
    category: input.category,
    is_custom: 1,
    notes: null,
    muscles: input.muscles,
  };
}

export async function remove(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM exercises WHERE id = $1 AND is_custom = 1", [id]);
}
