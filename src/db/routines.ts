import { getDb } from "./client";
import type { Category, Exercise, Muscle } from "../types/models";

export interface RoutineSummary {
  id: number;
  name: string;
  exerciseCount: number;
}

export interface RoutineExercise {
  exercise: Exercise;
  targetSets: number;
  targetReps: number;
}

export interface RoutineDetail {
  id: number;
  name: string;
  exercises: RoutineExercise[];
}

export async function getAll(): Promise<RoutineSummary[]> {
  const db = await getDb();
  const rows = await db.select<{ id: number; name: string; exercise_count: number }[]>(
    `SELECT r.id, r.name, COUNT(re.id) AS exercise_count
     FROM routines r
     LEFT JOIN routine_exercises re ON re.routine_id = r.id
     GROUP BY r.id
     ORDER BY r.position, r.id`
  );
  return rows.map((r) => ({ id: r.id, name: r.name, exerciseCount: r.exercise_count }));
}

export async function getDetail(id: number): Promise<RoutineDetail | null> {
  const db = await getDb();
  const routines = await db.select<{ id: number; name: string }[]>(
    "SELECT id, name FROM routines WHERE id = $1",
    [id]
  );
  if (routines.length === 0) return null;

  const rows = await db.select<
    {
      exercise_id: string;
      target_sets: number | null;
      target_reps: number | null;
      name: string;
      description: string | null;
      category: Category;
      is_custom: number;
      notes: string | null;
    }[]
  >(
    `SELECT re.exercise_id, re.target_sets, re.target_reps,
            e.name, e.description, e.category, e.is_custom, e.notes
     FROM routine_exercises re
     JOIN exercises e ON e.id = re.exercise_id
     WHERE re.routine_id = $1
     ORDER BY re.position, re.id`,
    [id]
  );

  const muscleRows = await db.select<{ exercise_id: string; muscle: Muscle }[]>(
    `SELECT DISTINCT em.exercise_id, em.muscle
     FROM exercise_muscles em
     JOIN routine_exercises re ON re.exercise_id = em.exercise_id
     WHERE re.routine_id = $1`,
    [id]
  );
  const musclesByExercise = new Map<string, Muscle[]>();
  for (const m of muscleRows) {
    const list = musclesByExercise.get(m.exercise_id) ?? [];
    list.push(m.muscle);
    musclesByExercise.set(m.exercise_id, list);
  }

  return {
    id: routines[0].id,
    name: routines[0].name,
    exercises: rows.map((r) => ({
      exercise: {
        id: r.exercise_id,
        name: r.name,
        description: r.description,
        category: r.category,
        is_custom: r.is_custom as 0 | 1,
        notes: r.notes,
        muscles: musclesByExercise.get(r.exercise_id) ?? [],
      },
      targetSets: r.target_sets ?? 3,
      targetReps: r.target_reps ?? 10,
    })),
  };
}

export async function save(input: {
  id?: number;
  name: string;
  exercises: { exerciseId: string; targetSets: number; targetReps: number }[];
}): Promise<number> {
  const db = await getDb();
  let id = input.id;
  if (id == null) {
    const res = await db.execute(
      "INSERT INTO routines (name, position) VALUES ($1, (SELECT COALESCE(MAX(position), 0) + 1 FROM routines))",
      [input.name.trim()]
    );
    id = res.lastInsertId as number;
  } else {
    await db.execute("UPDATE routines SET name = $1 WHERE id = $2", [input.name.trim(), id]);
    await db.execute("DELETE FROM routine_exercises WHERE routine_id = $1", [id]);
  }
  for (let i = 0; i < input.exercises.length; i++) {
    const e = input.exercises[i];
    await db.execute(
      `INSERT INTO routine_exercises (routine_id, exercise_id, position, target_sets, target_reps)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, e.exerciseId, i + 1, e.targetSets, e.targetReps]
    );
  }
  return id;
}

export async function remove(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM routines WHERE id = $1", [id]);
}
