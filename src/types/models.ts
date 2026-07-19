export type Category = "push" | "pull" | "legs" | "core" | "full";

export type Muscle =
  | "quadriceps" | "glutes" | "hamstrings" | "calves" | "adductors"
  | "lats" | "middle_back" | "upper_back" | "lower_back" | "traps"
  | "chest" | "upper_chest"
  | "shoulders" | "front_delts" | "lateral_delts" | "rear_delts"
  | "biceps" | "triceps" | "forearms"
  | "abs" | "obliques";

export interface Exercise {
  id: string;
  name: string;
  description: string | null;
  category: Category;
  is_custom: 0 | 1;
  notes: string | null;
  muscles: Muscle[];
}

export interface WorkoutSet {
  id: number;
  setNumber: number;
  weightKg: number;
  reps: number;
  rpe: number | null;
  completed: boolean;
}

export interface WorkoutExercise {
  exercise: Exercise;
  sets: WorkoutSet[];
}

export interface Workout {
  id: number;
  date: string;               // ISO 8601
  type: Category | null;
  name: string | null;
  routineId: number | null;
  durationMin: number | null;
  notes: string | null;
  exercises: WorkoutExercise[];
}