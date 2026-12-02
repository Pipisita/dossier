import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/auth/AuthScreen';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { AppShell } from './components/layout/AppShell';
import { BottomNav } from './components/layout/BottomNav';
import { WeekStrip } from './components/today/WeekStrip';
import { CategoryFilter } from './components/today/CategoryFilter';
import { HabitList } from './components/today/HabitList';
import { MoodDump } from './components/today/MoodDump';
import { WorkoutLog } from './components/fitness/WorkoutLog';
import { CalorieTracker } from './components/fitness/CalorieTracker';
import { MealPhotoGrid } from './components/fitness/MealPhotoGrid';
import { BodyMetrics } from './components/fitness/BodyMetrics';
import { FocusTimer } from './components/mind/FocusTimer';
import { VisionBoard } from './components/mind/VisionBoard';
import { ProfileCard } from './components/settings/ProfileCard';
import { ThemeSelector } from './components/settings/ThemeSelector';
import { WeeklyDossier } from './components/settings/WeeklyDossier';
import { SettingsModal } from './components/settings/SettingsModal';
import { PlusModal } from './components/subscription/PlusModal';
import { AdBanner } from './components/subscription/AdBanner';
import { useHabits } from './hooks/useHabits';
import { useFitness } from './hooks/useFitness';
import { useNutrition } from './hooks/useNutrition';
import { useNotifications } from './hooks/useNotifications';

