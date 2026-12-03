export function ProjectProgressRing({value, label}: {value: number; label: string}) {
  return (
    <div className="project-ring" role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="project-ring-track" cx="60" cy="60" r="52"/>
        {value > 0 && <circle
          key={value}
          className="project-ring-arc"
          cx="60" cy="60" r="52"
          pathLength={100}
          strokeDasharray={value + " " + (100 - value)}
        />}
      </svg>
      <span aria-hidden="true">{value}%</span>
    </div>
  );
}
