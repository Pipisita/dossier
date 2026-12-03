import { useState, useEffect, useRef } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { storageService } from '../../services/storageService';
import { compressImageFile } from '../../utils/imageUtils';
import { useLanguage } from '../../context/LanguageContext';

export function VisionBoard({ userId, isPlus = false, onOpenPlus }) {
  const { t } = useLanguage();
  const [items, setItems] = useState(() =>
    storageService.getForUser(userId, 'dossier_vision_board', [
      {
        id: 'vb-1',
        type: 'quote',
        text: 'consistencia suave todos los días ✦',
        tag: 'mindset',
      },
    ])
  );
  const [isAddingQuote, setIsAddingQuote] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [quoteTag, setQuoteTag] = useState('goal');
  const fileInputRef = useRef(null);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_vision_board', items);
  }, [userId, items]);

  const reachedFreeLimit = !isPlus && items.length >= 4;

  const handleOpenQuote = () => {
    if (!isAddingQuote && reachedFreeLimit) {
      onOpenPlus?.();
      return;
    }
    setIsAddingQuote((prev) => !prev);
  };

  const handleSaveQuote = (e) => {
    e.preventDefault();
    if (!quoteText.trim()) return;
    setItems((prev) => [
      {
        id: `vb-${Date.now()}`,
        type: 'quote',
        text: quoteText.trim(),
        tag: quoteTag.trim() || 'vision',
      },
      ...prev,
    ]);
    setQuoteText('');
    setIsAddingQuote(false);
  };

  const handleTriggerPhoto = () => {
    if (reachedFreeLimit) {
      onOpenPlus?.();
      return;
    }
    fileInputRef.current?.click();
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxWidth: 800, quality: 0.75 });
      setItems((prev) => [
        {
          id: `vb-${Date.now()}`,
          type: 'image',
          imageUrl: compressed,
          tag: 'inspo',
        },
        ...prev,
      ]);
    } catch (err) {
      console.warn(err);
    } finally {
      e.target.value = '';
    }
  };

  const handleDelete = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <FolderCard
      tabLabel={t('tabVision')}
      subtitle={isPlus ? t('unlimitedLabel') : `${items.length}/4 ${t('freeLimit')}`}
      action={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenQuote}
            className="text-[11px] bg-[var(--paper-surface)] text-[var(--ink-primary)] px-2.5 py-1 rounded-full lowercase font-medium shadow-xs cursor-pointer"
          >
            {isAddingQuote ? '×' : t('addQuoteBtn')}
          </button>
          <button
            type="button"
            onClick={handleTriggerPhoto}
            className="text-[11px] bg-[var(--ink-primary)] text-[var(--paper-surface)] px-2.5 py-1 rounded-full lowercase font-medium cursor-pointer"
          >
            {t('addPhotoBtn')}
          </button>
        </div>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {isAddingQuote && (
        <form
          onSubmit={handleSaveQuote}
          className="mb-3 bg-[var(--paper-surface)] rounded-2xl p-3 space-y-2 shadow-xs"
        >
          <input
            type="text"
            value={quoteText}
            onChange={(e) => setQuoteText(e.target.value)}
            placeholder={t('quotePlaceholder')}
            className="w-full bg-black/5 rounded-xl px-3 py-2 text-xs lowercase focus:outline-none"
            autoFocus
          />
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={quoteTag}
              onChange={(e) => setQuoteTag(e.target.value)}
              placeholder={t('tagPlaceholder')}
              className="w-28 bg-black/5 rounded-full px-3 py-1 text-[11px] lowercase focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[11px] px-4 py-1 rounded-full lowercase cursor-pointer"
            >
              {t('saveBtn')}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="relative bg-[var(--paper-surface)] rounded-2xl overflow-hidden shadow-2xs flex flex-col justify-between min-h-[116px]"
          >
            <button
              type="button"
              onClick={() => handleDelete(item.id)}
              className="absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full bg-black/55 text-white text-xs flex items-center justify-center cursor-pointer"
            >
              ×
            </button>

            {item.type === 'image' ? (
              <img
                src={item.imageUrl}
                alt={item.tag}
                className="w-full h-32 object-cover"
              />
            ) : (
              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <span className="text-[10px] text-[var(--ink-secondary)] lowercase">
                  #{item.tag}
                </span>
                <p className="text-xs font-semibold lowercase leading-snug mt-2">
                  “{item.text}”
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </FolderCard>
  );
}