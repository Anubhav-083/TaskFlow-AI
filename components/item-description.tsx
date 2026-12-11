export function ItemDescription({text}: {text?: string | null}) {
  if (!text) return null;
  return <span className="item-description" tabIndex={0} title={text}>{text}</span>;
}
