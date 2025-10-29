import React from "react";

export default function Card(
  { title, subtitle, right, children, className = "" }:
  { title?: string; subtitle?: string; right?: React.ReactNode; children?: React.ReactNode; className?: string; }
) {
  return (
    <section className={`g-card ${className}`}>
      {(title || right) && (
        <header className="flex items-center justify-between px-4 py-3 border-b" style={{borderColor: "var(--g-border)"}}>
          <div>
            {title && <div className="text-sm font-semibold">{title}</div>}
            {subtitle && <div className="text-[12px] g-muted">{subtitle}</div>}
          </div>
          {right}
        </header>
      )}
      <div className="g-card-pad">
        {children}
      </div>
    </section>
  );
}
