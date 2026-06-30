type StatusPillProps = {
  isActive: boolean;
};

export function StatusPill({ isActive }: StatusPillProps) {
  return (
    <span className={`status-pill ${isActive ? "active" : "inactive"}`}>
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
