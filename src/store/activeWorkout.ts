import { create } from "zustand";
import type { Category, Exercise } from "../types/models";
import type { RoutineDetail } from "../db/routines";
import * as workoutsRepo from "../db/workouts";
import * as recordsRepo from "../db/records";
import { minutesSince, formatWeight } from "../lib/dates";
import { suggestNext, type Suggestion } from "../lib/suggestion";
import { estimatedOneRepMax } from "../lib/oneRepMax";
import { useRestTimer } from "./restTimer";
import { ensureNotificationPermission } from "../lib/notify";

export interface ActiveSet {
  key: string;
  dbId: number | null;
  weightKg: number;
  reps: number;
  rpe: number | null;
  completed: boolean;
  isPR: boolean;
}

export interface ActiveExercise {
  exercise: Exercise;
  sets: ActiveSet[];
  lastSession: { setNumber: number; weightKg: number; reps: number }[];
  suggestion: Suggestion | null;
}

export interface PRToast {
  exerciseName: string;
  message: string;
}

interface ActiveWorkoutState {
  workoutId: number | null;
  startedAt: string | null;
  type: Category | null;
  name: string | null;
  exercises: ActiveExercise[];
  prToast: PRToast | null;

  start: (type: Category | null, dateIso?: string) => Promise<void>;
  startFromRoutine: (routine: RoutineDetail, dateIso?: string) => Promise<void>;
  addExercise: (exercise: Exercise) => Promise<void>;
  removeExercise: (exerciseId: string) => Promise<void>;
  addSet: (exerciseId: string) => void;
  applySuggestion: (exerciseId: string) => void;
  updateSet: (exerciseId: string, key: string, patch: { weightKg?: number; reps?: number }) => Promise<void>;
  setRpe: (exerciseId: string, key: string, rpe: number | null) => Promise<void>;
  toggleSet: (exerciseId: string, key: string) => Promise<void>;
  removeSet: (exerciseId: string, key: string) => Promise<void>;
  finish: () => Promise<number | null>;
  discard: () => Promise<void>;
  clearPrToast: () => void;
}

const DEFAULT_WEIGHT = 20;
const DEFAULT_REPS = 10;

const newKey = () => crypto.randomUUID();

