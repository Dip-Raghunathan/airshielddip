import React, { useState } from 'react';
import { HourlySmogPoint } from '../types/aeroshield';
import { WHO_SAFE_PM25_24H } from '../data/stations';

interface DiurnalSmogChartProps {
  curve: HourlySmogPoint[];
  title: string;
  note: string;
}

export const DiurnalSmogChart: React.FC<DiurnalSmogChartProps> = ({
  curve,
  title,
  note,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(8); // Default 08:00 AM peak

  const width = 760;
  const height = 220;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxPm = Math.max(
    60,
    ...curve.map((p) => p.pm25)
  );
  const yMax = Math.ceil(maxPm / 50) * 50;

  const xForIndex = (idx: number) =>
    padLeft + (idx / Math.max(1, curve.length - 1)) * innerW;

  const yForValue = (val: number) =>
    padTop + innerH - (Math.min(yMax, Math.max(0, val)) / yMax) * innerH;

  const linePoints = curve
    .map((pt, i) => `${xForIndex(i).toFixed(1)},${yForValue(pt.pm25).toFixed(1)}`)
    .join(' ');

  const areaPath = [
    `M ${xForIndex(0).toFixed(1)},${(padTop + innerH).toFixed(1)}`,
    ...curve.map((pt, i) => `L ${xForIndex(i).toFixed(1)},${yForValue(pt.pm25).toFixed(1)}`),
    `L ${xForIndex(curve.length - 1).toFixed(1)},${(padTop + innerH).toFixed(1)}`,
    'Z',
  ].join(' ');

  const whoY = yForValue(WHO_SAFE_PM25_24H);
  const solarStartX = xForIndex(12);
  const solarEndX = xForIndex(15);
  const morningStartX = xForIndex(7);
  const morningEndX = xForIndex(10);
  const eveningStartX = xForIndex(20);
  const eveningEndX = xForIndex(23);

  const selectedPoint = curve[activeIndex] ?? curve[0];
  const selectedX = xForIndex(activeIndex);
  const selectedY = yForValue(selectedPoint.pm25);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{note}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums shrink-0">
          <span className="font-mono font-medium text-slate-900">
            {selectedPoint.label}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-semibold text-teal-800">
            {selectedPoint.pm25} µg/m³
          </span>
          <span aria-hidden="true">·</span>
          <span>Mixing {selectedPoint.mixingHeightM}m</span>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="24 hour diurnal PM2.5 smog curve"
        >
          <defs>
            <linearGradient id="smogAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Morning & Evening Inversion Peak Bands */}
          <rect
            x={morningStartX}
            y={padTop}
            width={morningEndX - morningStartX}
            height={innerH}
            fill="#fef2f2"
            opacity="0.7"
          />
          <rect
            x={eveningStartX}
            y={padTop}
            width={eveningEndX - eveningStartX}
            height={innerH}
            fill="#fef2f2"
            opacity="0.7"
          />

          {/* Midday Solar Dispersion Band */}
          <rect
            x={solarStartX}
            y={padTop}
            width={solarEndX - solarStartX}
            height={innerH}
            fill="#ecfdf5"
            opacity="0.9"
          />

          {/* Horizontal Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const val = Math.round(yMax * frac);
            const y = yForValue(val);
            return (
              <g key={frac}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* WHO 15 µg/m³ Reference Line */}
          <line
            x1={padLeft}
            y1={whoY}
            x2={width - padRight}
            y2={whoY}
            stroke="#0d9488"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <text
            x={width - padRight - 2}
            y={whoY - 5}
            textAnchor="end"
            className="fill-teal-700 text-[10px] font-medium"
          >
            WHO 24h Safe (15 µg/m³)
          </text>

          {/* Band Top Labels */}
          <text
            x={(morningStartX + morningEndX) / 2}
            y={padTop + 13}
            textAnchor="middle"
            className="fill-rose-700 text-[10px] font-medium"
          >
            Morning Peak
          </text>
          <text
            x={(solarStartX + solarEndX) / 2}
            y={padTop + 13}
            textAnchor="middle"
            className="fill-teal-800 text-[10px] font-medium"
          >
            Solar Mixing
          </text>
          <text
            x={(eveningStartX + eveningEndX) / 2}
            y={padTop + 13}
            textAnchor="middle"
            className="fill-rose-700 text-[10px] font-medium"
          >
            Night Inversion
          </text>

          {/* Curve Fill & Stroke */}
          <path d={areaPath} fill="url(#smogAreaFill)" />
          <polyline
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={linePoints}
          />

          {/* Selected Hour Marker */}
          <line
            x1={selectedX}
            y1={padTop}
            x2={selectedX}
            y2={padTop + innerH}
            stroke="#0f172a"
            strokeWidth="1"
            strokeDasharray="2 3"
            opacity="0.4"
          />
          <circle
            cx={selectedX}
            cy={selectedY}
            r="5"
            fill="#0f766e"
            stroke="#ffffff"
            strokeWidth="2"
          />

          {/* X-Axis Labels */}
          {[0, 4, 8, 12, 16, 20, 23].map((idx) => (
            <text
              key={idx}
              x={xForIndex(idx)}
              y={height - 8}
              textAnchor="middle"
              className="fill-slate-500 text-[10px] font-mono"
            >
              {curve[idx]?.label}
            </text>
          ))}

          {/* Interactive Hover/Tap/Keyboard Columns */}
          {curve.map((pt, idx) => {
            const colWidth = innerW / curve.length;
            const x = xForIndex(idx) - colWidth / 2;
            return (
              <rect
                key={pt.hour}
                x={Math.max(padLeft, x)}
                y={padTop}
                width={colWidth}
                height={innerH}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${pt.label}: PM2.5 ${pt.pm25} µg/m³, mixing height ${pt.mixingHeightM}m`}
                className="cursor-pointer focus:outline-none"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.min(curve.length - 1, prev + 1));
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.max(0, prev - 1));
                  } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
              />
            );
          })}
        </svg>
      </div>

      {/* Accessible Time Jump Controls */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Tap or hover any hour on the curve to inspect inversion height</span>
        <div role="group" aria-label="Time jump presets" className="flex items-center gap-1.5">
          {[
            { label: '08:00 AM', idx: 8 },
            { label: '02:00 PM', idx: 14 },
            { label: '09:00 PM', idx: 21 },
          ].map((preset) => (
            <button
              key={preset.idx}
              type="button"
              aria-pressed={activeIndex === preset.idx}
              onClick={() => setActiveIndex(preset.idx)}
              className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeIndex === preset.idx
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
