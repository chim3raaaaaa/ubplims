import React, { useMemo } from 'react';
import type { Series } from '@/data/analytics';

export default function Sparkline({ series, height = 140 }: { series: Series[]; height?: number }) {
  const width = 560;
  const padding = 24;

  const { paths, maxY, minY, xTicks } = useMemo(() => {
    const allPoints = series.flatMap(s => s.points);
    const maxX = allPoints.length ? allPoints.length - 1 : 1;
    const maxY = Math.max(1, ...allPoints.map(p => p.value));
    const minY = 0;

    const colors = ['var(--g-fg)','var(--g-accent)','var(--g-muted)'];
    const paths = series.map((s, i) => {
      const pts = s.points.map((p, idx) => {
        const x = padding + (idx / maxX) * (width - padding*2);
        const y = height - padding - ((p.value - minY) / (maxY - minY || 1)) * (height - padding*2);
        return [x, y];
      });
      const d = pts.map((xy, idx) => (idx===0 ? `M ${xy[0]},${xy[1]}` : `L ${xy[0]},${xy[1]}`)).join(' ');
      return { name: s.name, d, color: colors[i % colors.length] };
    });

    const xTicks = 6;
    return { paths, maxY, minY, xTicks };
  }, [series, height]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[160px]">
      {/* Axes */}
      <line x1="24" y1={height-24} x2={width-24} y2={height-24} stroke="var(--g-border)" />
      <line x1="24" y1="24" x2="24" y2={height-24} stroke="var(--g-border)" />

      {/* Series paths */}
      {paths.map((p, idx) => (
        <path key={idx} d={p.d} fill="none" stroke={p.color} strokeWidth="2" />
      ))}

      {/* Legend */}
      <g transform={`translate(${width-140}, 10)`}>
        {paths.map((p, i) => (
          <g key={i} transform={`translate(0, ${i*16})`}>
            <rect width="10" height="10" fill={p.color} />
            <text x="14" y="9" fontSize="10" fill="var(--g-fg)">{p.name}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

