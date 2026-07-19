-- FlowForge — migración 001: esquema inicial
-- ids de ejercicio: TEXT (slug para precargados, uuid para custom)

CREATE TABLE exercises (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    description  TEXT,
    category     TEXT NOT NULL CHECK (category IN ('push','pull','legs','core','full')),
    is_custom    INTEGER NOT NULL DEFAULT 0,
    notes        TEXT
);

-- Tabla puente: músculos trabajados por cada ejercicio.
-- El catálogo de valores válidos vive en TS (types/models.ts) y el
-- mapeo músculo -> grupo (para stats de Fase 3) en lib/muscles.ts.
CREATE TABLE exercise_muscles (
    exercise_id  TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    muscle       TEXT NOT NULL,
    PRIMARY KEY (exercise_id, muscle)
);

CREATE TABLE routines (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT NOT NULL,
    position  INTEGER
);

CREATE TABLE routine_exercises (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    routine_id   INTEGER NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
    exercise_id  TEXT NOT NULL REFERENCES exercises(id),
    position     INTEGER,
    target_sets  INTEGER,
    target_reps  INTEGER
);

CREATE TABLE workouts (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    date          TEXT NOT NULL,               -- ISO 8601
    routine_id    INTEGER REFERENCES routines(id) ON DELETE SET NULL,
    name          TEXT,
    duration_min  INTEGER,
    notes         TEXT
);

CREATE TABLE workout_sets (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    workout_id   INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id  TEXT NOT NULL REFERENCES exercises(id),
    set_number   INTEGER NOT NULL,
    reps         INTEGER NOT NULL,
    weight_kg    REAL NOT NULL,
    rpe          REAL,
    completed    INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX idx_sets_workout      ON workout_sets(workout_id);
CREATE INDEX idx_sets_exercise     ON workout_sets(exercise_id);
CREATE INDEX idx_workouts_date     ON workouts(date);
CREATE INDEX idx_ex_muscles_muscle ON exercise_muscles(muscle);
