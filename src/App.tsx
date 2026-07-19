import { useEffect, useState } from "react";
import { getAll } from "./db/exercises";
import type { Exercise } from "./types/models";
import "./App.css"

function App() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAll().then(setExercises).catch((e) => setError(String(e)));
  }, []);

  return (
    <div className="min-h-screen bg-zinc-900 p-4 text-zinc-100">
      <h1 className="mb-4 text-2xl font-bold text-emerald-400">
        FlowForge 🏋️ — {exercises.length} ejercicios
      </h1>
      {error && <p className="text-red-400">{error}</p>}
      <ul className="space-y-1">
        {exercises.map((ex) => (
          <li key={ex.id} className="flex justify-between rounded bg-zinc-800 px-3 py-2">
            <span>{ex.name}</span>
            <span className="text-sm text-zinc-400">{ex.category}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;