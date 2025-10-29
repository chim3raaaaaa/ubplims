import React from "react";

export default function KPIStat({
  label,
  value,
  delta,
  hint,
}: {
  label: string;
  value: string | number;
  delta?: string; // e.g. +3.2% WoW
  hint?: string;
}) {
  return (
    <div className="g-card">
      <div className="g-card-pad">
        <div className="text-[12px] g-muted">{label}</div>
        <div className="mt-1 text-3xl font-semibold leading-none">{value}</div>
        <div className="mt-1 text-[12px] g-muted">{delta ?? hint ?? ""}</div>
      </div>
    </div>
  );
}