export const useActiveWorkout = create<ActiveWorkoutState>((set, get) => ({
  workoutId: null,
  startedAt: null,
  type: null,
  name: null,
  exercises: [],
  prToast: null,

  start: async (type, dateIso) => {
    if (get().workoutId != null) return;
    const workoutId = await workoutsRepo.createWorkout(type, { date: dateIso });
    set({ workoutId, startedAt: new Date().toISOString(), type, name: null, exercises: [] });
    void ensureNotificationPermission();
  },

  startFromRoutine: async (routine, dateIso) => {
    if (get().workoutId != null) return;
    const workoutId = await workoutsRepo.createWorkout(null, {
      routineId: routine.id,
      name: routine.name,
      date: dateIso,
    });
    const exercises: ActiveExercise[] = [];
    for (const re of routine.exercises) {
      const lastSession = await workoutsRepo.getLastSetsForExercise(re.exercise.id, workoutId);
      const recent = await workoutsRepo.getRecentSetsForExercise(re.exercise.id, workoutId);
      const suggestion = suggestNext(recent);
      const count = Math.max(1, re.targetSets);
      const sets: ActiveSet[] = Array.from({ length: count }, (_, i) => ({
        key: newKey(),
        dbId: null,
        weightKg:
          suggestion?.weightKg ?? lastSession[i]?.weightKg ?? lastSession[0]?.weightKg ?? DEFAULT_WEIGHT,
        reps: suggestion?.reps ?? lastSession[i]?.reps ?? re.targetReps ?? DEFAULT_REPS,
        rpe: null,
        completed: false,
        isPR: false,
      }));
      exercises.push({ exercise: re.exercise, sets, lastSession, suggestion });
    }
    set({
      workoutId,
      startedAt: new Date().toISOString(),
      type: null,
      name: routine.name,
      exercises,
    });
    void ensureNotificationPermission();
  },

  addExercise: async (exercise) => {
    const { exercises, workoutId } = get();
    if (exercises.some((e) => e.exercise.id === exercise.id)) return;
    const lastSession = await workoutsRepo.getLastSetsForExercise(
      exercise.id,
      workoutId ?? undefined
    );
    const recent = await workoutsRepo.getRecentSetsForExercise(exercise.id, workoutId ?? undefined);
    const suggestion = suggestNext(recent);
    const first: ActiveSet = {
      key: newKey(),
      dbId: null,
      weightKg: suggestion?.weightKg ?? lastSession[0]?.weightKg ?? DEFAULT_WEIGHT,
      reps: suggestion?.reps ?? lastSession[0]?.reps ?? DEFAULT_REPS,
      rpe: null,
      completed: false,
      isPR: false,
    };
    set({ exercises: [...exercises, { exercise, sets: [first], lastSession, suggestion }] });
  },

  removeExercise: async (exerciseId) => {
    const entry = get().exercises.find((e) => e.exercise.id === exerciseId);
    if (!entry) return;
    for (const s of entry.sets) {
      if (s.dbId != null) await workoutsRepo.deleteSet(s.dbId);
    }
    set({ exercises: get().exercises.filter((e) => e.exercise.id !== exerciseId) });
  },

  addSet: (exerciseId) => {
    set({
      exercises: get().exercises.map((e) => {
        if (e.exercise.id !== exerciseId) return e;
        const last = e.sets[e.sets.length - 1];
        const next: ActiveSet = {
          key: newKey(),
          dbId: null,
          weightKg: last?.weightKg ?? DEFAULT_WEIGHT,
          reps: last?.reps ?? DEFAULT_REPS,
          rpe: null,
          completed: false,
          isPR: false,
        };
        return { ...e, sets: [...e.sets, next] };
      }),
    });
  },

  applySuggestion: (exerciseId) => {
    const entry = get().exercises.find((e) => e.exercise.id === exerciseId);
    if (!entry?.suggestion) return;
    const target = entry.sets.find((s) => !s.completed);
    if (!target) return;
    patchSet(set, get, exerciseId, target.key, {
      weightKg: entry.suggestion.weightKg,
      reps: entry.suggestion.reps,
    });
  },

  updateSet: async (exerciseId, key, patch) => {
    const entry = get().exercises.find((e) => e.exercise.id === exerciseId);
    const current = entry?.sets.find((s) => s.key === key);
    if (!current) return;
    const updated: ActiveSet = { ...current, ...patch };
    patchSet(set, get, exerciseId, key, updated);
    if (updated.completed && updated.dbId != null) {
      await workoutsRepo.updateSet(updated.dbId, updated.weightKg, updated.reps);
    }
  },

  setRpe: async (exerciseId, key, rpe) => {
    const entry = get().exercises.find((e) => e.exercise.id === exerciseId);
    const current = entry?.sets.find((s) => s.key === key);
    if (!current) return;
    patchSet(set, get, exerciseId, key, { rpe });
    if (current.dbId != null) {
      await workoutsRepo.updateSetRpe(current.dbId, rpe);
    }
  },

  toggleSet: async (exerciseId, key) => {
    const { workoutId, exercises } = get();
    if (workoutId == null) return;
    const entry = exercises.find((e) => e.exercise.id === exerciseId);
    const target = entry?.sets.find((s) => s.key === key);
    if (!entry || !target) return;

    if (!target.completed) {
      const setNumber = entry.sets.filter((s) => s.completed).length + 1;
      const prevBest = await recordsRepo.getBestForExercise(exerciseId);
      const newE1rm = estimatedOneRepMax(target.weightKg, target.reps);
      const isPR = prevBest == null || newE1rm > prevBest.e1rm;

      const dbId = await workoutsRepo.insertSet({
        workoutId,
        exerciseId,
        setNumber,
        weightKg: target.weightKg,
        reps: target.reps,
        rpe: target.rpe,
      });
      patchSet(set, get, exerciseId, key, { completed: true, dbId, isPR });
      useRestTimer.getState().start();

      if (isPR) {
        set({
          prToast: {
            exerciseName: entry.exercise.name,
            message: `${formatWeight(target.weightKg)} kg × ${target.reps}`,
          },
        });
      }
    } else {
      if (target.dbId != null) await workoutsRepo.deleteSet(target.dbId);
      patchSet(set, get, exerciseId, key, { completed: false, dbId: null, isPR: false });
    }
  },

  removeSet: async (exerciseId, key) => {
    const entry = get().exercises.find((e) => e.exercise.id === exerciseId);
    const target = entry?.sets.find((s) => s.key === key);
    if (target?.dbId != null) await workoutsRepo.deleteSet(target.dbId);
    set({
      exercises: get().exercises.map((e) =>
        e.exercise.id === exerciseId ? { ...e, sets: e.sets.filter((s) => s.key !== key) } : e
      ),
    });
  },

  finish: async () => {
    const { workoutId, startedAt, exercises } = get();
    if (workoutId == null || startedAt == null) return null;
    useRestTimer.getState().stop();
    const hasSets = exercises.some((e) => e.sets.some((s) => s.completed));
    if (!hasSets) {
      await workoutsRepo.deleteWorkout(workoutId);
      set({ workoutId: null, startedAt: null, type: null, name: null, exercises: [], prToast: null });
      return null;
    }
    await workoutsRepo.finishWorkout(workoutId, Math.max(1, minutesSince(startedAt)));
    set({ workoutId: null, startedAt: null, type: null, name: null, exercises: [], prToast: null });
    return workoutId;
  },

  discard: async () => {
    const { workoutId } = get();
    useRestTimer.getState().stop();
    if (workoutId != null) await workoutsRepo.deleteWorkout(workoutId);
    set({ workoutId: null, startedAt: null, type: null, name: null, exercises: [], prToast: null });
  },

  clearPrToast: () => set({ prToast: null }),
}));

type SetFn = (partial: Partial<ActiveWorkoutState>) => void;
type GetFn = () => ActiveWorkoutState;

function patchSet(
  set: SetFn,
  get: GetFn,
  exerciseId: string,
  key: string,
  patch: Partial<ActiveSet>
) {
  set({
    exercises: get().exercises.map((e) =>
      e.exercise.id === exerciseId
        ? { ...e, sets: e.sets.map((s) => (s.key === key ? { ...s, ...patch } : s)) }
        : e
    ),
  });
}
