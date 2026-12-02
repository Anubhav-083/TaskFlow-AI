const fullDate = new Intl.DateTimeFormat("en", {dateStyle:"full",timeZone:"UTC"});
const shortDate = new Intl.DateTimeFormat("en", {month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});

export function DueDate({value,today}:{value:string|null;today:string}) {
  if (!value) return <span>No due date</span>;
  const date = new Date(value+"T00:00:00Z");
  const days = (date.getTime()-Date.parse(today+"T00:00:00Z"))/86400000;
  const label = days===0?"Due today":days===1?"Tomorrow":days===-1?"Yesterday":shortDate.format(date);
  const full = fullDate.format(date);
  return <time className="relative-date" dateTime={value} tabIndex={0} aria-label={label+", "+full}>
    {label}<span className="date-detail" aria-hidden="true">{full}</span>
  </time>;
}
