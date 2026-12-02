import { useState, useRef } from 'react';
import { FolderCard } from '../ui/FolderCard';
import { compressImageFile } from '../../utils/imageUtils';

export function MealPhotoGrid({
  selectedDate,
  onSelectDate,
  photos,
  allPhotos = [],
  onAddPhoto,
  onDeletePhoto,
  isPlus = false,
  onOpenPlus,
}) {
  const [viewMode, setViewMode] = useState('day'); // 'day' | 'history'
  const [caption, setCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const reachedFreeLimit = !isPlus && photos.length >= 1;

  const handleTriggerCapture = (mode) => {
    if (reachedFreeLimit) {
      onOpenPlus?.();
      return;
    }
    if (mode === 'camera') {
      cameraInputRef.current?.click();
    } else {
      galleryInputRef.current?.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 900,
        quality: 0.74,
      });
      onAddPhoto({
        imageUrl: compressed,
        caption: caption.trim() || 'food log',
      });
      setCaption('');
      setViewMode('day');
    } catch (err) {
      console.warn(err);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const displayedPhotos = viewMode === 'history' ? allPhotos : photos;

  return (
    <FolderCard
      tabLabel="02 // food diary"
      subtitle={viewMode === 'history' ? `${allPhotos.length} fotos` : selectedDate}
      action={
        <div className="flex items-center gap-1 bg-[var(--paper-surface)] p-0.5 rounded-full shadow-xs">
          <button
            type="button"
            onClick={() => setViewMode('day')}
            className={`font-pixel text-[9px] px-2.5 py-1 rounded-full lowercase cursor-pointer transition-colors ${
              viewMode === 'day'
                ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            día
          </button>
          <button
            type="button"
            onClick={() => setViewMode('history')}
            className={`font-pixel text-[9px] px-2.5 py-1 rounded-full lowercase cursor-pointer transition-colors ${
              viewMode === 'history'
                ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)]'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            historial
          </button>
        </div>
      }
    >
      {/* Inputs ocultos: uno abre cámara directa en celular y el otro la galería */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Barra de carga: nota + cámara + galería */}
      <div className="mb-3 bg-[var(--paper-surface)]/80 rounded-2xl p-2.5 space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="nota del plato (antes de sacar la foto)..."
            className="flex-1 bg-transparent text-xs lowercase placeholder:text-[var(--ink-secondary)]/50 focus:outline-none px-1"
          />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              onSelectDate?.(e.target.value);
              setViewMode('day');
            }}
            className="font-pixel text-[10px] bg-black/6 rounded-full px-2.5 py-1 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => handleTriggerCapture('camera')}
            className="bg-[var(--ink-primary)] text-[var(--paper-surface)] text-[11px] font-medium py-1.5 rounded-full lowercase cursor-pointer hover:opacity-90"
          >
            {isUploading
              ? 'procesando...'
              : reachedFreeLimit
              ? 'dossier+ cámara'
              : '◉ cámara'}
          </button>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => handleTriggerCapture('gallery')}
            className="bg-black/6 text-[var(--ink-primary)] text-[11px] font-medium py-1.5 rounded-full lowercase cursor-pointer hover:bg-black/10"
          >
            {reachedFreeLimit ? 'dossier+ galería' : '+ galería'}
          </button>
        </div>
      </div>

      {/* Grilla de fotos (del día o historial completo) */}
      {displayedPhotos.length === 0 ? (
        <div
          onClick={() => handleTriggerCapture('camera')}
          className="bg-[var(--paper-surface)]/70 border border-dashed border-[var(--ink-primary)]/20 rounded-2xl py-8 px-4 text-center cursor-pointer hover:bg-[var(--paper-surface)] transition-colors"
        >
          <p className="text-xs font-medium lowercase">
            {viewMode === 'history'
              ? 'todavía no hay fotos en tu historial'
              : 'sin fotos guardadas este día'}
          </p>
          <p className="text-[11px] text-[var(--ink-secondary)] lowercase mt-1">
            tocá para sacar una foto o subir desde tu galería
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {displayedPhotos.map((photo) => {
            const photoDate = photo.date || selectedDate;
            return (
              <div
                key={photo.id}
                className="group relative bg-[var(--paper-surface)] rounded-2xl overflow-hidden shadow-xs"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.caption}
                  className="w-full h-32 object-cover"
                />

                {viewMode === 'history' && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDate?.(photoDate);
                      setViewMode('day');
                    }}
                    className="absolute top-1.5 left-1.5 font-pixel text-[9px] bg-black/70 text-white px-2 py-0.5 rounded-full cursor-pointer"
                  >
                    {photoDate.slice(5)}
                  </button>
                )}

                <div className="p-2 flex items-center justify-between gap-1">
                  <span className="text-[11px] lowercase truncate">
                    {photo.caption}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePhoto(photo.id, photoDate)}
                    className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] px-1 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </FolderCard>
  );
}