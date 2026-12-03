import { useState, useEffect, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { formatDateKey } from './useHabits';
import { playPopSound, playChimeSound } from '../utils/soundEffects';

const DEFAULT_ROUTINES = {
  LUN: { focus: 'lower body // fuerza', exercises: [] },
  MAR: { focus: 'upper push // tren superior', exercises: [] },
  MIE: { focus: 'core & movilidad', exercises: [] },
  JUE: { focus: 'upper pull // espalda', exercises: [] },
  VIE: { focus: 'glutes & full body', exercises: [] },
  SAB: { focus: 'active recovery', exercises: [] },
  DOM: { focus: 'rest day', exercises: [] },
};

const JS_DAY_TO_KEY = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];

export function useFitness(userId) {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const initialDay = JS_DAY_TO_KEY[new Date().getDay()] || 'LUN';

  const [selectedDay, setSelectedDay] = useState(initialDay);
  const [routines, setRoutines] = useState(() =>
    storageService.getForUser(userId, 'dossier_gym_routines', DEFAULT_ROUTINES)
  );
  const [workoutHistory, setWorkoutHistory] = useState(() =>
    storageService.getForUser(userId, 'dossier_workout_history', [])
  );
  const [heightCm, setHeightCm] = useState(() =>
    storageService.getForUser(userId, 'dossier_height_cm', 168)
  );
  const [weightLogs, setWeightLogs] = useState(() =>
    storageService.getForUser(userId, 'dossier_weight_logs', [])
  );

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_gym_routines', routines);
  }, [userId, routines]);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_workout_history', workoutHistory);
  }, [userId, workoutHistory]);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_height_cm', heightCm);
  }, [userId, heightCm]);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_weight_logs', weightLogs);
  }, [userId, weightLogs]);

  const currentRoutine = routines[selectedDay] || { focus: '', exercises: [] };

  const updateRoutineFocus = (focus) => {
    setRoutines((prev) => ({
      ...prev,
      [selectedDay]: { ...currentRoutine, focus },
    }));
  };

  const toggleExercise = (exerciseId) => {
    const targetEx = currentRoutine.exercises.find((e) => e.id === exerciseId);
    if (targetEx && !targetEx.done) {
      playPopSound();
    }
    setRoutines((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentRoutine,
        exercises: currentRoutine.exercises.map((ex) =>
          ex.id === exerciseId ? { ...ex, done: !ex.done } : ex
        ),
      },
    }));
  };

  const addExercise = ({ name, sets, reps, weight }) => {
    const newEx = {
      id: `ex-${Date.now()}`,
      name: name.trim(),
      sets: sets || '3',
      reps: reps || '10',
      weight: weight || 'BW',
      done: false,
    };
    setRoutines((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentRoutine,
        exercises: [...currentRoutine.exercises, newEx],
      },
    }));
  };

  const editExercise = (exerciseId, updatedFields) => {
    setRoutines((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentRoutine,
        exercises: currentRoutine.exercises.map((ex) =>
          ex.id === exerciseId ? { ...ex, ...updatedFields } : ex
        ),
      },
    }));
  };

  const deleteExercise = (exerciseId) => {
    setRoutines((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentRoutine,
        exercises: currentRoutine.exercises.filter((ex) => ex.id !== exerciseId),
      },
    }));
  };

  // Guarda la sesión en el historial y destilda los ejercicios para la próxima semana
  const finishWorkout = () => {
    const completedExercises = currentRoutine.exercises.filter((ex) => ex.done);
    if (completedExercises.length === 0) return false;

    const sessionRecord = {
      id: `wh-${Date.now()}`,
      date: todayKey,
      day: selectedDay,
      focus: currentRoutine.focus || selectedDay.toLowerCase(),
      exercises: completedExercises.map(({ name, sets, reps, weight }) => ({
        name,
        sets,
        reps,
        weight,
      })),
    };

    setWorkoutHistory((prev) => [sessionRecord, ...prev]);
    setRoutines((prev) => ({
      ...prev,
      [selectedDay]: {
        ...currentRoutine,
        exercises: currentRoutine.exercises.map((ex) => ({ ...ex, done: false })),
      },
    }));
    playChimeSound();
    return true;
  };

  const deleteWorkoutHistory = (sessionId) => {
    setWorkoutHistory((prev) => prev.filter((item) => item.id !== sessionId));
  };

  const addWeightLog = (date, weightValue) => {
    const numericWeight = parseFloat(weightValue);
    if (isNaN(numericWeight) || numericWeight <= 0) return;

    setWeightLogs((prev) => {
      const filtered = prev.filter((item) => item.date !== date);
      return [...filtered, { id: `w-${Date.now()}`, date, weight: numericWeight }].sort(
        (a, b) => a.date.localeCompare(b.date)
      );
    });
  };

  const deleteWeightLog = (id) => {
    setWeightLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const sortedWeights = useMemo(
    () => [...weightLogs].sort((a, b) => a.date.localeCompare(b.date)),
    [weightLogs]
  );

  const metricsSummary = useMemo(() => {
    const latest = sortedWeights[sortedWeights.length - 1];
    const previous = sortedWeights.length > 1 ? sortedWeights[sortedWeights.length - 2] : null;
    const currentWeight = latest ? latest.weight : null;
    const delta = latest && previous ? Number((latest.weight - previous.weight).toFixed(1)) : 0;

    let bmi = null;
    let bmiCategory = 'sin datos';
    if (currentWeight && heightCm > 0) {
      const heightM = heightCm / 100;
      bmi = Number((currentWeight / (heightM * heightM)).toFixed(1));
      if (bmi < 18.5) bmiCategory = 'bajo peso';
      else if (bmi < 25) bmiCategory = 'rango saludable';
      else if (bmi < 30) bmiCategory = 'sobrepeso';
      else bmiCategory = 'obesidad';
    }

    return { currentWeight, delta, bmi, bmiCategory };
  }, [sortedWeights, heightCm]);

  return {
    todayKey,
    selectedDay,
    setSelectedDay,
    currentRoutine,
    updateRoutineFocus,
    toggleExercise,
    addExercise,
    editExercise,
    deleteExercise,
    workoutHistory,
    finishWorkout,
    deleteWorkoutHistory,
    heightCm,
    setHeightCm,
    sortedWeights,
    addWeightLog,
    deleteWeightLog,
    metricsSummary,
  };
}