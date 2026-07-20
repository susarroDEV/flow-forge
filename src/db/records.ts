import { getDb } from "./client";
import type { Category } from "../types/models";
import { estimatedOneRepMax } from "../lib/oneRepMax";

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  category: Category;
  bestWeightKg: number;
  bestWeightReps: number;
  bestE1rm: number;
  achievedDate: string;
}

export async function getPersonalRecords(): Promise<PersonalRecord[]> {
  const db = await getDb();
  const rows = await db.select<
    { exercise_id: string; name: string; category: Category; weight_kg: number; reps: number; date: string }[]
  >(
    `SELECT s.exercise_id, e.name, e.category, s.weight_kg, s.reps, w.date
     FROM workout_sets s
     JOIN exercises e ON e.id = s.exercise_id
     JOIN workouts w ON w.id = s.workout_id
     WHERE s.completed = 1`
  );
  const byExercise = new Map<string, PersonalRecord>();
  for (const r of rows) {
    const e1rm = estimatedOneRepMax(r.weight_kg, r.reps);
    const current = byExercise.get(r.exercise_id);
    if (!current || e1rm > current.bestE1rm) {
      byExercise.set(r.exercise_id, {
        exerciseId: r.exercise_id,
        exerciseName: r.name,
        category: r.category,
        bestWeightKg: r.weight_kg,
        bestWeightReps: r.reps,
        bestE1rm: e1rm,
        achievedDate: r.date,
      });
    }
  }
  return [...byExercise.values()].sort((a, b) => b.achievedDate.localeCompare(a.achievedDate));
}

export async function getBestForExercise(
  exerciseId: string
): Promise<{ weightKg: number; reps: number; e1rm: number } | null> {
  const db = await getDb();
  const rows = await db.select<{ weight_kg: number; reps: number }[]>(
    "SELECT weight_kg, reps FROM workout_sets WHERE exercise_id = $1 AND completed = 1",
    [exerciseId]
  );
  if (rows.length === 0) return null;
  let best = {
    weightKg: rows[0].weight_kg,
    reps: rows[0].reps,
    e1rm: estimatedOneRepMax(rows[0].weight_kg, rows[0].reps),
  };
  for (const r of rows.slice(1)) {
    const e1rm = estimatedOneRepMax(r.weight_kg, r.reps);
    if (e1rm > best.e1rm) best = { weightKg: r.weight_kg, reps: r.reps, e1rm };
  }
  return best;
}

export interface ExerciseWithHistory {
  exerciseId: string;
  name: string;
  category: Category;
  setCount: number;
  lastDate: string;
}

export async function getExercisesWithHistory(): Promise<ExerciseWithHistory[]> {
  const db = await getDb();
  const rows = await db.select<
    { exercise_id: string; name: string; category: Category; set_count: number; last_date: string }[]
  >(
    `SELECT s.exercise_id, e.name, e.category, COUNT(*) AS set_count, MAX(w.date) AS last_date
     FROM workout_sets s
     JOIN exercises e ON e.id = s.exercise_id
     JOIN workouts w ON w.id = s.workout_id
     WHERE s.completed = 1
     GROUP BY s.exercise_id
     ORDER BY last_date DESC`
  );
  return rows.map((r) => ({
    exerciseId: r.exercise_id,
    name: r.name,
    category: r.category,
    setCount: r.set_count,
    lastDate: r.last_date,
  }));
}

export interface ExerciseHistoryPoint {
  date: string;
  maxWeightKg: number;
  maxE1rm: number;
}

export async function getWeightHistoryForExercise(exerciseId: string): Promise<ExerciseHistoryPoint[]> {
  const db = await getDb();
  const rows = await db.select<{ date: string; weight_kg: number; reps: number }[]>(
    `SELECT w.date, s.weight_kg, s.reps
     FROM workout_sets s
     JOIN workouts w ON w.id = s.workout_id
     WHERE s.exercise_id = $1 AND s.completed = 1
     ORDER BY w.date ASC`,
    [exerciseId]
  );
  const byDay = new Map<string, ExerciseHistoryPoint>();
  for (const r of rows) {
    const e1rm = estimatedOneRepMax(r.weight_kg, r.reps);
    const key = r.date.slice(0, 10);
    const existing = byDay.get(key);
    if (!existing) {
      byDay.set(key, { date: key, maxWeightKg: r.weight_kg, maxE1rm: e1rm });
    } else {
      existing.maxWeightKg = Math.max(existing.maxWeightKg, r.weight_kg);
      existing.maxE1rm = Math.max(existing.maxE1rm, e1rm);
    }
  }
  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export interface ExerciseSetEntry {
  workoutId: number;
  date: string;
  setNumber: number;
  weightKg: number;
  reps: number;
}

export async function getAllSetsForExercise(exerciseId: string): Promise<ExerciseSetEntry[]> {
  const db = await getDb();
  const rows = await db.select<
    { workout_id: number; date: string; set_number: number; weight_kg: number; reps: number }[]
  >(
    `SELECT s.workout_id, w.date, s.set_number, s.weight_kg, s.reps
     FROM workout_sets s
     JOIN workouts w ON w.id = s.workout_id
     WHERE s.exercise_id = $1 AND s.completed = 1
     ORDER BY w.date DESC, s.set_number DESC`,
    [exerciseId]
  );
  return rows.map((r) => ({
    workoutId: r.workout_id,
    date: r.date,
    setNumber: r.set_number,
    weightKg: r.weight_kg,
    reps: r.reps,
  }));
}

export async function getPRDates(): Promise<Set<string>> {
  const db = await getDb();
  const rows = await db.select<{ exercise_id: string; weight_kg: number; reps: number; date: string }[]>(
    `SELECT s.exercise_id, s.weight_kg, s.reps, w.date
     FROM workout_sets s
     JOIN workouts w ON w.id = s.workout_id
     WHERE s.completed = 1
     ORDER BY w.date ASC, s.id ASC`
  );
  const bestByExercise = new Map<string, number>();
  const prDates = new Set<string>();
  for (const r of rows) {
    const e1rm = estimatedOneRepMax(r.weight_kg, r.reps);
    const prevBest = bestByExercise.get(r.exercise_id) ?? -Infinity;
    if (e1rm > prevBest) {
      bestByExercise.set(r.exercise_id, e1rm);
      prDates.add(r.date.slice(0, 10));
    }
  }
  return prDates;
}

export interface WeeklyVolumePoint {
  weekStart: string;
  category: Category;
  volumeKg: number;
}

function startOfWeek(dateStr: string): string {
  const d = new Date(dateStr);
  const day = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

export async function getWeeklyVolumeByCategory(weeksBack = 8): Promise<WeeklyVolumePoint[]> {
  const db = await getDb();
  const rows = await db.select<{ date: string; category: Category; weight_kg: number; reps: number }[]>(
    `SELECT w.date, e.category, s.weight_kg, s.reps
     FROM workout_sets s
     JOIN workouts w ON w.id = s.workout_id
     JOIN exercises e ON e.id = s.exercise_id
     WHERE s.completed = 1`
  );
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - weeksBack * 7);

  const byKey = new Map<string, WeeklyVolumePoint>();
  for (const r of rows) {
    if (new Date(r.date) < cutoff) continue;
    const weekStart = startOfWeek(r.date);
    const key = `${weekStart}__${r.category}`;
    const vol = r.weight_kg * r.reps;
    const existing = byKey.get(key);
    if (existing) existing.volumeKg += vol;
    else byKey.set(key, { weekStart, category: r.category, volumeKg: vol });
  }
  return [...byKey.values()].sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}
