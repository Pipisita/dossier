export function ProgressRing({
  percentage = 0,
  size = 140,
  strokeWidth = 10,
  mainText,
  subText,
}) {
  const safePercent = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePercent / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[var(--ink-primary)]/15"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-[var(--ink-primary)] transition-all duration-500"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        {mainText && <span className="text-2xl font-bold tracking-tight leading-none">{mainText}</span>}
        {subText && (
          <span className="font-mono-tech text-[10px] text-[var(--ink-secondary)] mt-1">
            {subText}
          </span>
        )}
      </div>
    </div>
  );
}