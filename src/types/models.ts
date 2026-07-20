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
  date: string;
  type: Category | null;
  name: string | null;
  routineId: number | null;
  durationMin: number | null;
  notes: string | null;
  exercises: WorkoutExercise[];
}

export interface WorkoutSummary {
  id: number;
  date: string;
  type: Category | null;
  name: string | null;
  durationMin: number | null;
  exerciseCount: number;
  setCount: number;
  totalVolumeKg: number;
}

export const CATEGORIES: Category[] = ["push", "pull", "legs", "core", "full"];

export const CATEGORY_LABELS: Record<Category, string> = {
  push: "Push",
  pull: "Pull",
  legs: "Pierna",
  core: "Core",
  full: "Full body",
};

export const MUSCLE_LABELS: Record<Muscle, string> = {
  quadriceps: "Cuádriceps",
  glutes: "Glúteo",
  hamstrings: "Isquios",
  calves: "Gemelo",
  adductors: "Aductores",
  lats: "Dorsal",
  middle_back: "Espalda media",
  upper_back: "Espalda alta",
  lower_back: "Lumbar",
  traps: "Trapecio",
  chest: "Pecho",
  upper_chest: "Pecho superior",
  shoulders: "Hombro",
  front_delts: "Deltoide anterior",
  lateral_delts: "Deltoide lateral",
  rear_delts: "Deltoide posterior",
  biceps: "Bíceps",
  triceps: "Tríceps",
  forearms: "Antebrazo",
  abs: "Abdomen",
  obliques: "Oblicuos",
};

export const MUSCLES: Muscle[] = Object.keys(MUSCLE_LABELS) as Muscle[];
