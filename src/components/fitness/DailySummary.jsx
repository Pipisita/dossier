import { useState, useRef } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { compressImageFile } from '../../utils/imageUtils';
import { useLanguage } from '../../context/LanguageContext';

const BMI_EN_MAP = {
  'bajo peso': 'underweight',
  'rango saludable': 'healthy range',
  sobrepeso: 'overweight',
  obesidad: 'obesity',
  'sin datos': 'no data',
};

export function DailySummary({
  kcalGoal,
  onChangeGoal,
  consumedKcal,
  remainingKcal,
  kcalPercentage,
  meals,
  onAddMeal,
  onDeleteMeal,
  selectedDate,
  onSelectDate,
  photos,
  allPhotos = [],
  onAddPhoto,
  onDeletePhoto,
  todayKey,
  heightCm,
  onChangeHeight,
  weightLogs,
  onAddWeight,
  onDeleteWeight,
  summary,
  isPlus = false,
  onOpenPlus,
}) {
  const { lang, t } = useLanguage();
  const [segment, setSegment] = useState('calories');
  const [activeForm, setActiveForm] = useState(null);

  const [mealName, setMealName] = useState('');
  const [mealKcal, setMealKcal] = useState('');
  const [mealTag, setMealTag] = useState('almuerzo');

  const [goalInput, setGoalInput] = useState(String(kcalGoal));

  const [weightInput, setWeightInput] = useState(
    summary.currentWeight ? String(summary.currentWeight) : ''
  );
  const [heightInput, setHeightInput] = useState(String(heightCm || 168));

  const [photoCaption, setPhotoCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const reachedFreePhotoLimit = !isPlus && photos.length >= 1;

  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const activePercent =
    segment === 'body'
      ? summary.bmi
        ? Math.min(100, Math.round((summary.bmi / 35) * 100))
        : 0
      : kcalPercentage;
  const strokeDashoffset = circumference - (activePercent / 100) * circumference;

  const localizedBmiCategory =
    lang === 'en'
      ? BMI_EN_MAP[summary.bmiCategory] || summary.bmiCategory
      : summary.bmiCategory;

  const handleSaveMeal = (e) => {
    e.preventDefault();
    if (!mealName.trim()) return;
    onAddMeal({ name: mealName, kcal: mealKcal, tag: mealTag });
    setMealName('');
    setMealKcal('');
    setActiveForm(null);
  };

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const num = Number(goalInput);
    if (num > 0) onChangeGoal(num);
    setActiveForm(null);
  };

  const handleSaveBody = (e) => {
    e.preventDefault();
    if (weightInput) onAddWeight(todayKey, weightInput);
    const h = Number(heightInput);
    if (h > 80 && h < 250) onChangeHeight(h);
    setActiveForm(null);
  };

  const handleTriggerPhoto = (mode) => {
    if (reachedFreePhotoLimit) {
      onOpenPlus?.();
      return;
    }
    if (mode === 'camera') cameraInputRef.current?.click();
    else galleryInputRef.current?.click();
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 900, quality: 0.74 });
      onAddPhoto({
        imageUrl: compressed,
        caption: photoCaption.trim() || 'food log',
      });
      setPhotoCaption('');
      setSegment('diary');
    } catch (err) {
      console.warn(err);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <FolderCard tabLabel={t('tabDailySummary')} subtitle={selectedDate}>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoChange}
        className="hidden"
      />

      <div className="bg-[var(--paper-surface)] rounded-[28px] p-4 space-y-4 shadow-[0_4px_18px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold tracking-tight">{t('dailySummaryTitle')}</h3>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onSelectDate?.(e.target.value)}
            className="text-[11px] bg-black/5 rounded-full px-2.5 py-1 tabular-nums text-[var(--ink-secondary)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-3 bg-black/5 p-1 rounded-2xl text-xs">
          {[
            { id: 'calories', label: t('segCalories') },
            { id: 'body', label: t('segBody') },
            { id: 'diary', label: `${t('segDiary')} (${allPhotos.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSegment(tab.id);
                setActiveForm(null);
              }}
              className={`py-2 rounded-xl font-medium transition-all cursor-pointer ${
                segment === tab.id
                  ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {segment !== 'diary' && (
          <div className="relative flex items-center justify-center py-2">
            <svg className="w-48 h-48 -rotate-90" viewBox="0 0 190 190">
              <circle
                cx="95"
                cy="95"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-black/8"
              />
              <circle
                cx="95"
                cy="95"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-[var(--ink-primary)] transition-all duration-500"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              {segment === 'calories' ? (
                <>
                  <span className="text-3xl font-bold tracking-tight tabular-nums">
                    {consumedKcal}
                  </span>
                  <span className="text-xs font-medium text-[var(--ink-secondary)] mt-0.5">
                    {t('segCalories')}
                  </span>
                  <span className="text-[11px] text-[var(--ink-secondary)]/75 tabular-nums">
                    {t('ofGoal')} {kcalGoal}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-3xl font-bold tracking-tight tabular-nums">
                    {summary.currentWeight ? `${summary.currentWeight}` : '--'}
                  </span>
                  <span className="text-xs font-medium text-[var(--ink-secondary)] mt-0.5">
                    {t('currentKg')}
                  </span>
                  <span className="text-[11px] text-[var(--ink-secondary)]/75 lowercase">
                    {summary.bmi
                      ? `${lang === 'es' ? 'imc' : 'bmi'} ${summary.bmi} · ${localizedBmiCategory}`
                      : t('noData')}
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {segment === 'calories' && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[var(--folder-surface)]/45 rounded-2xl p-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[var(--paper-surface)] flex items-center justify-center text-xs shrink-0">
                  🍴
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--ink-secondary)]">{t('consumed')}</p>
                  <p className="text-sm font-bold tabular-nums truncate">
                    {consumedKcal} kcal
                  </p>
                </div>
              </div>

              <div
                onClick={() => {
                  setGoalInput(String(kcalGoal));
                  setActiveForm(activeForm === 'goal' ? null : 'goal');
                }}
                className="bg-black/4 rounded-2xl p-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-black/7"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[var(--paper-surface)] flex items-center justify-center text-xs shrink-0">
                    ◷
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[var(--ink-secondary)]">{t('remaining')}</p>
                    <p className="text-sm font-bold tabular-nums truncate">
                      {remainingKcal} kcal
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[var(--ink-secondary)]">✎</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setActiveForm(activeForm === 'meal' ? null : 'meal')}
                className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-3 rounded-full flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <span>{t('logMeal')}</span>
              </button>

              <button
                type="button"
                disabled={isUploading}
                onClick={() => handleTriggerPhoto('camera')}
                className="bg-[var(--folder-surface)]/65 text-[var(--ink-primary)] text-xs font-semibold py-3 rounded-full flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <span>
                  {isUploading
                    ? t('uploading')
                    : reachedFreePhotoLimit
                    ? t('plusPhoto')
                    : t('quickPhoto')}
                </span>
              </button>
            </div>
          </>
        )}

        {segment === 'body' && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[var(--folder-surface)]/45 rounded-2xl p-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[var(--paper-surface)] flex items-center justify-center text-xs shrink-0">
                  ▲
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--ink-secondary)]">{t('currentBmi')}</p>
                  <p className="text-sm font-bold tabular-nums truncate">
                    {summary.bmi || '--'}
                  </p>
                </div>
              </div>

              <div
                onClick={() => setActiveForm(activeForm === 'weight' ? null : 'weight')}
                className="bg-black/4 rounded-2xl p-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-black/7"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--ink-secondary)]">{t('heightLabel')}</p>
                  <p className="text-sm font-bold tabular-nums truncate">
                    {heightCm} cm
                  </p>
                </div>
                <span className="text-xs text-[var(--ink-secondary)]">✎</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveForm(activeForm === 'weight' ? null : 'weight')}
              className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-semibold py-3 rounded-full cursor-pointer hover:opacity-90"
            >
              {t('logWeightHeight')}
            </button>
          </>
        )}

        {activeForm === 'meal' && (
          <form onSubmit={handleSaveMeal} className="pt-2 border-t border-black/10 space-y-2.5">
            <input
              type="text"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              placeholder={t('mealPlaceholder')}
              className="w-full bg-black/5 rounded-2xl px-3.5 py-2 text-xs lowercase focus:outline-none"
              autoFocus
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={mealKcal}
                onChange={(e) => setMealKcal(e.target.value)}
                placeholder={t('kcalPlaceholder')}
                className="bg-black/5 rounded-2xl px-3.5 py-2 text-xs tabular-nums focus:outline-none"
              />
              <select
                value={mealTag}
                onChange={(e) => setMealTag(e.target.value)}
                className="bg-black/5 rounded-2xl px-3 py-2 text-xs lowercase focus:outline-none"
              >
                <option value="desayuno">{t('tagBreakfast')}</option>
                <option value="almuerzo">{t('tagLunch')}</option>
                <option value="merienda">{t('tagSnack')}</option>
                <option value="cena">{t('tagDinner')}</option>
                <option value="snack">snack</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-medium py-2.5 rounded-full lowercase cursor-pointer"
            >
              {t('saveMeal')}
            </button>
          </form>
        )}

        {activeForm === 'goal' && (
          <form onSubmit={handleSaveGoal} className="pt-2 border-t border-black/10 flex gap-2">
            <input
              type="number"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="flex-1 bg-black/5 rounded-full px-3.5 py-2 text-xs tabular-nums focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs px-4 py-2 rounded-full lowercase cursor-pointer"
            >
              {t('updateGoal')}
            </button>
          </form>
        )}

        {activeForm === 'weight' && (
          <form onSubmit={handleSaveBody} className="pt-2 border-t border-black/10 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder={t('weightPlaceholder')}
                className="bg-black/5 rounded-2xl px-3.5 py-2 text-xs tabular-nums focus:outline-none"
                autoFocus
              />
              <input
                type="number"
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                placeholder={t('heightPlaceholder')}
                className="bg-black/5 rounded-2xl px-3.5 py-2 text-xs tabular-nums focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-medium py-2.5 rounded-full lowercase cursor-pointer"
            >
              {t('saveData')}
            </button>
          </form>
        )}

        {segment === 'calories' && meals.length > 0 && (
          <div className="pt-2 border-t border-black/8 space-y-1.5">
            {meals.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between text-xs py-1.5 px-2 rounded-xl bg-black/3"
              >
                <div className="min-w-0">
                  <span className="font-medium lowercase">{m.name}</span>
                  <span className="text-[10px] text-[var(--ink-secondary)] ml-2 lowercase">
                    {m.tag}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold tabular-nums">{m.kcal} cal</span>
                  <button
                    type="button"
                    onClick={() => onDeleteMeal(m.id)}
                    className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {segment === 'body' && weightLogs.length > 0 && (
          <div className="pt-2 border-t border-black/8 space-y-1.5">
            <p className="text-[11px] text-[var(--ink-secondary)] lowercase">
              {t('recentHistory')}
            </p>
            {[...weightLogs].reverse().slice(0, 4).map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-black/3 tabular-nums"
              >
                <span className="text-[var(--ink-secondary)]">{w.date}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{w.weight} kg</span>
                  <button
                    type="button"
                    onClick={() => onDeleteWeight(w.id)}
                    className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {segment === 'diary' && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                placeholder={t('photoNotePlaceholder')}
                className="flex-1 bg-black/5 rounded-full px-3.5 py-2 text-xs lowercase focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleTriggerPhoto('camera')}
                className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-xs font-medium px-3 py-2 rounded-full cursor-pointer"
              >
                ◉
              </button>
              <button
                type="button"
                onClick={() => handleTriggerPhoto('gallery')}
                className="bg-black/6 text-[var(--ink-primary)] text-xs font-medium px-3 py-2 rounded-full lowercase cursor-pointer"
              >
                {t('galleryBtn')}
              </button>
            </div>

            {allPhotos.length === 0 ? (
              <p className="text-xs text-center py-6 text-[var(--ink-secondary)] lowercase">
                {t('noDiaryPhotos')}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {allPhotos.map((p) => (
                  <div
                    key={p.id}
                    className="relative rounded-2xl overflow-hidden bg-black/5"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.caption}
                      className="w-full h-28 object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 text-[10px] bg-black/65 text-white px-2 py-0.5 rounded-full tabular-nums">
                      {(p.date || selectedDate).slice(5)}
                    </span>
                    <div className="p-2 flex items-center justify-between text-[11px]">
                      <span className="lowercase truncate">{p.caption}</span>
                      <button
                        type="button"
                        onClick={() => onDeletePhoto(p.id, p.date || selectedDate)}
                        className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </FolderCard>
  );
}