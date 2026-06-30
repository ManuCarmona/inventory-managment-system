type MetricCardProps = {
  label: string;
  tone?: "default" | "warning";
  value: number;
};

export function MetricCard({
  label,
  tone = "default",
  value,
}: MetricCardProps) {
  return (
    <article className={`metric-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
