use tauri_plugin_sql::{Migration, MigrationKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let migrations = vec![
    Migration {
      version: 1,
      description: "esquema inicial",
      sql: include_str!("../migrations/001_schema.sql"),
      kind: MigrationKind::Up,
    },
    Migration {
      version: 2,
      description: "catalogo de ejercicios",
      sql: include_str!("../migrations/002_seed_exercises.sql"),
      kind: MigrationKind::Up,
    },
    Migration {
      version: 3,
      description: "tipo de sesion en workouts",
      sql: include_str!("../migrations/003_workout_type.sql"),
      kind: MigrationKind::Up,
    },
  ];

  tauri::Builder::default()
    .plugin(tauri_plugin_notification::init())
    .plugin(
      tauri_plugin_sql::Builder::default()
        .add_migrations("sqlite:flowforge.db", migrations)
        .build(),
    )
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