function DossierWorkspace({ onReloadWorkspace }) {
  const { userId, isPlus } = useAuth();
  const [activeTab, setActiveTab] = useState('today');
  const [fitnessSubTab, setFitnessSubTab] = useState('gym');
  const [isPlusModalOpen, setIsPlusModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const habitsState = useHabits(userId);
  const fitnessState = useFitness(userId);
  const nutritionState = useNutrition(userId);

  useNotifications({
    habits: habitsState.habits,
    currentDayLogs: habitsState.todayLogs,
    todayKey: habitsState.todayKey,
  });

  const gymDone = fitnessState.currentRoutine.exercises.filter((e) => e.done).length;
  const gymTotal = fitnessState.currentRoutine.exercises.length;

  const badgeByTab = {
    today: `${habitsState.dailyProgress}% done`,
    fitness: `${nutritionState.currentMeals.length} meals`,
    mind: 'focus & vision',
    themes: 'profile & vibe',
  };

  return (
    <>
      <AppShell
        badgeText={badgeByTab[activeTab]}
        streakCount={habitsState.streakCount}
        onOpenSettings={() => setIsSettingsOpen(true)}
        bottomNav={<BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />}
      >
        {/* PESTAÑA 1: TODAY */}
        {activeTab === 'today' && (
          <>
            <WeekStrip
              selectedDate={habitsState.selectedDate}
              todayKey={habitsState.todayKey}
              logsByDate={habitsState.logsByDate}
              onSelectDate={habitsState.setSelectedDate}
            />

            <CategoryFilter
              selectedCategory={habitsState.selectedCategory}
              onSelectCategory={habitsState.setSelectedCategory}
              lowBatteryMode={habitsState.lowBatteryMode}
              onToggleLowBattery={() => habitsState.setLowBatteryMode((prev) => !prev)}
            />

            <HabitList
              habits={habitsState.visibleHabits}
              logs={habitsState.currentDayLogs}
              progress={habitsState.dailyProgress}
              selectedDate={habitsState.selectedDate}
              todayKey={habitsState.todayKey}
              isPlus={isPlus}
              onOpenPlus={() => setIsPlusModalOpen(true)}
              onIncrement={habitsState.incrementHabit}
              onAddHabit={habitsState.addHabit}
              onEditHabit={habitsState.editHabit}
              onUpdateHabitTime={habitsState.updateHabitTime}
              onDeleteHabit={habitsState.deleteHabit}
            />

            <AdBanner onOpenPlus={() => setIsPlusModalOpen(true)} />

            <MoodDump
              entry={habitsState.currentEntry}
              onChangeMood={habitsState.updateMood}
              onChangeNote={habitsState.updateNote}
            />
          </>
        )}

        {/* PESTAÑA 2: BODY */}
        {activeTab === 'fitness' && (
          <>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'gym', label: '01 // rutina' },
                { id: 'nutrition', label: '02 // food' },
                { id: 'body', label: '03 // peso & imc' },
              ].map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setFitnessSubTab(sub.id)}
                  className={`text-[11px] py-2 rounded-full border transition-all lowercase cursor-pointer ${
                    fitnessSubTab === sub.id
                      ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--paper-surface)] font-semibold'
                      : 'bg-transparent text-[var(--text-shell-muted)] border-[var(--border-shell)] hover:text-[var(--text-shell)]'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {fitnessSubTab === 'gym' && (
              <WorkoutLog
                selectedDay={fitnessState.selectedDay}
                onSelectDay={fitnessState.setSelectedDay}
                routine={fitnessState.currentRoutine}
                onUpdateFocus={fitnessState.updateRoutineFocus}
                onToggleExercise={fitnessState.toggleExercise}
                onAddExercise={fitnessState.addExercise}
                onEditExercise={fitnessState.editExercise}
                onDeleteExercise={fitnessState.deleteExercise}
              />
            )}

            {fitnessSubTab === 'nutrition' && (
              <>
                <CalorieTracker
                  kcalGoal={nutritionState.kcalGoal}
                  onChangeGoal={nutritionState.setKcalGoal}
                  consumedKcal={nutritionState.consumedKcal}
                  remainingKcal={nutritionState.remainingKcal}
                  kcalPercentage={nutritionState.kcalPercentage}
                  meals={nutritionState.currentMeals}
                  onAddMeal={nutritionState.addMeal}
                  onDeleteMeal={nutritionState.deleteMeal}
                />

               <MealPhotoGrid
                  selectedDate={nutritionState.selectedDate}
                  onSelectDate={nutritionState.setSelectedDate}
                  photos={nutritionState.currentPhotos}
                  allPhotos={nutritionState.allPhotos}
                  onAddPhoto={nutritionState.addMealPhoto}
                  onDeletePhoto={nutritionState.deleteMealPhoto}
                  isPlus={isPlus}
                  onOpenPlus={() => setIsPlusModalOpen(true)}
                />
              </>
            )}

            {fitnessSubTab === 'body' && (
              <BodyMetrics
                todayKey={fitnessState.todayKey}
                heightCm={fitnessState.heightCm}
                onChangeHeight={fitnessState.setHeightCm}
                weightLogs={fitnessState.sortedWeights}
                onAddWeight={fitnessState.addWeightLog}
                onDeleteWeight={fitnessState.deleteWeightLog}
                summary={fitnessState.metricsSummary}
              />
            )}
          </>
        )}

        {/* PESTAÑA 3: MIND */}
        {activeTab === 'mind' && (
          <>
            <FocusTimer userId={userId} />
            <VisionBoard
              userId={userId}
              isPlus={isPlus}
              onOpenPlus={() => setIsPlusModalOpen(true)}
            />
          </>
        )}

        {/* PESTAÑA 4: PROFILE & VIBE */}
        {activeTab === 'themes' && (
          <>
            <ProfileCard
              onOpenPlus={() => setIsPlusModalOpen(true)}
              onPreferencesUpdated={onReloadWorkspace}
            />
            <ThemeSelector onOpenPlus={() => setIsPlusModalOpen(true)} />
            <WeeklyDossier
              habitProgress={habitsState.dailyProgress}
              gymDone={gymDone}
              gymTotal={gymTotal}
              consumedKcal={nutritionState.consumedKcal}
              kcalGoal={nutritionState.kcalGoal}
              currentWeight={fitnessState.metricsSummary.currentWeight}
              bmi={fitnessState.metricsSummary.bmi}
              mood={habitsState.currentEntry.mood}
            />
          </>
        )}
      </AppShell>

      <SettingsModal
        isOpen={isSettingsOpen}
        userId={userId}
        onClose={() => setIsSettingsOpen(false)}
        onOpenPlus={() => setIsPlusModalOpen(true)}
      />

      <PlusModal
        isOpen={isPlusModalOpen}
        onClose={() => setIsPlusModalOpen(false)}
      />
    </>
  );
}

function AppRouter() {
  const { isAuthenticated, onboardingCompleted, user } = useAuth();
  const [workspaceVersion, setWorkspaceVersion] = useState(0);

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  if (!onboardingCompleted) {
    return (
      <OnboardingFlow
        onPlanApplied={() => setWorkspaceVersion((v) => v + 1)}
      />
    );
  }

  return (
    <DossierWorkspace
      key={`${user?.id}-${workspaceVersion}`}
      onReloadWorkspace={() => setWorkspaceVersion((v) => v + 1)}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ThemeProvider>
  );
}