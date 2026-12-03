import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthScreen } from './components/auth/AuthScreen';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { AppShell } from './components/layout/AppShell';
import { BottomNav } from './components/layout/BottomNav';
import { WeekStrip } from './components/today/WeekStrip';
import { CategoryFilter } from './components/today/CategoryFilter';
import { HabitList } from './components/today/HabitList';
import { QuickTasks } from './components/today/QuickTasks';
import { WorkoutLog } from './components/fitness/WorkoutLog';
import { DailySummary } from './components/fitness/DailySummary';
import { FocusTimer } from './components/mind/FocusTimer';
import { VisionBoard } from './components/mind/VisionBoard';
import { ConsistencyHeatmap } from './components/mind/ConsistencyHeatmap';
import { ProfileCard } from './components/settings/ProfileCard';
import { SettingsAccordion } from './components/settings/SettingsAccordion';
import { QuickActionModal } from './components/ui/QuickActionModal';
import { PlusModal } from './components/subscription/PlusModal';
import { AdBanner } from './components/subscription/AdBanner';
import { useHabits } from './hooks/useHabits';
import { useFitness } from './hooks/useFitness';
import { useNutrition } from './hooks/useNutrition';
import { useNotifications } from './hooks/useNotifications';

function DossierWorkspace({ onReloadWorkspace }) {
  const { userId, isPlus } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('today');
  const [fitnessSubTab, setFitnessSubTab] = useState('gym');
  const [isPlusModalOpen, setIsPlusModalOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [quickTasksVersion, setQuickTasksVersion] = useState(0);

  const habitsState = useHabits(userId);
  const fitnessState = useFitness(userId);
  const nutritionState = useNutrition(userId);

  useNotifications({
    habits: habitsState.habits,
    currentDayLogs: habitsState.todayLogs,
    todayKey: habitsState.todayKey,
  });

  const badgeByTab = {
    today: `${habitsState.dailyProgress}% ${t('doneBadge')}`,
    fitness: `${nutritionState.currentMeals.length} ${t('mealsBadge')}`,
    mind: t('mindBadge'),
    themes: t('configBadge'),
  };

  return (
    <>
      <AppShell
        badgeText={badgeByTab[activeTab]}
        streakCount={habitsState.streakCount}
        bottomNav={
          <BottomNav
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onOpenQuickAction={() => setIsQuickActionOpen(true)}
          />
        }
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

            <QuickTasks
              key={`${habitsState.selectedDate}-${quickTasksVersion}`}
              userId={userId}
              selectedDate={habitsState.selectedDate}
            />
          </>
        )}

        {/* PESTAÑA 2: BODY */}
        {activeTab === 'fitness' && (
          <>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'gym', label: t('subRoutine') },
                { id: 'summary', label: t('subSummary') },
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
                workoutHistory={fitnessState.workoutHistory}
                onFinishWorkout={fitnessState.finishWorkout}
                onDeleteWorkoutHistory={fitnessState.deleteWorkoutHistory}
              />
            )}

            {fitnessSubTab === 'summary' && (
              <DailySummary
                kcalGoal={nutritionState.kcalGoal}
                onChangeGoal={nutritionState.setKcalGoal}
                consumedKcal={nutritionState.consumedKcal}
                remainingKcal={nutritionState.remainingKcal}
                kcalPercentage={nutritionState.kcalPercentage}
                meals={nutritionState.currentMeals}
                onAddMeal={nutritionState.addMeal}
                onDeleteMeal={nutritionState.deleteMeal}
                selectedDate={nutritionState.selectedDate}
                onSelectDate={nutritionState.setSelectedDate}
                photos={nutritionState.currentPhotos}
                allPhotos={nutritionState.allPhotos}
                onAddPhoto={nutritionState.addMealPhoto}
                onDeletePhoto={nutritionState.deleteMealPhoto}
                todayKey={fitnessState.todayKey}
                heightCm={fitnessState.heightCm}
                onChangeHeight={fitnessState.setHeightCm}
                weightLogs={fitnessState.sortedWeights}
                onAddWeight={fitnessState.addWeightLog}
                onDeleteWeight={fitnessState.deleteWeightLog}
                summary={fitnessState.metricsSummary}
                isPlus={isPlus}
                onOpenPlus={() => setIsPlusModalOpen(true)}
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
            <ConsistencyHeatmap
              habits={habitsState.habits}
              logsByDate={habitsState.logsByDate}
            />
          </>
        )}

        {/* PESTAÑA 4: PERFIL Y CONFIGURACIÓN DESPLEGABLE */}
        {activeTab === 'themes' && (
          <>
            <ProfileCard
              onOpenPlus={() => setIsPlusModalOpen(true)}
              onPreferencesUpdated={onReloadWorkspace}
            />
            <SettingsAccordion
              userId={userId}
              onOpenPlus={() => setIsPlusModalOpen(true)}
              onReloadWorkspace={onReloadWorkspace}
            />
          </>
        )}
      </AppShell>

      <QuickActionModal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        userId={userId}
        todayKey={habitsState.todayKey}
        onAddMeal={nutritionState.addMeal}
        onAddWeight={fitnessState.addWeightLog}
        onGoToFocus={() => setActiveTab('mind')}
        onQuickTaskAdded={() => setQuickTasksVersion((v) => v + 1)}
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
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}