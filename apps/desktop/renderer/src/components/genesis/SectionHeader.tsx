export default function SectionHeader(
  { title, sub, right }:
  { title: string; sub?: string; right?: React.ReactNode }
) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        {sub && <p className="text-sm g-muted mt-0.5">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
