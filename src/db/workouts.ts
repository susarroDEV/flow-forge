import { getDb } from "./client";
import type { Category, Muscle, Workout, WorkoutSummary } from "../types/models";
import { nowIso } from "../lib/dates";

export async function createWorkout(
  type: Category | null,
  opts?: { routineId?: number; name?: string; date?: string }
): Promise<number> {
  const db = await getDb();
  const res = await db.execute(
    "INSERT INTO workouts (date, type, routine_id, name) VALUES ($1, $2, $3, $4)",
    [opts?.date ?? nowIso(), type, opts?.routineId ?? null, opts?.name ?? null]
  );
  return res.lastInsertId as number;
}

export async function updateWorkoutDate(id: number, dateIso: string): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE workouts SET date = $1 WHERE id = $2", [dateIso, id]);
}

export async function insertSet(input: {
  workoutId: number;
  exerciseId: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  rpe?: number | null;
}): Promise<number> {
  const db = await getDb();
  const res = await db.execute(
    `INSERT INTO workout_sets (workout_id, exercise_id, set_number, reps, weight_kg, rpe, completed)
     VALUES ($1, $2, $3, $4, $5, $6, 1)`,
    [input.workoutId, input.exerciseId, input.setNumber, input.reps, input.weightKg, input.rpe ?? null]
  );
  return res.lastInsertId as number;
}

export async function updateSet(setId: number, weightKg: number, reps: number): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE workout_sets SET weight_kg = $1, reps = $2 WHERE id = $3", [
    weightKg,
    reps,
    setId,
  ]);
}

export async function updateSetRpe(setId: number, rpe: number | null): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE workout_sets SET rpe = $1 WHERE id = $2", [rpe, setId]);
}

export async function deleteSet(setId: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM workout_sets WHERE id = $1", [setId]);
}

export async function finishWorkout(id: number, durationMin: number): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE workouts SET duration_min = $1 WHERE id = $2", [durationMin, id]);
}

export async function deleteWorkout(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM workouts WHERE id = $1", [id]);
}

export async function getHistory(): Promise<WorkoutSummary[]> {
  const db = await getDb();
  const rows = await db.select<
    {
      id: number;
      date: string;
      type: Category | null;
      name: string | null;
      duration_min: number | null;
      exercise_count: number;
      set_count: number;
      total_volume: number | null;
    }[]
  >(
    `SELECT w.id, w.date, w.type, w.name, w.duration_min,
            COUNT(DISTINCT s.exercise_id) AS exercise_count,
            COUNT(s.id)                   AS set_count,
            SUM(s.weight_kg * s.reps)     AS total_volume
     FROM workouts w
     LEFT JOIN workout_sets s ON s.workout_id = w.id
     GROUP BY w.id
     ORDER BY w.date DESC`
  );
  return rows.map((r) => ({
    id: r.id,
    date: r.date,
    type: r.type,
    name: r.name,
    durationMin: r.duration_min,
    exerciseCount: r.exercise_count,
    setCount: r.set_count,
    totalVolumeKg: r.total_volume ?? 0,
  }));
}

export async function getDetail(id: number): Promise<Workout | null> {
  const db = await getDb();
  const workouts = await db.select<
    {
      id: number;
      date: string;
      type: Category | null;
      name: string | null;
      routine_id: number | null;
      duration_min: number | null;
      notes: string | null;
    }[]
  >("SELECT * FROM workouts WHERE id = $1", [id]);
  if (workouts.length === 0) return null;
  const w = workouts[0];

  const setRows = await db.select<
    {
      id: number;
      exercise_id: string;
      set_number: number;
      reps: number;
      weight_kg: number;
      rpe: number | null;
      completed: number;
      name: string;
      description: string | null;
      category: Category;
      is_custom: number;
      notes: string | null;
    }[]
  >(
    `SELECT s.id, s.exercise_id, s.set_number, s.reps, s.weight_kg, s.rpe, s.completed,
            e.name, e.description, e.category, e.is_custom, e.notes
     FROM workout_sets s
     JOIN exercises e ON e.id = s.exercise_id
     WHERE s.workout_id = $1
     ORDER BY s.id`,
    [id]
  );

  const byExercise = new Map<string, Workout["exercises"][number]>();
  for (const row of setRows) {
    let entry = byExercise.get(row.exercise_id);
    if (!entry) {
      entry = {
        exercise: {
          id: row.exercise_id,
          name: row.name,
          description: row.description,
          category: row.category,
          is_custom: row.is_custom as 0 | 1,
          notes: row.notes,
          muscles: [],
        },
        sets: [],
      };
      byExercise.set(row.exercise_id, entry);
    }
    entry.sets.push({
      id: row.id,
      setNumber: row.set_number,
      weightKg: row.weight_kg,
      reps: row.reps,
      rpe: row.rpe,
      completed: row.completed === 1,
    });
  }

  return {
    id: w.id,
    date: w.date,
    type: w.type,
    name: w.name,
    routineId: w.routine_id,
    durationMin: w.duration_min,
    notes: w.notes,
    exercises: [...byExercise.values()],
  };
}

export async function getLastSetsForExercise(
  exerciseId: string,
  excludeWorkoutId?: number
): Promise<{ setNumber: number; weightKg: number; reps: number }[]> {
  const db = await getDb();
  const rows = await db.select<{ set_number: number; weight_kg: number; reps: number }[]>(
    `SELECT s.set_number, s.weight_kg, s.reps
     FROM workout_sets s
     WHERE s.exercise_id = $1
       AND s.workout_id = (
         SELECT s2.workout_id FROM workout_sets s2
         JOIN workouts w ON w.id = s2.workout_id
         WHERE s2.exercise_id = $1 AND s2.workout_id != $2
         ORDER BY w.date DESC LIMIT 1
       )
     ORDER BY s.set_number`,
    [exerciseId, excludeWorkoutId ?? -1]
  );
  return rows.map((r) => ({ setNumber: r.set_number, weightKg: r.weight_kg, reps: r.reps }));
}

export async function getRecentSetsForExercise(
  exerciseId: string,
  excludeWorkoutId?: number,
  limit = 3
): Promise<{ weightKg: number; reps: number; rpe: number | null }[]> {
  const db = await getDb();
  const rows = await db.select<{ weight_kg: number; reps: number; rpe: number | null }[]>(
    `SELECT s.weight_kg, s.reps, s.rpe
     FROM workout_sets s
     JOIN workouts w ON w.id = s.workout_id
     WHERE s.exercise_id = $1 AND s.workout_id != $2 AND s.completed = 1
     ORDER BY w.date DESC, s.id DESC
     LIMIT $3`,
    [exerciseId, excludeWorkoutId ?? -1, limit]
  );
  return rows.map((r) => ({ weightKg: r.weight_kg, reps: r.reps, rpe: r.rpe }));
}

export async function getLastWorkoutSummary(): Promise<WorkoutSummary | null> {
  const all = await getHistory();
  return all.find((w) => w.durationMin != null) ?? all[0] ?? null;
}

export async function getMusclesForWorkout(id: number): Promise<Muscle[]> {
  const db = await getDb();
  const rows = await db.select<{ muscle: Muscle }[]>(
    `SELECT DISTINCT em.muscle
     FROM workout_sets s JOIN exercise_muscles em ON em.exercise_id = s.exercise_id
     WHERE s.workout_id = $1`,
    [id]
  );
  return rows.map((r) => r.muscle);
}
