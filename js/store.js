/* ==========================================================================
   My Body — LocalStorage State Manager (Zero fake data, full backup JSON)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'my_body_app_state_v1';

  function getDefaultMondayISO() {
    const d = new Date();
    const day = d.getDay(); // 0=Sun..6=Sat
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return toISODate(d);
  }

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDays(iso, days) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    return toISODate(dt);
  }

  function weekdayToOffset(jsDay) {
    // Convert JS getDay() (0=Sun,1=Mon..6=Sat) to Mon=0..Sun=6
    return jsDay === 0 ? 6 : jsDay - 1;
  }

  function defaultState() {
    return {
      version: 2,
      onboardingCompleted: false,
      profile: {
        name: '',
        gender: 'Жіноча',
        age: 20,
        height: 160,
        weight: 52,
        experience: 'intermediate', // beginner | intermediate | advanced
        mainGoal: 'recomp', // recomp | glutes | strength | fatloss
        priorities: ['glutes', 'hamstrings', 'posture', 'core', 'arms'],
        preferences: ['no_calves', 'less_quads', 'back_care', 'knee_care', 'no_jumps'],
        durationPref: '60–90 хв',
        goalNote: 'Рекомпозиція тіла, округлі сідниці, підтягнуті ноги, сильний кор і красива постава.',
        wishes: '',
        healthNote: 'Іноді можливий дискомфорт у спині та колінах. Без встановлених діагнозів.',
        trainingDays: [1, 3, 5] // 1=Пн, 3=Ср, 5=Пт (JS weekday numbers 1..6, 0=Нд)
      },
      settings: {
        startDate: getDefaultMondayISO(),
        theme: 'light',
        autoStartRest: true,
        soundEnabled: true,
        defaultRestSeconds: 90
      },
      scheduleOverrides: {}, // { workoutId: 'YYYY-MM-DD' }
      completedWorkouts: {}, // { workoutId: { completedAt, dateISO, durationSec, exercises: [...], summary, notes, hadPain } }
      activeSession: null, // In-progress workout autosave
      favorites: ['hip_thrust', 'dumbbell_rdl', 'cable_kickback', 'dead_bug'],
      exerciseNotes: {}, // { exerciseId: 'string' }
      measurements: [], // [{ id, date, weight, waist, abdomen, glutes, thigh, arm }]
      wellbeingLogs: [] // [{ id, date, feeling, note, hadPain }]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save state to localStorage', e);
    }
  }

  function getState() {
    return state;
  }

  function getScheduledDateForWorkout(workout) {
    if (state.scheduleOverrides && state.scheduleOverrides[workout.id]) {
      return state.scheduleOverrides[workout.id];
    }
    const baseStart = state.settings.startDate || getDefaultMondayISO();
    const startDt = new Date(baseStart + 'T00:00:00');
    const startMonOffset = weekdayToOffset(startDt.getDay());
    const days = [...(state.profile.trainingDays || [1, 3, 5])].sort((a, b) => {
      return weekdayToOffset(a) - weekdayToOffset(b);
    });
    const chosenJsDay = days[workout.dayIndex] !== undefined ? days[workout.dayIndex] : [1, 3, 5][workout.dayIndex];
    const targetMonOffset = weekdayToOffset(chosenJsDay);
    const totalOffset = (workout.week - 1) * 7 + (targetMonOffset - startMonOffset);
    return addDays(baseStart, totalOffset);
  }

  function isWorkoutRescheduled(workoutId) {
    return Boolean(state.scheduleOverrides && state.scheduleOverrides[workoutId]);
  }

  function rescheduleWorkout(workoutId, newDateISO) {
    if (!state.scheduleOverrides) state.scheduleOverrides = {};
    state.scheduleOverrides[workoutId] = newDateISO;
    saveState();
  }

  function clearReschedule(workoutId) {
    if (state.scheduleOverrides && state.scheduleOverrides[workoutId]) {
      delete state.scheduleOverrides[workoutId];
      saveState();
    }
  }

  function toggleFavorite(exerciseId) {
    const idx = state.favorites.indexOf(exerciseId);
    if (idx === -1) state.favorites.push(exerciseId);
    else state.favorites.splice(idx, 1);
    saveState();
    return idx === -1;
  }

  function setExerciseNote(exerciseId, text) {
    state.exerciseNotes[exerciseId] = text;
    saveState();
  }

  function getLastExerciseLog(exerciseId) {
    const records = Object.values(state.completedWorkouts || {})
      .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
    for (const rec of records) {
      if (!rec.exercises) continue;
      const found = rec.exercises.find((e) => e.id === exerciseId && e.sets && e.sets.some((s) => s.done));
      if (found) return { workoutDate: rec.dateISO, workoutId: rec.workoutId, exercise: found };
    }
    return null;
  }

  function getExerciseHistorySeries(exerciseId) {
    const records = Object.values(state.completedWorkouts || {})
      .sort((a, b) => (a.completedAt || 0) - (b.completedAt || 0));
    const series = [];
    records.forEach((rec) => {
      const found = (rec.exercises || []).find((e) => e.id === exerciseId);
      if (!found) return;
      const doneSets = (found.sets || []).filter((s) => s.done);
      if (!doneSets.length) return;
      const maxWeight = Math.max(...doneSets.map((s) => Number(s.weight) || 0));
      const totalReps = doneSets.reduce((acc, s) => acc + (Number(s.reps) || 0), 0);
      series.push({
        date: rec.dateISO,
        maxWeight,
        totalReps,
        setsCount: doneSets.length,
        difficulty: found.difficulty || null
      });
    });
    return series;
  }

  function getPersonalRecords() {
    const map = {};
    Object.values(state.completedWorkouts || {}).forEach((rec) => {
      (rec.exercises || []).forEach((ex) => {
        const doneSets = (ex.sets || []).filter((s) => s.done);
        doneSets.forEach((s) => {
          const w = Number(s.weight) || 0;
          const r = Number(s.reps) || 0;
          if (!map[ex.id]) {
            map[ex.id] = { id: ex.id, maxWeight: w, repsAtMax: r, date: rec.dateISO };
          } else if (w > map[ex.id].maxWeight || (w === map[ex.id].maxWeight && r > map[ex.id].repsAtMax)) {
            map[ex.id] = { id: ex.id, maxWeight: w, repsAtMax: r, date: rec.dateISO };
          }
        });
      });
    });
    return Object.values(map).sort((a, b) => b.maxWeight - a.maxWeight);
  }

  function getNextWorkout(allWorkouts) {
    for (const w of allWorkouts) {
      if (!state.completedWorkouts[w.id]) return w;
    }
    return allWorkouts[allWorkouts.length - 1];
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(jsonString) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || !parsed.settings) {
      throw new Error('Некоректний формат файлу резервної копії.');
    }
    const base = defaultState();
    state = {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) }
    };
    saveState();
    return state;
  }

  function resetAll() {
    state = defaultState();
    saveState();
    return state;
  }

  window.MyBodyStore = {
    STORAGE_KEY,
    toISODate,
    addDays,
    getState,
    saveState,
    getScheduledDateForWorkout,
    isWorkoutRescheduled,
    rescheduleWorkout,
    clearReschedule,
    toggleFavorite,
    setExerciseNote,
    getLastExerciseLog,
    getExerciseHistorySeries,
    getPersonalRecords,
    getNextWorkout,
    exportJSON,
    importJSON,
    resetAll
  };
})();
