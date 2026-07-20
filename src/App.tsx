import { useNavigation } from "./store/navigation";
import { TabBar } from "./components/TabBar";
import { Home } from "./screens/Home";
import { ActiveWorkout } from "./screens/ActiveWorkout";
import { History } from "./screens/History";
import { WorkoutDetail } from "./screens/WorkoutDetail";
import { Routines } from "./screens/Routines";
import { RoutineEdit } from "./screens/RoutineEdit";
import { Exercises } from "./screens/Exercises";
import { ExerciseHistory } from "./screens/ExerciseHistory";
import { Stats } from "./screens/Stats";
import "./App.css";

function App() {
  const screen = useNavigation((s) => s.screen);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div key={screen} className="anim-fade-in">
        {screen === "home" && <Home />}
        {screen === "workout" && <ActiveWorkout />}
        {screen === "history" && <History />}
        {screen === "workoutDetail" && <WorkoutDetail />}
        {screen === "routines" && <Routines />}
        {screen === "routineEdit" && <RoutineEdit />}
        {screen === "exercises" && <Exercises />}
        {screen === "exerciseHistory" && <ExerciseHistory />}
        {screen === "stats" && <Stats />}
      </div>
      <TabBar />
    </div>
  );
}

export default App;
