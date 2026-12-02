import { useState, useEffect, useRef } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { storageService } from '../../services/storageService';
import { compressImageFile } from '../../utils/imageUtils';

const DEFAULT_CARDS = [
  {
    id: 'vb-1',
    type: 'quote',
    text: 'disciplina suave, estética limpia y foco en lo que importa.',
    tag: '2026',
  },
  {
    id: 'vb-2',
    type: 'quote',
    text: 'construir hábitos que se sientan bien todos los días.',
    tag: 'mindset',
  },
];

export function VisionBoard({ userId, isPlus = false, onOpenPlus }) {
  const [items, setItems] = useState(() =>
    storageService.getForUser(userId, 'dossier_vision_board', DEFAULT_CARDS)
  );
  const [isAddingQuote, setIsAddingQuote] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [quoteTag, setQuoteTag] = useState('inspo');
  const fileInputRef = useRef(null);

  useEffect(() => {
    storageService.setForUser(userId, 'dossier_vision_board', items);
  }, [userId, items]);

  const reachedFreeLimit = !isPlus && items.length >= 4;

  const handleOpenImagePicker = () => {
    if (reachedFreeLimit) {
      onOpenPlus?.();
      return;
    }
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 850,
        quality: 0.75,
      });
      setItems((prev) => [
        { id: `vb-${Date.now()}`, type: 'image', imageUrl: compressed, tag: 'vision' },
        ...prev,
      ]);
    } catch (err) {
      console.warn(err);
    } finally {
      e.target.value = '';
    }
  };

  const handleAddQuote = (e) => {
    e.preventDefault();
    if (!quoteText.trim()) return;
    if (reachedFreeLimit) {
      onOpenPlus?.();
      return;
    }
    setItems((prev) => [
      {
        id: `vb-${Date.now()}`,
        type: 'quote',
        text: quoteText.trim(),
        tag: quoteTag.trim() || 'note',
      },
      ...prev,
    ]);
    setQuoteText('');
    setIsAddingQuote(false);
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <FolderCard
      tabLabel="02 // vision board"
      subtitle={!isPlus ? `${items.length}/4 free` : 'unlimited'}
      action={
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              if (reachedFreeLimit && !isAddingQuote) {
                onOpenPlus?.();
                return;
              }
              setIsAddingQuote((prev) => !prev);
            }}
            className="text-[11px] text-[var(--ink-primary)] bg-[var(--paper-surface)] px-2.5 py-1 rounded-full lowercase font-medium shadow-xs cursor-pointer"
          >
            + frase
          </button>
          <button
            type="button"
            onClick={handleOpenImagePicker}
            className="text-[11px] text-[var(--ink-primary)] bg-[var(--paper-surface)] px-2.5 py-1 rounded-full lowercase font-medium shadow-xs cursor-pointer"
          >
            + foto
          </button>
        </div>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {isAddingQuote && (
        <form
          onSubmit={handleAddQuote}
          className="mb-3 p-3 bg-[var(--paper-surface)] rounded-2xl space-y-2 shadow-xs"
        >
          <textarea
            rows="2"
            value={quoteText}
            onChange={(e) => setQuoteText(e.target.value)}
            placeholder="escribí una meta, frase o recordatorio..."
            className="w-full bg-transparent text-xs lowercase resize-none focus:outline-none"
            autoFocus
          />
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={quoteTag}
              onChange={(e) => setQuoteTag(e.target.value)}
              placeholder="etiqueta"
              className="w-24 bg-black/5 rounded-full px-2.5 py-1 text-[11px] lowercase focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[11px] px-3.5 py-1 rounded-full lowercase cursor-pointer"
            >
              guardar
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        {items.map((item) =>
          item.type === 'image' ? (
            <div
              key={item.id}
              className="relative bg-[var(--paper-surface)] rounded-2xl overflow-hidden shadow-xs group"
            >
              <img
                src={item.imageUrl}
                alt="vision"
                className="w-full h-36 object-cover"
              />
              <button
                type="button"
                onClick={() => deleteItem(item.id)}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white text-xs flex items-center justify-center opacity-80 hover:opacity-100 cursor-pointer"
              >
                ×
              </button>
            </div>
          ) : (
            <div
              key={item.id}
              className="bg-[var(--paper-surface)] rounded-2xl p-3.5 flex flex-col justify-between min-h-[144px] shadow-xs"
            >
              <p className="font-editorial italic text-sm leading-snug">
                “{item.text}”
              </p>
              <div className="flex items-center justify-between pt-2 mt-2 border-t border-black/8">
                <span className="font-pixel text-[9px] text-[var(--ink-secondary)] lowercase">
                  #{item.tag}
                </span>
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="text-xs text-[var(--ink-secondary)]/50 hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </FolderCard>
  );
}