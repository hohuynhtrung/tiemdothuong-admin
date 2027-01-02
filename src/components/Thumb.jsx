export default function Thumb({ images = [] }) {
  const first = [...images].sort((a, b) => a.position - b.position)[0];
  return first ? (
    <img
      src={first.url}
      alt=""
      className="h-14 w-12 shrink-0 rounded-lg object-cover"
    />
  ) : (
    <div className="h-14 w-12 shrink-0 rounded-lg bg-brand-100" />
  );
}
