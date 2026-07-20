import { create } from "zustand"

export type Screen =
  | "home"
  | "workout"
  | "history"
  | "workoutDetail"
  | "routines"
  | "routineEdit"
  | "exercises"

interface NavigationState {
  screen: Screen
  workoutId: number | null
  routineId: number | null
  navigate: (screen: Screen, params?: { workoutId?: number; routineId?: number }) => void
}

export const useNavigation = create<NavigationState>((set) => ({
  screen: "home",
  workoutId: null,
  routineId: null,
  navigate: (screen, params) =>
    set({
      screen,
      workoutId: params?.workoutId ?? null,
      routineId: params?.routineId ?? null,
    }),
}))
