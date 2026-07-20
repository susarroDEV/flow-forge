import { create } from "zustand"

export type Screen =
  | "home"
  | "workout"
  | "history"
  | "workoutDetail"
  | "routines"
  | "routineEdit"
  | "exercises"
  | "exerciseHistory"
  | "stats"

interface NavigationState {
  screen: Screen
  workoutId: number | null
  routineId: number | null
  exerciseId: string | null
  navigate: (
    screen: Screen,
    params?: { workoutId?: number; routineId?: number; exerciseId?: string }
  ) => void
}

export const useNavigation = create<NavigationState>((set) => ({
  screen: "home",
  workoutId: null,
  routineId: null,
  exerciseId: null,
  navigate: (screen, params) =>
    set({
      screen,
      workoutId: params?.workoutId ?? null,
      routineId: params?.routineId ?? null,
      exerciseId: params?.exerciseId ?? null,
    }),
}))
