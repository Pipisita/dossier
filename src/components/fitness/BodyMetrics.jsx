import { useState } from 'react';
import { FolderCard } from '../ui/FolderCard';

export function BodyMetrics({
  todayKey,
  heightCm,
  onChangeHeight,
  weightLogs,
  onAddWeight,
  onDeleteWeight,
  summary,
}) {
  const [date, setDate] = useState(todayKey);
  const [weightInput, setWeightInput] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    if (!weightInput) return;
    onAddWeight(date, weightInput);
    setWeightInput('');
  };

  // Cálculos para el gráfico SVG
  const chartW = 320;
  const chartH = 120;
  const padX = 22;
  const padY = 20;

  const weights = weightLogs.map((w) => w.weight);
  const minW = weights.length ? Math.min(...weights) - 0.5 : 50;
  const maxW = weights.length ? Math.max(...weights) + 0.5 : 80;
  const rangeW = maxW - minW || 1;

  const points = weightLogs.map((entry, idx) => {
    const x =
      weightLogs.length === 1
        ? chartW / 2
        : padX + (idx / (weightLogs.length - 1)) * (chartW - padX * 2);
    const y =
      chartH - padY - ((entry.weight - minW) / rangeW) * (chartH - padY * 2);
    return { ...entry, x, y };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <FolderCard tabLabel="ANALYTICS // PESO & IMC" title="Control Corporal">
      {/* KPI CARDS: PESO ACTUAL / IMC / VARIACIÓN */}
      <div className="grid grid-cols-3 gap-2 mb-3.5">
        <div className="bg-[var(--paper-surface)] p-2.5 rounded-lg border border-[var(--ink-primary)]/20 text-center">
          <span className="font-mono-tech text-[9px] text-[var(--ink-secondary)] block">
            ACTUAL
          </span>
          <span className="text-base font-bold">{summary.currentWeight} kg</span>
        </div>

        <div className="bg-[var(--paper-surface)] p-2.5 rounded-lg border border-[var(--ink-primary)]/20 text-center">
          <span className="font-mono-tech text-[9px] text-[var(--ink-secondary)] block">
            IMC ({summary.bmiCategory})
          </span>
          <span className="text-base font-bold">{summary.bmi}</span>
        </div>

        <div className="bg-[var(--paper-surface)] p-2.5 rounded-lg border border-[var(--ink-primary)]/20 text-center">
          <span className="font-mono-tech text-[9px] text-[var(--ink-secondary)] block">
            DELTA
          </span>
          <span className="text-base font-bold">
            {summary.delta > 0 ? `+${summary.delta}` : summary.delta} kg
          </span>
        </div>
      </div>

      {/* GRÁFICO ANALÍTICO DE EVOLUCIÓN DE PESO */}
      <div className="bg-[var(--paper-surface)] p-3 rounded-xl border border-[var(--ink-primary)]/20 mb-3.5">
        <div className="flex justify-between items-center mb-1">
          <span className="font-mono-tech text-[9px] uppercase tracking-wider text-[var(--ink-secondary)]">
            WEIGHT TREND CURVE
          </span>
          <div className="flex items-center gap-1 font-mono-tech text-[9px]">
            <span>ALT:</span>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => onChangeHeight(Number(e.target.value) || 170)}
              className="w-10 border-b border-[var(--ink-primary)]/40 text-center bg-transparent font-semibold focus:outline-none"
            />
            <span>cm</span>
          </div>
        </div>

        {points.length > 0 ? (
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-32 overflow-visible">
            {/* Líneas guía horizontales */}
            <line
              x1={padX}
              y1={padY}
              x2={chartW - padX}
              y2={padY}
              stroke="currentColor"
              strokeDasharray="3 3"
              className="text-[var(--ink-primary)]/15"
            />
            <line
              x1={padX}
              y1={chartH - padY}
              x2={chartW - padX}
              y2={chartH - padY}
              stroke="currentColor"
              strokeDasharray="3 3"
              className="text-[var(--ink-primary)]/15"
            />

            {/* Línea de tendencia */}
            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                points={polylinePoints}
                className="text-[var(--ink-primary)]"
              />
            )}

            {/* Puntos y etiquetas */}
            {points.map((pt) => (
              <g key={pt.id}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="3.5"
                  fill="currentColor"
                  className="text-[var(--ink-primary)]"
                />
                <text
                  x={pt.x}
                  y={pt.y - 8}
                  textAnchor="middle"
                  fontSize="8"
                  className="font-mono-tech fill-[var(--ink-primary)] font-semibold"
                >
                  {pt.weight}
                </text>
                <text
                  x={pt.x}
                  y={chartH - 4}
                  textAnchor="middle"
                  fontSize="7"
                  className="font-mono-tech fill-[var(--ink-secondary)]"
                >
                  {pt.date.slice(5)}
                </text>
              </g>
            ))}
          </svg>
        ) : (
          <p className="font-mono-tech text-xs text-center py-6 text-[var(--ink-secondary)]">
            [Registrá tu primer peso abajo]
          </p>
        )}
      </div>

      {/* FORMULARIO PARA REGISTRAR PESO DIARIO */}
      <form onSubmit={handleSave} className="flex gap-1.5 mb-3">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-[var(--paper-surface)] border border-[var(--ink-primary)]/25 rounded-lg px-2 py-1.5 font-mono-tech text-[10px]"
        />
        <input
          type="number"
          step="0.1"
          value={weightInput}
          onChange={(e) => setWeightInput(e.target.value)}
          placeholder="Peso (kg)"
          className="flex-1 bg-[var(--paper-surface)] border border-[var(--ink-primary)]/25 rounded-lg px-2.5 py-1.5 font-mono-tech text-xs focus:outline-none"
        />
        <button
          type="submit"
          className="bg-[var(--ink-primary)] text-[var(--paper-surface)] font-mono-tech text-[10px] px-3 py-1.5 rounded-lg cursor-pointer"
        >
          LOG +
        </button>
      </form>

      {/* ÚLTIMOS REGISTROS */}
      <div className="space-y-1 max-h-28 overflow-y-auto">
        {[...weightLogs].reverse().map((entry) => (
          <div
            key={entry.id}
            className="flex justify-between items-center font-mono-tech text-[11px] px-2.5 py-1 rounded bg-[var(--paper-surface)]/70"
          >
            <span>{entry.date}</span>
            <div className="flex items-center gap-3">
              <span className="font-semibold">{entry.weight} kg</span>
              <button
                onClick={() => onDeleteWeight(entry.id)}
                className="text-[var(--ink-secondary)]/60 hover:text-[var(--ink-primary)] cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </FolderCard>
  );
}