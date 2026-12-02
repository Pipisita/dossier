import { useState, useEffect, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { formatDateKey } from './useHabits';

export function useNutrition(userId) {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [kcalGoal, setKcalGoal] = useState(() =>
    storageService.getForUser(userId, 'dossier_kcal_goal', 1900)
  );
  const [mealsByDate, setMealsByDate] = useState(() =>
    storageService.getForUser(userId, 'dossier_meals_log', {})
  );
  const [photosByDate, setPhotosByDate] = useState(() =>
    storageService.getForUser(userId, 'dossier_meal_photos', {})
  );

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_kcal_goal', kcalGoal);
  }, [userId, kcalGoal]);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_meals_log', mealsByDate);
  }, [userId, mealsByDate]);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_meal_photos', photosByDate);
  }, [userId, photosByDate]);

  const currentMeals = mealsByDate[selectedDate] || [];
  const currentPhotos = photosByDate[selectedDate] || [];

  const consumedKcal = useMemo(
    () => currentMeals.reduce((acc, m) => acc + (Number(m.kcal) || 0), 0),
    [currentMeals]
  );

  const remainingKcal = Math.max(0, kcalGoal - consumedKcal);
  const kcalPercentage =
    kcalGoal > 0 ? Math.min(100, Math.round((consumedKcal / kcalGoal) * 100)) : 0;

  const addMeal = ({ name, kcal, tag }) => {
    const newMeal = {
      id: `m-${Date.now()}`,
      name: name.trim(),
      kcal: Number(kcal) || 0,
      tag: tag || 'snack',
    };
    setMealsByDate((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), newMeal],
    }));
  };

  const deleteMeal = (mealId) => {
    setMealsByDate((prev) => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter((m) => m.id !== mealId),
    }));
  };

  const addMealPhoto = ({ imageUrl, caption }) => {
    const newPhoto = {
      id: `p-${Date.now()}`,
      imageUrl,
      caption: caption.trim() || 'food log',
    };
    setPhotosByDate((prev) => ({
      ...prev,
      [selectedDate]: [newPhoto, ...(prev[selectedDate] || [])],
    }));
  };

  const deleteMealPhoto = (photoId, targetDate = selectedDate) => {
    setPhotosByDate((prev) => ({
      ...prev,
      [targetDate]: (prev[targetDate] || []).filter((p) => p.id !== photoId),
    }));
  };

  const datesWithPhotos = useMemo(() => {
    return Object.keys(photosByDate)
      .filter((d) => (photosByDate[d] || []).length > 0)
      .sort((a, b) => b.localeCompare(a));
  }, [photosByDate]);

  const allPhotos = useMemo(() => {
    return datesWithPhotos.flatMap((date) =>
      (photosByDate[date] || []).map((photo) => ({
        ...photo,
        date,
      }))
    );
  }, [photosByDate, datesWithPhotos]);

  return {
    todayKey,
    selectedDate,
    setSelectedDate,
    kcalGoal,
    setKcalGoal,
    currentMeals,
    consumedKcal,
    remainingKcal,
    kcalPercentage,
    addMeal,
    deleteMeal,
    currentPhotos,
    allPhotos,
    addMealPhoto,
    deleteMealPhoto,
    datesWithPhotos,
  };
}