<a name="readme-top"></a>

<div align="center" style="margin-top: 20px; margin-bottom: 20px;">

# 🔥 FlowForge ⚒️

<a href="https://github.com/susarrodev/flow-forge">
  <img width="140px" src="src-tauri/icons/icon.png" alt="Logo FlowForge" />
</a>

**Tu cuaderno de entrenamiento, forjado para el gimnasio**

_Sin cuentas, sin nube, sin conexión. Abres la app, entrenas, y todo queda guardado en tu móvil._

</div>

<div align="center">

[![Tauri](https://img.shields.io/badge/Tauri%202-24C8D8?style=for-the-badge&logo=tauri&logoColor=white&color=1B1B1F)](https://tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white&color=b7410e)](https://www.rust-lang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white&color=blue)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

</div>

🏋️ **FlowForge** es una app de escritorio y móvil (Android) para llevar el registro de tus entrenamientos de fuerza. Nada de rellenar hojas de cálculo ni depender de internet en medio de una serie: eliges un ejercicio, metes peso y repeticiones, y la app se encarga de guardar el historial, sugerirte el siguiente peso, avisarte cuándo has batido un récord y llevar la cuenta de tu descanso entre series. Todo vive en una base de datos SQLite local — cero servidores, cero cuentas, cero tracking. ✨

<details>
<summary>📜 Tabla de contenidos</summary>

- [🔥 FlowForge ⚒️](#-flowforge-️)
  - [✨ ¿Qué hace?](#-qué-hace)
  - [🏛️ Arquitectura](#️-arquitectura)
    - [Las capas](#las-capas)
    - [Módulos de datos](#módulos-de-datos)
    - [Convenciones del proyecto](#convenciones-del-proyecto)
  - [🗺️ Estado del proyecto](#️-estado-del-proyecto)
  - [📖 Para empezar](#-para-empezar)
    - [⚙️ Prerequisitos](#️-prerequisitos)
    - [🔧 Instalación](#-instalación)
    - [📱 Build para Android](#-build-para-android)
  - [🗂️ Estructura del proyecto](#️-estructura-del-proyecto)
  - [🛠️ Stack](#️-stack)
  - [📬 Contacto](#-contacto)

</details>

## ✨ ¿Qué hace?

FlowForge cubre el ciclo completo de una temporada de entreno, sin salir nunca de la app:

1. 🏠 **Entrenamiento libre o por rutina** — Empiezas una sesión suelta o desde una rutina guardada, con series pre-rellenadas según tu última vez.
2. 📊 **Sugerencia de progresión** — Cada serie propone peso y reps en base a tus últimas 3 marcas del mismo ejercicio.
3. 🔥 **Récords personales en vivo** — Calcula tu 1RM estimado al vuelo; si superas tu marca, te lo celebra ahí mismo.
4. 💪 **RPE opcional** — Anota el esfuerzo percibido (6–10) por serie, para quien quiera afinar la progresión.
5. ⏱️ **Temporizador de descanso** — Cuenta atrás con notificación y pantalla encendida, para no perder el ritmo entre series.
6. 📅 **Historial y calendario** — Revisa sesiones pasadas, edítalas si hace falta, o filtra por ejercicio con su propia gráfica de progresión.
7. 📈 **Estadísticas** — Volumen semanal por categoría muscular y un calendario mensual con los días entrenados (y los días de récord, marcados en llama).

<p align="right">(<a href="#readme-top">volver arriba</a>)</p>

## 🏛️ Arquitectura

FlowForge es deliberadamente simple: no hay backend remoto, así que no hay nada que orquestar entre cliente y servidor. Toda la lógica vive en el frontend, y Rust/Tauri se limita a darle una ventana nativa y acceso a SQLite.

### Las capas

```
┌───────────────────────────┐
│     Screens / componentes  │  React + TypeScript
│   (screens/, components/)  │
└──────────────┬─────────────┘
               │  acciones
┌──────────────▼─────────────┐
│      Estado (Zustand)       │  activeWorkout, navigation,
│                              │  restTimer
└──────────────┬─────────────┘
               │  llamadas async
┌──────────────▼─────────────┐
│    Capa de datos (db/)      │  repositorios SQL puros,
│                              │  un archivo por dominio
└──────────────┬─────────────┘
               │  @tauri-apps/plugin-sql
┌──────────────▼─────────────┐
│        SQLite local          │  100% en el dispositivo
└───────────────────────────┘
```

**Regla clave:** ninguna pantalla ni componente escribe SQL directamente. Todo pasa por `db/*.ts`, que expone funciones con nombre e intención clara (`getBestForExercise`, `getWeeklyVolumeByCategory`...). Si algún día hace falta sincronización remota, esa es la única capa que cambiaría.

### Módulos de datos

| Módulo | Pregunta que responde |
|---|---|
| `db/exercises.ts` | ¿Qué ejercicios existen y qué músculos trabajan? |
| `db/workouts.ts` | ¿Qué pasó en esta sesión, serie a serie? |
| `db/routines.ts` | ¿Qué plantillas de entreno tiene guardadas el usuario? |
| `db/records.ts` | ¿Cuál es la mejor marca histórica, y cómo ha evolucionado? |

### Convenciones del proyecto

- 🧱 **Sin comentarios en el código**: se prioriza que el nombre de funciones y variables explique la intención por sí solo.
- 🐻 **Zustand** para estado de sesión/navegación; `useState` local para lo que no necesita sobrevivir a un cambio de pantalla.
- 💾 **Persistencia incremental**: cada serie se guarda en SQLite en el momento en que se marca como completada, no al final del entrenamiento.
- 🎨 **Paleta**: teal como color base, con el naranja/ámbar del fuego del icono reservado como highlight puntual (récords, CTA principal).
- 🇪🇸 **Todo en español**: interfaz, mensajes y nombres de ejercicios.
- 📴 **100% offline**: ninguna llamada de red; la única fuente de datos es la SQLite local.

<p align="right">(<a href="#readme-top">volver arriba</a>)</p>

## 🗺️ Estado del proyecto

| Fase | Contenido | Estado |
|---|---|---|
| 1️⃣ MVP | Ejercicios, entrenamiento activo, historial | ✅ |
| 2️⃣ Rutinas y descanso | Rutinas reutilizables, temporizador con notificación, edición de sesiones pasadas | ✅ |
| 3️⃣ Progresión | RPE por serie, récords personales con 1RM estimado, historial filtrable por ejercicio | ✅ |
| 4️⃣ Estadísticas | Volumen semanal por categoría, calendario de entrenamientos | ✅ |
| 5️⃣ Móvil | Build Android instalable en dispositivo | ✅ |

<p align="right">(<a href="#readme-top">volver arriba</a>)</p>

## 📖 Para empezar

### ⚙️ Prerequisitos

- [Rust](https://www.rust-lang.org/tools/install) (toolchain estable)
- [Node.js](https://nodejs.org/) ≥ 18
- PNPM
  ```sh
  npm install -g pnpm
  ```
- Las [dependencias de sistema de Tauri 2](https://v2.tauri.app/start/prerequisites/) según tu plataforma
- Para build Android: Android Studio con SDK + NDK, y JDK 17

### 🔧 Instalación

1. Clona el repositorio
   ```sh
   git clone https://github.com/susarrodev/flow-forge.git
   cd flow-forge
   ```
2. Instala las dependencias
   ```sh
   pnpm install
   ```
3. Arranca en modo desarrollo
   ```sh
   pnpm tauri dev
   ```

### 📱 Build para Android

Para generar un APK instalable en el móvil, sin depender del PC ni del cable:

```sh
pnpm tauri android build --debug --apk
```

El APK queda en `src-tauri/gen/android/app/build/outputs/apk/universal/debug/`.

<p align="right">(<a href="#readme-top">volver arriba</a>)</p>

## 🗂️ Estructura del proyecto

```
flow-forge/
├── src/                     # Frontend (React + TypeScript)
│   ├── App.tsx              # Routing condicional según pantalla activa
│   ├── screens/             # Home, ActiveWorkout, History, Stats...
│   ├── components/          # SetRow, TrainingCalendar, PRToast...
│   ├── store/                # Zustand: activeWorkout, navigation, restTimer
│   ├── db/                  # Repositorios SQL: exercises, workouts, routines, records
│   ├── lib/                  # Fórmulas (1RM), fechas, sugerencias, notificaciones
│   └── types/                # Modelos compartidos (Exercise, Workout, Category...)
│
└── src-tauri/               # Shell nativo (Rust + Tauri 2)
    ├── src/                 # Entry point, plugins registrados
    └── icons/               # Icono de la app (yunque + fuego)
```

<p align="right">(<a href="#readme-top">volver arriba</a>)</p>

## 🛠️ Stack

- [![Tauri](https://img.shields.io/badge/Tauri%202-fff?style=for-the-badge&logo=tauri&logoColor=24C8D8&color=1B1B1F)](https://tauri.app/)
- [![Rust](https://img.shields.io/badge/Rust-b7410e?style=for-the-badge&logo=rust&logoColor=white)](https://www.rust-lang.org/)
- [![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
- [![TypeScript](https://img.shields.io/badge/Typescript-007ACC?style=for-the-badge&logo=typescript&logoColor=white&color=blue)](https://www.typescriptlang.org/)
- [![Zustand](https://img.shields.io/badge/Zustand-433e38?style=for-the-badge&logo=react&logoColor=white)](https://zustand-demo.pmnd.rs/)
- [![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
- [![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<p align="right">(<a href="#readme-top">volver arriba</a>)</p>

## 📬 Contacto

Proyecto personal de [susarroDEV](https://susarrodev.com). ¿Ideas, bugs o ganas de cotillear el código? Abre un issue. 💌

<p align="right">(<a href="#readme-top">volver arriba</a>)</p>
