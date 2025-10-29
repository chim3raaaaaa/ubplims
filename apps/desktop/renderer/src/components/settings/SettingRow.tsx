import React from 'react';

export default function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
      <div>
        <div className="text-sm font-semibold">{label}</div>
        {hint && <div className="text-[12px] g-muted">{hint}</div>}
      </div>
      <div className="md:col-span-2">{children}</div>
    </div>
  );
}

