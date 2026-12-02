import { PaperNote } from '../ui/PaperNote';

const MOOD_OPTIONS = [
  { id: 'FOCUSED', label: 'focused', face: '( •̀ᴗ•́ )و' },
  { id: 'CALM', label: 'calm', face: '( ˘ ³˘)♡' },
  { id: 'ENERGIZED', label: 'energized', face: '✧(≖ ◡ ≖)' },
  { id: 'TIRED', label: 'tired', face: '(－_－) zzZ' },
  { id: 'CHAOTIC', label: 'chaotic', face: '(×_×)' },
];

export function MoodDump({ entry, onChangeMood, onChangeNote }) {
  return (
    <PaperNote label="02 // brain dump & mood" withClip={true}>
      <div className="flex gap-1.5 mb-3 flex-wrap">
        {MOOD_OPTIONS.map((m) => {
          const active = entry.mood === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onChangeMood(m.id)}
              className={`text-[11px] px-3 py-1.5 rounded-full border transition-all lowercase cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] border-[var(--ink-primary)] font-medium shadow-xs'
                  : 'bg-black/4 text-[var(--ink-primary)] border-transparent hover:border-[var(--ink-primary)]/25'
              }`}
            >
              <span>{m.label}</span>
              <span className="font-mono-tech text-[9px] opacity-75">{m.face}</span>
            </button>
          );
        })}
      </div>

      <textarea
        value={entry.note}
        onChange={(e) => onChangeNote(e.target.value)}
        rows={2}
        placeholder="escribí tu intención o pensamiento del día..."
        className="w-full bg-black/4 rounded-2xl p-3 text-xs leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/55 focus:outline-none resize-none lowercase"
      />
    </PaperNote>
  );
}